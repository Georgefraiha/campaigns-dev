from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "instagram-tracker"
    environment: str = "development"
    debug: bool = False

    meta_graph_api_version: str = "v25.0"
    meta_graph_base_url: str = "https://graph.facebook.com"

    instagram_business_account_id: str = Field(..., alias="INSTAGRAM_BUSINESS_ACCOUNT_ID")
    instagram_access_token: str = Field(..., alias="INSTAGRAM_ACCESS_TOKEN")

    meta_app_secret: str = Field(..., alias="META_APP_SECRET")
    meta_webhook_verify_token: str = Field(..., alias="META_WEBHOOK_VERIFY_TOKEN")
    verify_webhook_signature: bool = True

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/instagram_tracker"
    request_timeout_seconds: float = 30.0

    instagram_media_fields: str = (
        "id,caption,media_type,media_url,permalink,thumbnail_url,"
        "timestamp,username,like_count,comments_count"
    )
    instagram_account_metrics: str = "impressions,reach,profile_views"
    instagram_media_metrics: str = "engagement,impressions,reach,saved"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
