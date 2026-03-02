from pydantic import BaseModel


class SyncResult(BaseModel):
    synced: int
    detail: str


class WebhookIngestResult(BaseModel):
    processed: int
    detail: str


class MessageRead(BaseModel):
    wa_message_id: str
    conversation_key: str
    direction: str
    message_type: str
    sender_wa_id: str | None
    recipient_wa_id: str | None
    text_body: str | None
    media_id: str | None
    media_mime_type: str | None
    local_media_path: str | None
    status: str | None
    timestamp: str | None
    agent_status: str

    model_config = {"from_attributes": True}


class ContactRead(BaseModel):
    wa_id: str
    profile_name: str | None

    model_config = {"from_attributes": True}


class SendTextRequest(BaseModel):
    to: str
    body: str
    reply_to_message_id: str | None = None


class SendAudioRequest(BaseModel):
    to: str
    media_id: str | None = None
    link: str | None = None
    reply_to_message_id: str | None = None


class SendVideoRequest(BaseModel):
    to: str
    media_id: str | None = None
    link: str | None = None
    caption: str | None = None
    reply_to_message_id: str | None = None


class OutboundMessageResponse(BaseModel):
    wa_message_id: str | None
    detail: str


class MediaDownloadResponse(BaseModel):
    wa_message_id: str
    media_id: str
    local_path: str


class MarkProcessedResponse(BaseModel):
    wa_message_id: str
    agent_status: str
