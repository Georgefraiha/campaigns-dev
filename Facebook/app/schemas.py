from pydantic import BaseModel


class SyncResult(BaseModel):
    synced: int
    detail: str


class WebhookIngestResult(BaseModel):
    processed: int
    detail: str


class PostRead(BaseModel):
    post_id: str
    message: str | None
    created_time: str | None
    permalink_url: str | None
    full_picture: str | None

    model_config = {"from_attributes": True}


class InsightRead(BaseModel):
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
