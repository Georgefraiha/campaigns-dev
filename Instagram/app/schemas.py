from pydantic import BaseModel


class SyncResult(BaseModel):
    synced: int
    detail: str


class WebhookIngestResult(BaseModel):
    processed: int
    detail: str


class MediaRead(BaseModel):
    media_id: str
    caption: str | None
    media_type: str | None
    media_url: str | None
    permalink: str | None
    timestamp: str | None

    model_config = {"from_attributes": True}


class InsightRead(BaseModel):
    object_id: str
    object_type: str
    metric_name: str
    period: str | None
    end_time: str | None
    value_json: str

    model_config = {"from_attributes": True}


class MessageRead(BaseModel):
    source_event_id: str | None
    event_type: str
    sender_id: str | None
    recipient_id: str | None
    event_time: str | None
    message_text: str | None

    model_config = {"from_attributes": True}
