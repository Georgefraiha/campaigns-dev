from sqlalchemy import Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class InstagramMedia(Base):
    __tablename__ = "instagram_media"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    media_id: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    caption: Mapped[str | None] = mapped_column(Text, nullable=True)
    media_type: Mapped[str | None] = mapped_column(String(64), nullable=True)
    media_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    permalink: Mapped[str | None] = mapped_column(Text, nullable=True)
    timestamp: Mapped[str | None] = mapped_column(String(64), nullable=True)
    raw_json: Mapped[str] = mapped_column(Text)


class InstagramInsightSnapshot(Base):
    __tablename__ = "instagram_insight_snapshots"
    __table_args__ = (
        UniqueConstraint(
            "object_id",
            "metric_name",
            "period",
            "end_time",
            name="uq_ig_object_metric_period_end_time",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    object_id: Mapped[str] = mapped_column(String(128), index=True)
    object_type: Mapped[str] = mapped_column(String(32), index=True)
    metric_name: Mapped[str] = mapped_column(String(128), index=True)
    period: Mapped[str | None] = mapped_column(String(32), nullable=True)
    end_time: Mapped[str | None] = mapped_column(String(64), nullable=True)
    value_json: Mapped[str] = mapped_column(Text)
    raw_json: Mapped[str] = mapped_column(Text)


class InstagramMessageEvent(Base):
    __tablename__ = "instagram_message_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    source_event_id: Mapped[str | None] = mapped_column(String(128), unique=True, nullable=True, index=True)
    event_type: Mapped[str] = mapped_column(String(64), index=True)
    sender_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    recipient_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    event_time: Mapped[str | None] = mapped_column(String(64), nullable=True)
    message_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    raw_json: Mapped[str] = mapped_column(Text)
