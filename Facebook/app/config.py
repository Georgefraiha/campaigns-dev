from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "facebook-tracker"
    environment: str = "development"
    debug: bool = False

    meta_graph_api_version: str = "v25.0"
    meta_graph_base_url: str = "https://graph.facebook.com"

    facebook_page_id: str = Field(..., alias="FACEBOOK_PAGE_ID")
    facebook_page_access_token: str = Field(..., alias="FACEBOOK_PAGE_ACCESS_TOKEN")

    meta_app_secret: str = Field(..., alias="META_APP_SECRET")
    meta_webhook_verify_token: str = Field(..., alias="META_WEBHOOK_VERIFY_TOKEN")
    verify_webhook_signature: bool = True

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/facebook_tracker"
    request_timeout_seconds: float = 30.0

    page_feed_fields: str = (
        "id,message,created_time,permalink_url,full_picture,"
        "attachments{media_type,type,url},status_type"
    )
    page_insight_metrics: str = "page_impressions,page_impressions_unique,page_post_engagements"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
