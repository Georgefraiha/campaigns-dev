from sqlalchemy import Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class FacebookPost(Base):
    __tablename__ = "facebook_posts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    post_id: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_time: Mapped[str | None] = mapped_column(String(64), nullable=True)
    permalink_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    full_picture: Mapped[str | None] = mapped_column(Text, nullable=True)
    raw_json: Mapped[str] = mapped_column(Text)


class FacebookInsightSnapshot(Base):
    __tablename__ = "facebook_insight_snapshots"
    __table_args__ = (
        UniqueConstraint("metric_name", "period", "end_time", name="uq_fb_metric_period_end_time"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    metric_name: Mapped[str] = mapped_column(String(128), index=True)
    period: Mapped[str | None] = mapped_column(String(32), nullable=True)
    end_time: Mapped[str | None] = mapped_column(String(64), nullable=True)
    value_json: Mapped[str] = mapped_column(Text)
    raw_json: Mapped[str] = mapped_column(Text)


class FacebookMessageEvent(Base):
    __tablename__ = "facebook_message_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    source_event_id: Mapped[str | None] = mapped_column(String(128), unique=True, nullable=True, index=True)
    event_type: Mapped[str] = mapped_column(String(64), index=True)
    sender_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    recipient_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    event_time: Mapped[str | None] = mapped_column(String(64), nullable=True)
    message_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    raw_json: Mapped[str] = mapped_column(Text)
