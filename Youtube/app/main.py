import json
from datetime import date, timedelta

from fastapi import Depends, FastAPI, HTTPException, Query
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import Base, engine, get_db
from app.models import YouTubeAnalyticsRow, YouTubeChannel, YouTubeComment, YouTubeVideo
from app.schemas import (
    AnalyticsRead,
    AuthUrlResponse,
    ChannelRead,
    CommentRead,
    SyncResult,
    TokenExchangeResponse,
    VideoRead,
)
from app.youtube_client import YouTubeApiClient, YouTubeApiError, YouTubeOAuthClient

app = FastAPI(title="YouTube Tracker API", version="1.0.0")


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


def get_oauth_client(settings: Settings = Depends(get_settings)) -> YouTubeOAuthClient:
    return YouTubeOAuthClient(settings)


def get_api_client(settings: Settings = Depends(get_settings)) -> YouTubeApiClient:
    return YouTubeApiClient(settings)


@app.get("/health")
def health(settings: Settings = Depends(get_settings)) -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.get("/auth/url", response_model=AuthUrlResponse)
def auth_url(
    state: str | None = Query(default=None),
    oauth: YouTubeOAuthClient = Depends(get_oauth_client),
) -> AuthUrlResponse:
    try:
        return AuthUrlResponse(authorization_url=oauth.build_auth_url(state=state))
    except YouTubeApiError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/auth/callback", response_model=TokenExchangeResponse)
async def auth_callback(
    code: str,
    oauth: YouTubeOAuthClient = Depends(get_oauth_client),
) -> TokenExchangeResponse:
    try:
        payload = await oauth.exchange_code(code)
    except YouTubeApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    return TokenExchangeResponse(**payload)


