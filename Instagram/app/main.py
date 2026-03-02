import json

from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import Base, engine, get_db
from app.meta_client import InstagramGraphClient, MetaApiError
from app.models import InstagramInsightSnapshot, InstagramMedia, InstagramMessageEvent
from app.schemas import InsightRead, MediaRead, MessageRead, SyncResult, WebhookIngestResult
from app.security import get_verified_request_body

app = FastAPI(title="Instagram Tracker API", version="1.0.0")


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


def get_client(settings: Settings = Depends(get_settings)) -> InstagramGraphClient:
    return InstagramGraphClient(settings)


@app.get("/health")
def health(settings: Settings = Depends(get_settings)) -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.post("/sync/media", response_model=SyncResult)
async def sync_media(
    client: InstagramGraphClient = Depends(get_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    try:
        media_items = await client.get_media()
    except MetaApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    synced = 0
    for item in media_items:
        media = db.query(InstagramMedia).filter(InstagramMedia.media_id == item["id"]).one_or_none()
        if media is None:
            media = InstagramMedia(media_id=item["id"], raw_json=json.dumps(item))
            db.add(media)
            synced += 1
        media.caption = item.get("caption")
        media.media_type = item.get("media_type")
        media.media_url = item.get("media_url") or item.get("thumbnail_url")
        media.permalink = item.get("permalink")
        media.timestamp = item.get("timestamp")
        media.raw_json = json.dumps(item)

    db.commit()
    return SyncResult(synced=synced, detail=f"Synced {len(media_items)} Instagram media items")


@app.post("/sync/account-insights", response_model=SyncResult)
async def sync_account_insights(
    client: InstagramGraphClient = Depends(get_client),
    settings: Settings = Depends(get_settings),
    db: Session = Depends(get_db),
) -> SyncResult:
    try:
        metrics = await client.get_account_insights()
    except MetaApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    synced = 0
    account_id = settings.instagram_business_account_id
    for metric in metrics:
        for value in metric.get("values", []):
            snapshot = (
                db.query(InstagramInsightSnapshot)
                .filter(
                    InstagramInsightSnapshot.object_id == account_id,
                    InstagramInsightSnapshot.metric_name == metric["name"],
                    InstagramInsightSnapshot.period == metric.get("period"),
                    InstagramInsightSnapshot.end_time == value.get("end_time"),
                )
                .one_or_none()
            )
            if snapshot is None:
                snapshot = InstagramInsightSnapshot(
                    object_id=account_id,
                    object_type="account",
                    metric_name=metric["name"],
                    period=metric.get("period"),
                    end_time=value.get("end_time"),
                    value_json=json.dumps(value.get("value")),
                    raw_json=json.dumps(metric),
                )
                db.add(snapshot)
                synced += 1
            else:
                snapshot.value_json = json.dumps(value.get("value"))
                snapshot.raw_json = json.dumps(metric)

    db.commit()
    return SyncResult(synced=synced, detail=f"Synced {len(metrics)} Instagram account insight series")


@app.post("/sync/media-insights", response_model=SyncResult)
async def sync_media_insights(
    client: InstagramGraphClient = Depends(get_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    media_items = db.query(InstagramMedia).all()
    if not media_items:
        raise HTTPException(status_code=400, detail="No media found. Run /sync/media first.")

    synced = 0
    for media in media_items:
        try:
            metrics = await client.get_media_insights(media.media_id)
        except MetaApiError:
            continue

        for metric in metrics:
            values = metric.get("values") or [{"value": metric.get("value"), "end_time": None}]
            for value in values:
                snapshot = (
                    db.query(InstagramInsightSnapshot)
                    .filter(
                        InstagramInsightSnapshot.object_id == media.media_id,
                        InstagramInsightSnapshot.metric_name == metric["name"],
                        InstagramInsightSnapshot.period == metric.get("period"),
                        InstagramInsightSnapshot.end_time == value.get("end_time"),
                    )
                    .one_or_none()
                )
                if snapshot is None:
                    snapshot = InstagramInsightSnapshot(
                        object_id=media.media_id,
                        object_type="media",
                        metric_name=metric["name"],
                        period=metric.get("period"),
                        end_time=value.get("end_time"),
                        value_json=json.dumps(value.get("value")),
                        raw_json=json.dumps(metric),
                    )
                    db.add(snapshot)
                    synced += 1
                else:
                    snapshot.value_json = json.dumps(value.get("value"))
                    snapshot.raw_json = json.dumps(metric)

    db.commit()
    return SyncResult(synced=synced, detail=f"Synced Instagram media insights for {len(media_items)} media items")


@app.get("/media", response_model=list[MediaRead])
def list_media(db: Session = Depends(get_db), limit: int = Query(default=50, le=200)) -> list[InstagramMedia]:
    return db.query(InstagramMedia).order_by(InstagramMedia.id.desc()).limit(limit).all()


@app.get("/insights", response_model=list[InsightRead])
def list_insights(
    db: Session = Depends(get_db),
    limit: int = Query(default=100, le=500),
) -> list[InstagramInsightSnapshot]:
    return db.query(InstagramInsightSnapshot).order_by(InstagramInsightSnapshot.id.desc()).limit(limit).all()


@app.get("/messages", response_model=list[MessageRead])
def list_messages(
    db: Session = Depends(get_db),
    limit: int = Query(default=100, le=500),
) -> list[InstagramMessageEvent]:
    return db.query(InstagramMessageEvent).order_by(InstagramMessageEvent.id.desc()).limit(limit).all()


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
    db: Session = Depends(get_db),
) -> WebhookIngestResult:
    body = await get_verified_request_body(request, settings)
    payload = json.loads(body.decode("utf-8"))

    processed = 0
    for entry in payload.get("entry", []):
        for messaging_event in entry.get("messaging", []):
            message = messaging_event.get("message", {})
            source_event_id = message.get("mid") or messaging_event.get("delivery", {}).get("watermark")
            event_type = "message"
            if "delivery" in messaging_event:
                event_type = "delivery"
            elif "read" in messaging_event:
                event_type = "read"
            elif "postback" in messaging_event:
                event_type = "postback"

            event = None
            if source_event_id:
                event = (
                    db.query(InstagramMessageEvent)
                    .filter(InstagramMessageEvent.source_event_id == str(source_event_id))
                    .one_or_none()
                )
            if event is None:
                event = InstagramMessageEvent(
                    source_event_id=str(source_event_id) if source_event_id else None,
                    event_type=event_type,
                    raw_json=json.dumps(messaging_event),
                )
                db.add(event)
                processed += 1

            event.event_type = event_type
            event.sender_id = messaging_event.get("sender", {}).get("id")
            event.recipient_id = messaging_event.get("recipient", {}).get("id")
            event.event_time = str(messaging_event.get("timestamp")) if messaging_event.get("timestamp") else None
            event.message_text = message.get("text")
            event.raw_json = json.dumps(messaging_event)

    db.commit()
    return WebhookIngestResult(processed=processed, detail="Instagram webhook processed")
