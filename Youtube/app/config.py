from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "youtube-tracker"
    environment: str = "development"
    debug: bool = False

    youtube_data_api_base_url: str = "https://www.googleapis.com/youtube/v3"
    youtube_analytics_api_base_url: str = "https://youtubeanalytics.googleapis.com/v2"

    google_oauth_client_id: str | None = None
    google_oauth_client_secret: str | None = None
    google_oauth_redirect_uri: str | None = None
    google_oauth_refresh_token: str | None = None
    google_oauth_access_token: str | None = None

    youtube_channel_id: str | None = None

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/youtube_tracker"
    request_timeout_seconds: float = 30.0

    oauth_scopes: str = (
        "https://www.googleapis.com/auth/youtube.readonly "
        "https://www.googleapis.com/auth/youtube.force-ssl "
        "https://www.googleapis.com/auth/yt-analytics.readonly"
    )

    channel_parts: str = "snippet,statistics,contentDetails,status"
    video_parts: str = "snippet,contentDetails,statistics,status"
    comment_parts: str = "id,snippet,replies"
    channel_metrics: str = (
        "views,engagedViews,estimatedMinutesWatched,averageViewDuration,"
        "likes,comments,subscribersGained,subscribersLost"
    )
    video_metrics: str = "views,engagedViews,estimatedMinutesWatched,averageViewDuration,likes,comments"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
