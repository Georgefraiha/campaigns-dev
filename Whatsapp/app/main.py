import json
from pathlib import Path
from uuid import uuid4

from fastapi import Depends, FastAPI, File, HTTPException, Query, Request, UploadFile
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import Base, engine, get_db
from app.models import WhatsAppContact, WhatsAppMessage
from app.schemas import (
    ContactRead,
    MarkProcessedResponse,
    MediaDownloadResponse,
    MessageRead,
    OutboundMessageResponse,
    SendAudioRequest,
    SendTextRequest,
    SendVideoRequest,
    WebhookIngestResult,
)
from app.security import get_verified_request_body
from app.whatsapp_client import WhatsAppApiError, WhatsAppCloudApiClient

app = FastAPI(title="WhatsApp Agent API", version="1.0.0")


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)
    get_settings().media_storage_dir.mkdir(parents=True, exist_ok=True)


def get_client(settings: Settings = Depends(get_settings)) -> WhatsAppCloudApiClient:
    return WhatsAppCloudApiClient(settings)


def _upsert_contact(db: Session, wa_id: str | None, profile_name: str | None) -> None:
    if not wa_id:
        return
    contact = db.query(WhatsAppContact).filter(WhatsAppContact.wa_id == wa_id).one_or_none()
    if contact is None:
        contact = WhatsAppContact(wa_id=wa_id, profile_name=profile_name)
        db.add(contact)
    else:
        contact.profile_name = profile_name or contact.profile_name


def _extract_profile_name(value: dict, wa_id: str | None) -> str | None:
    for contact in value.get("contacts", []):
        if contact.get("wa_id") == wa_id:
            return contact.get("profile", {}).get("name")
    return None


async def _download_and_store_media(
    message: WhatsAppMessage,
    client: WhatsAppCloudApiClient,
    settings: Settings,
) -> str | None:
    if not message.media_id:
        return None

    metadata = await client.get_media_metadata(message.media_id)
    media_url = metadata.get("url")
    if not media_url:
        return None

    raw_bytes = await client.download_media_bytes(media_url)
    extension = ""
    mime_type = metadata.get("mime_type") or message.media_mime_type or ""
    if "/" in mime_type:
        extension = "." + mime_type.split("/")[-1]
    file_name = f"{message.media_id}_{uuid4().hex}{extension}"
    target = settings.media_storage_dir / file_name
    target.write_bytes(raw_bytes)

    message.media_mime_type = metadata.get("mime_type") or message.media_mime_type
    message.media_sha256 = metadata.get("sha256") or message.media_sha256
    message.local_media_path = str(target)
    return str(target)


@app.get("/health")
def health(settings: Settings = Depends(get_settings)) -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.get("/webhooks/meta")
def verify_webhook(
    hub_mode: str = Query(alias="hub.mode"),
    hub_verify_token: str = Query(alias="hub.verify_token"),
    hub_challenge: str = Query(alias="hub.challenge"),
    settings: Settings = Depends(get_settings),
) -> PlainTextResponse:
    if hub_mode != "subscribe" or hub_verify_token != settings.meta_webhook_verify_token:
        raise HTTPException(status_code=403, detail="Webhook verification failed")
    return PlainTextResponse(content=hub_challenge)


