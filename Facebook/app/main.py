import json

from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import Base, engine, get_db
from app.meta_client import FacebookGraphClient, MetaApiError
from app.models import FacebookInsightSnapshot, FacebookMessageEvent, FacebookPost
from app.schemas import InsightRead, MessageRead, PostRead, SyncResult, WebhookIngestResult
from app.security import get_verified_request_body

app = FastAPI(title="Facebook Tracker API", version="1.0.0")


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


def get_client(settings: Settings = Depends(get_settings)) -> FacebookGraphClient:
    return FacebookGraphClient(settings)


@app.get("/health")
def health(settings: Settings = Depends(get_settings)) -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.post("/sync/posts", response_model=SyncResult)
async def sync_posts(
    client: FacebookGraphClient = Depends(get_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    try:
        posts = await client.get_page_posts()
    except MetaApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    synced = 0
    for item in posts:
        post = db.query(FacebookPost).filter(FacebookPost.post_id == item["id"]).one_or_none()
        if post is None:
            post = FacebookPost(post_id=item["id"], raw_json=json.dumps(item))
            db.add(post)
            synced += 1
        post.message = item.get("message")
        post.created_time = item.get("created_time")
        post.permalink_url = item.get("permalink_url")
        post.full_picture = item.get("full_picture")
        post.raw_json = json.dumps(item)

    db.commit()
    return SyncResult(synced=synced, detail=f"Synced {len(posts)} Facebook posts")


@app.post("/sync/insights", response_model=SyncResult)
async def sync_insights(
    client: FacebookGraphClient = Depends(get_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    try:
        metrics = await client.get_page_insights()
    except MetaApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    synced = 0
    for metric in metrics:
        for value in metric.get("values", []):
            snapshot = (
                db.query(FacebookInsightSnapshot)
                .filter(
                    FacebookInsightSnapshot.metric_name == metric["name"],
                    FacebookInsightSnapshot.period == metric.get("period"),
                    FacebookInsightSnapshot.end_time == value.get("end_time"),
                )
                .one_or_none()
            )
            if snapshot is None:
                snapshot = FacebookInsightSnapshot(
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
    return SyncResult(synced=synced, detail=f"Synced {len(metrics)} Facebook insight series")


@app.get("/posts", response_model=list[PostRead])
def list_posts(db: Session = Depends(get_db), limit: int = Query(default=50, le=200)) -> list[FacebookPost]:
    return db.query(FacebookPost).order_by(FacebookPost.id.desc()).limit(limit).all()


@app.get("/insights", response_model=list[InsightRead])
def list_insights(
    db: Session = Depends(get_db),
    limit: int = Query(default=100, le=500),
) -> list[FacebookInsightSnapshot]:
    return db.query(FacebookInsightSnapshot).order_by(FacebookInsightSnapshot.id.desc()).limit(limit).all()


@app.get("/messages", response_model=list[MessageRead])
def list_messages(
    db: Session = Depends(get_db),
    limit: int = Query(default=100, le=500),
) -> list[FacebookMessageEvent]:
    return db.query(FacebookMessageEvent).order_by(FacebookMessageEvent.id.desc()).limit(limit).all()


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
                    db.query(FacebookMessageEvent)
                    .filter(FacebookMessageEvent.source_event_id == str(source_event_id))
                    .one_or_none()
                )
            if event is None:
                event = FacebookMessageEvent(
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
    return WebhookIngestResult(processed=processed, detail="Facebook webhook processed")
