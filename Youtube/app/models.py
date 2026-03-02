from sqlalchemy import Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class YouTubeChannel(Base):
    __tablename__ = "youtube_channels"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    channel_id: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    title: Mapped[str | None] = mapped_column(Text, nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    uploads_playlist_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    raw_json: Mapped[str] = mapped_column(Text)


class YouTubeVideo(Base):
    __tablename__ = "youtube_videos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    video_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    channel_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    title: Mapped[str | None] = mapped_column(Text, nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    published_at: Mapped[str | None] = mapped_column(String(64), nullable=True)
    privacy_status: Mapped[str | None] = mapped_column(String(32), nullable=True)
    raw_json: Mapped[str] = mapped_column(Text)


class YouTubeComment(Base):
    __tablename__ = "youtube_comments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    comment_thread_id: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    video_id: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    author_display_name: Mapped[str | None] = mapped_column(Text, nullable=True)
    text_display: Mapped[str | None] = mapped_column(Text, nullable=True)
    published_at: Mapped[str | None] = mapped_column(String(64), nullable=True)
    updated_at: Mapped[str | None] = mapped_column(String(64), nullable=True)
    raw_json: Mapped[str] = mapped_column(Text)


class YouTubeAnalyticsRow(Base):
    __tablename__ = "youtube_analytics_rows"
    __table_args__ = (
        UniqueConstraint(
            "report_type",
            "object_id",
            "dimension_name",
            "dimension_value",
            "start_date",
            "end_date",
            name="uq_youtube_analytics_row",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    report_type: Mapped[str] = mapped_column(String(32), index=True)
    object_id: Mapped[str] = mapped_column(String(128), index=True)
    dimension_name: Mapped[str | None] = mapped_column(String(64), nullable=True)
    dimension_value: Mapped[str | None] = mapped_column(String(128), nullable=True)
    start_date: Mapped[str] = mapped_column(String(16), index=True)
    end_date: Mapped[str] = mapped_column(String(16), index=True)
    metrics_json: Mapped[str] = mapped_column(Text)
    raw_json: Mapped[str] = mapped_column(Text)