@app.post("/webhooks/meta", response_model=WebhookIngestResult)
async def receive_webhook(
    request: Request,
    settings: Settings = Depends(get_settings),
    client: WhatsAppCloudApiClient = Depends(get_client),
    db: Session = Depends(get_db),
) -> WebhookIngestResult:
    body = await get_verified_request_body(request, settings)
    payload = json.loads(body.decode("utf-8"))

    processed = 0
    for entry in payload.get("entry", []):
        for change in entry.get("changes", []):
            value = change.get("value", {})
            for incoming in value.get("messages", []):
                message_id = incoming["id"]
                record = db.query(WhatsAppMessage).filter(WhatsAppMessage.wa_message_id == message_id).one_or_none()
                if record is None:
                    record = WhatsAppMessage(
                        wa_message_id=message_id,
                        conversation_key=incoming.get("from"),
                        direction="inbound",
                        message_type=incoming.get("type", "unknown"),
                        raw_json=json.dumps(incoming),
                    )
                    db.add(record)
                    processed += 1

                sender_wa_id = incoming.get("from")
                recipient_wa_id = value.get("metadata", {}).get("display_phone_number")
                profile_name = _extract_profile_name(value, sender_wa_id)
                _upsert_contact(db, sender_wa_id, profile_name)

                record.conversation_key = sender_wa_id or record.conversation_key
                record.direction = "inbound"
                record.message_type = incoming.get("type", "unknown")
                record.sender_wa_id = sender_wa_id
                record.recipient_wa_id = recipient_wa_id
                record.timestamp = incoming.get("timestamp")
                record.agent_status = "pending"

                text = incoming.get("text", {}).get("body")
                media_obj = incoming.get(incoming.get("type", ""), {})
                record.text_body = text
                record.media_id = media_obj.get("id")
                record.media_mime_type = media_obj.get("mime_type")
                record.raw_json = json.dumps(incoming)

                if settings.auto_download_media and record.media_id:
                    try:
                        await _download_and_store_media(record, client, settings)
                    except WhatsAppApiError:
                        pass

            for status_event in value.get("statuses", []):
                message_id = status_event.get("id")
                if not message_id:
                    continue
                record = db.query(WhatsAppMessage).filter(WhatsAppMessage.wa_message_id == message_id).one_or_none()
                if record is None:
                    record = WhatsAppMessage(
                        wa_message_id=message_id,
                        conversation_key=status_event.get("recipient_id") or "unknown",
                        direction="outbound",
                        message_type="status",
                        raw_json=json.dumps(status_event),
                    )
                    db.add(record)
                    processed += 1
                record.status = status_event.get("status")
                record.sender_wa_id = settings.whatsapp_business_phone_number
                record.recipient_wa_id = status_event.get("recipient_id")
                record.timestamp = status_event.get("timestamp")
                record.raw_json = json.dumps(status_event)

    db.commit()
    return WebhookIngestResult(processed=processed, detail="WhatsApp webhook processed")


@app.get("/contacts", response_model=list[ContactRead])
def list_contacts(db: Session = Depends(get_db)) -> list[WhatsAppContact]:
    return db.query(WhatsAppContact).order_by(WhatsAppContact.id.desc()).all()


@app.get("/messages", response_model=list[MessageRead])
def list_messages(
    limit: int = Query(default=100, le=500),
    db: Session = Depends(get_db),
) -> list[WhatsAppMessage]:
    return db.query(WhatsAppMessage).order_by(WhatsAppMessage.id.desc()).limit(limit).all()


@app.get("/agent/inbox", response_model=list[MessageRead])
def agent_inbox(
    limit: int = Query(default=100, le=500),
    only_pending: bool = True,
    db: Session = Depends(get_db),
) -> list[WhatsAppMessage]:
    query = db.query(WhatsAppMessage).filter(WhatsAppMessage.direction == "inbound")
    if only_pending:
        query = query.filter(WhatsAppMessage.agent_status == "pending")
    return query.order_by(WhatsAppMessage.id.desc()).limit(limit).all()


@app.get("/agent/conversations/{conversation_key}/messages", response_model=list[MessageRead])
def conversation_messages(
    conversation_key: str,
    limit: int = Query(default=100, le=500),
    db: Session = Depends(get_db),
) -> list[WhatsAppMessage]:
    return (
        db.query(WhatsAppMessage)
        .filter(WhatsAppMessage.conversation_key == conversation_key)
        .order_by(WhatsAppMessage.id.desc())
        .limit(limit)
        .all()
    )


@app.post("/agent/messages/{wa_message_id}/mark-processed", response_model=MarkProcessedResponse)
def mark_processed(wa_message_id: str, db: Session = Depends(get_db)) -> MarkProcessedResponse:
    message = db.query(WhatsAppMessage).filter(WhatsAppMessage.wa_message_id == wa_message_id).one_or_none()
    if message is None:
        raise HTTPException(status_code=404, detail="Message not found")
    message.agent_status = "processed"
    db.commit()
    return MarkProcessedResponse(wa_message_id=message.wa_message_id, agent_status=message.agent_status)


@app.post("/media/upload")
async def upload_media(
    file: UploadFile = File(...),
    client: WhatsAppCloudApiClient = Depends(get_client),
    settings: Settings = Depends(get_settings),
) -> dict:
    suffix = Path(file.filename or "upload.bin").suffix
    temp_path = settings.media_storage_dir / f"upload_{uuid4().hex}{suffix}"
    content = await file.read()
    temp_path.write_bytes(content)
    try:
        payload = await client.upload_media(temp_path, file.content_type or "application/octet-stream")
    finally:
        if temp_path.exists():
            temp_path.unlink()
    return payload


