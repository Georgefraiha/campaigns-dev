from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "whatsapp-agent"
    environment: str = "development"
    debug: bool = False

    meta_graph_api_version: str = "v23.0"
    meta_graph_base_url: str = "https://graph.facebook.com"

    whatsapp_access_token: str = Field(..., alias="WHATSAPP_ACCESS_TOKEN")
    whatsapp_phone_number_id: str = Field(..., alias="WHATSAPP_PHONE_NUMBER_ID")
    whatsapp_business_account_id: str | None = Field(default=None, alias="WHATSAPP_BUSINESS_ACCOUNT_ID")
    whatsapp_business_phone_number: str | None = Field(default=None, alias="WHATSAPP_BUSINESS_PHONE_NUMBER")

    meta_app_secret: str = Field(..., alias="META_APP_SECRET")
    meta_webhook_verify_token: str = Field(..., alias="META_WEBHOOK_VERIFY_TOKEN")
    verify_webhook_signature: bool = True

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/whatsapp_agent"
    request_timeout_seconds: float = 30.0

    media_storage_path: str = "./media"
    auto_download_media: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def media_storage_dir(self) -> Path:
        return Path(self.media_storage_path).resolve()


@lru_cache
def get_settings() -> Settings:
    return Settings()
