from pydantic import BaseModel


class SyncResult(BaseModel):
    synced: int
    detail: str


class AuthUrlResponse(BaseModel):
    authorization_url: str


class TokenExchangeResponse(BaseModel):
    access_token: str
    refresh_token: str | None = None
    expires_in: int | None = None
    token_type: str | None = None
    scope: str | None = None


class ChannelRead(BaseModel):
    channel_id: str
    title: str | None
    description: str | None
    uploads_playlist_id: str | None

    model_config = {"from_attributes": True}


class VideoRead(BaseModel):
    video_id: str
    channel_id: str | None
    title: str | None
    description: str | None
    published_at: str | None
    privacy_status: str | None

    model_config = {"from_attributes": True}


class CommentRead(BaseModel):
    comment_thread_id: str
    video_id: str | None
    author_display_name: str | None
    text_display: str | None
    published_at: str | None
    updated_at: str | None

    model_config = {"from_attributes": True}


class AnalyticsRead(BaseModel):
    report_type: str
    object_id: str
    dimension_name: str | None
    dimension_value: str | None
    start_date: str
    end_date: str
    metrics_json: str

    model_config = {"from_attributes": True}