@app.post("/media/{wa_message_id}/download", response_model=MediaDownloadResponse)
async def download_media(
    wa_message_id: str,
    client: WhatsAppCloudApiClient = Depends(get_client),
    settings: Settings = Depends(get_settings),
    db: Session = Depends(get_db),
) -> MediaDownloadResponse:
    message = db.query(WhatsAppMessage).filter(WhatsAppMessage.wa_message_id == wa_message_id).one_or_none()
    if message is None:
        raise HTTPException(status_code=404, detail="Message not found")
    if not message.media_id:
        raise HTTPException(status_code=400, detail="Message has no media")

    try:
        local_path = await _download_and_store_media(message, client, settings)
    except WhatsAppApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    db.commit()
    return MediaDownloadResponse(wa_message_id=message.wa_message_id, media_id=message.media_id, local_path=local_path or "")


@app.post("/agent/reply/text", response_model=OutboundMessageResponse)
async def agent_reply_text(
    payload: SendTextRequest,
    client: WhatsAppCloudApiClient = Depends(get_client),
    settings: Settings = Depends(get_settings),
    db: Session = Depends(get_db),
) -> OutboundMessageResponse:
    try:
        response = await client.send_text(payload.to, payload.body, payload.reply_to_message_id)
    except WhatsAppApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    message_id = (response.get("messages") or [{}])[0].get("id")
    if message_id:
        record = WhatsAppMessage(
            wa_message_id=message_id,
            conversation_key=payload.to,
            direction="outbound",
            message_type="text",
            sender_wa_id=settings.whatsapp_business_phone_number,
            recipient_wa_id=payload.to,
            text_body=payload.body,
            status="accepted",
            agent_status="replied",
            raw_json=json.dumps(response),
        )
        db.add(record)
        db.commit()
    return OutboundMessageResponse(wa_message_id=message_id, detail="WhatsApp text message sent")


@app.post("/agent/reply/audio", response_model=OutboundMessageResponse)
async def agent_reply_audio(
    payload: SendAudioRequest,
    client: WhatsAppCloudApiClient = Depends(get_client),
    settings: Settings = Depends(get_settings),
    db: Session = Depends(get_db),
) -> OutboundMessageResponse:
    if not payload.media_id and not payload.link:
        raise HTTPException(status_code=400, detail="media_id or link is required")
    try:
        response = await client.send_audio(payload.to, payload.media_id, payload.link, payload.reply_to_message_id)
    except WhatsAppApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    message_id = (response.get("messages") or [{}])[0].get("id")
    if message_id:
        db.add(
            WhatsAppMessage(
                wa_message_id=message_id,
                conversation_key=payload.to,
                direction="outbound",
                message_type="audio",
                sender_wa_id=settings.whatsapp_business_phone_number,
                recipient_wa_id=payload.to,
                media_id=payload.media_id,
                status="accepted",
                agent_status="replied",
                raw_json=json.dumps(response),
            )
        )
        db.commit()
    return OutboundMessageResponse(wa_message_id=message_id, detail="WhatsApp audio message sent")


@app.post("/agent/reply/video", response_model=OutboundMessageResponse)
async def agent_reply_video(
    payload: SendVideoRequest,
    client: WhatsAppCloudApiClient = Depends(get_client),
    settings: Settings = Depends(get_settings),
    db: Session = Depends(get_db),
) -> OutboundMessageResponse:
    if not payload.media_id and not payload.link:
        raise HTTPException(status_code=400, detail="media_id or link is required")
    try:
        response = await client.send_video(
            payload.to,
            payload.media_id,
            payload.link,
            payload.caption,
            payload.reply_to_message_id,
        )
    except WhatsAppApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    message_id = (response.get("messages") or [{}])[0].get("id")
    if message_id:
        db.add(
            WhatsAppMessage(
                wa_message_id=message_id,
                conversation_key=payload.to,
                direction="outbound",
                message_type="video",
                sender_wa_id=settings.whatsapp_business_phone_number,
                recipient_wa_id=payload.to,
                text_body=payload.caption,
                media_id=payload.media_id,
                status="accepted",
                agent_status="replied",
                raw_json=json.dumps(response),
            )
        )
        db.commit()
    return OutboundMessageResponse(wa_message_id=message_id, detail="WhatsApp video message sent")