@app.post("/sync/channel", response_model=SyncResult)
async def sync_channel(
    client: YouTubeApiClient = Depends(get_api_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    try:
        payload = await client.get_my_channel()
    except YouTubeApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    items = payload.get("items", [])
    synced = 0
    for item in items:
        channel_id = item["id"]
        channel = db.query(YouTubeChannel).filter(YouTubeChannel.channel_id == channel_id).one_or_none()
        if channel is None:
            channel = YouTubeChannel(channel_id=channel_id, raw_json=json.dumps(item))
            db.add(channel)
            synced += 1
        channel.title = item.get("snippet", {}).get("title")
        channel.description = item.get("snippet", {}).get("description")
        channel.uploads_playlist_id = item.get("contentDetails", {}).get("relatedPlaylists", {}).get("uploads")
        channel.raw_json = json.dumps(item)
    db.commit()
    return SyncResult(synced=synced, detail=f"Synced {len(items)} YouTube channels")


@app.post("/sync/videos", response_model=SyncResult)
async def sync_videos(
    max_results: int = Query(default=50, ge=1, le=200),
    client: YouTubeApiClient = Depends(get_api_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    channel = db.query(YouTubeChannel).order_by(YouTubeChannel.id.desc()).first()
    if channel is None or not channel.uploads_playlist_id:
        raise HTTPException(status_code=400, detail="No channel found. Run /sync/channel first.")

    try:
        playlist_items = await client.get_playlist_items(channel.uploads_playlist_id, max_results=max_results)
        video_ids = [item.get("contentDetails", {}).get("videoId") for item in playlist_items if item.get("contentDetails", {}).get("videoId")]
        videos = await client.get_videos(video_ids)
    except YouTubeApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    synced = 0
    for item in videos:
        video = db.query(YouTubeVideo).filter(YouTubeVideo.video_id == item["id"]).one_or_none()
        if video is None:
            video = YouTubeVideo(video_id=item["id"], raw_json=json.dumps(item))
            db.add(video)
            synced += 1
        video.channel_id = item.get("snippet", {}).get("channelId")
        video.title = item.get("snippet", {}).get("title")
        video.description = item.get("snippet", {}).get("description")
        video.published_at = item.get("snippet", {}).get("publishedAt")
        video.privacy_status = item.get("status", {}).get("privacyStatus")
        video.raw_json = json.dumps(item)
    db.commit()
    return SyncResult(synced=synced, detail=f"Synced {len(videos)} YouTube videos")


@app.post("/sync/comments", response_model=SyncResult)
async def sync_comments(
    comments_per_video: int = Query(default=20, ge=1, le=100),
    client: YouTubeApiClient = Depends(get_api_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    videos = db.query(YouTubeVideo).order_by(YouTubeVideo.published_at.desc()).limit(25).all()
    if not videos:
        raise HTTPException(status_code=400, detail="No videos found. Run /sync/videos first.")

    synced = 0
    for video in videos:
        try:
            comment_threads = await client.get_comment_threads(video.video_id, max_results=comments_per_video)
        except YouTubeApiError:
            continue

        for item in comment_threads:
            thread = db.query(YouTubeComment).filter(YouTubeComment.comment_thread_id == item["id"]).one_or_none()
            top = item.get("snippet", {}).get("topLevelComment", {}).get("snippet", {})
            if thread is None:
                thread = YouTubeComment(comment_thread_id=item["id"], raw_json=json.dumps(item))
                db.add(thread)
                synced += 1
            thread.video_id = video.video_id
            thread.author_display_name = top.get("authorDisplayName")
            thread.text_display = top.get("textDisplay")
            thread.published_at = top.get("publishedAt")
            thread.updated_at = top.get("updatedAt")
            thread.raw_json = json.dumps(item)
    db.commit()
    return SyncResult(synced=synced, detail="Synced YouTube comment threads")


@app.post("/sync/analytics/channel", response_model=SyncResult)
async def sync_channel_analytics(
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    client: YouTubeApiClient = Depends(get_api_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    start = start_date or (date.today() - timedelta(days=30)).isoformat()
    end = end_date or date.today().isoformat()
    try:
        payload = await client.query_channel_analytics(start, end)
    except YouTubeApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    headers = payload.get("columnHeaders", [])
    rows = payload.get("rows", [])
    synced = 0
    for row in rows:
        dimension_value = str(row[0]) if row else None
        metrics = {headers[i]["name"]: row[i] for i in range(1, len(row))}
        record = (
            db.query(YouTubeAnalyticsRow)
            .filter(
                YouTubeAnalyticsRow.report_type == "channel",
                YouTubeAnalyticsRow.object_id == "MINE",
                YouTubeAnalyticsRow.dimension_name == "day",
                YouTubeAnalyticsRow.dimension_value == dimension_value,
                YouTubeAnalyticsRow.start_date == start,
                YouTubeAnalyticsRow.end_date == end,
            )
            .one_or_none()
        )
        if record is None:
            record = YouTubeAnalyticsRow(
                report_type="channel",
                object_id="MINE",
                dimension_name="day",
                dimension_value=dimension_value,
                start_date=start,
                end_date=end,
                metrics_json=json.dumps(metrics),
                raw_json=json.dumps(row),
            )
            db.add(record)
            synced += 1
        else:
            record.metrics_json = json.dumps(metrics)
            record.raw_json = json.dumps(row)
    db.commit()
    return SyncResult(synced=synced, detail=f"Synced {len(rows)} YouTube channel analytics rows")


@app.post("/sync/analytics/videos", response_model=SyncResult)
async def sync_video_analytics(
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    client: YouTubeApiClient = Depends(get_api_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    start = start_date or (date.today() - timedelta(days=30)).isoformat()
    end = end_date or date.today().isoformat()
    try:
        payload = await client.query_video_analytics(start, end)
    except YouTubeApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    headers = payload.get("columnHeaders", [])
    rows = payload.get("rows", [])
    synced = 0
    for row in rows:
        dimension_value = str(row[0]) if row else None
        metrics = {headers[i]["name"]: row[i] for i in range(1, len(row))}
        record = (
            db.query(YouTubeAnalyticsRow)
            .filter(
                YouTubeAnalyticsRow.report_type == "video",
                YouTubeAnalyticsRow.object_id == dimension_value,
                YouTubeAnalyticsRow.dimension_name == "video",
                YouTubeAnalyticsRow.dimension_value == dimension_value,
                YouTubeAnalyticsRow.start_date == start,
                YouTubeAnalyticsRow.end_date == end,
            )
            .one_or_none()
        )
        if record is None:
            record = YouTubeAnalyticsRow(
                report_type="video",
                object_id=dimension_value or "unknown",
                dimension_name="video",
                dimension_value=dimension_value,
                start_date=start,
                end_date=end,
                metrics_json=json.dumps(metrics),
                raw_json=json.dumps(row),
            )
            db.add(record)
            synced += 1
        else:
            record.metrics_json = json.dumps(metrics)
            record.raw_json = json.dumps(row)
    db.commit()
    return SyncResult(synced=synced, detail=f"Synced {len(rows)} YouTube video analytics rows")


@app.get("/channel", response_model=list[ChannelRead])
def list_channel(db: Session = Depends(get_db)) -> list[YouTubeChannel]:
    return db.query(YouTubeChannel).order_by(YouTubeChannel.id.desc()).all()


@app.get("/videos", response_model=list[VideoRead])
def list_videos(
    db: Session = Depends(get_db),
    limit: int = Query(default=50, le=200),
) -> list[YouTubeVideo]:
    return db.query(YouTubeVideo).order_by(YouTubeVideo.published_at.desc()).limit(limit).all()


@app.get("/comments", response_model=list[CommentRead])
def list_comments(
    db: Session = Depends(get_db),
    limit: int = Query(default=100, le=500),
) -> list[YouTubeComment]:
    return db.query(YouTubeComment).order_by(YouTubeComment.published_at.desc()).limit(limit).all()


@app.get("/analytics", response_model=list[AnalyticsRead])
def list_analytics(
    db: Session = Depends(get_db),
    limit: int = Query(default=200, le=1000),
) -> list[YouTubeAnalyticsRow]:
    return db.query(YouTubeAnalyticsRow).order_by(YouTubeAnalyticsRow.id.desc()).limit(limit).all()
