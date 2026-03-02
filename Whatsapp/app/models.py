from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class WhatsAppContact(Base):
    __tablename__ = "whatsapp_contacts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    wa_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    profile_name: Mapped[str | None] = mapped_column(Text, nullable=True)


class WhatsAppMessage(Base):
    __tablename__ = "whatsapp_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    wa_message_id: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    conversation_key: Mapped[str] = mapped_column(String(64), index=True)
    direction: Mapped[str] = mapped_column(String(16), index=True)
    message_type: Mapped[str] = mapped_column(String(32), index=True)
    sender_wa_id: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    recipient_wa_id: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    text_body: Mapped[str | None] = mapped_column(Text, nullable=True)
    media_id: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    media_mime_type: Mapped[str | None] = mapped_column(String(128), nullable=True)
    media_sha256: Mapped[str | None] = mapped_column(String(256), nullable=True)
    local_media_path: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    timestamp: Mapped[str | None] = mapped_column(String(64), nullable=True)
    agent_status: Mapped[str] = mapped_column(String(16), default="pending", index=True)
    raw_json: Mapped[str] = mapped_column(Text)
