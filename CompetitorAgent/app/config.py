from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "competitor-agent"
    environment: str = "development"
    debug: bool = False

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/competitor_agent"
    request_timeout_seconds: float = 30.0

    search_provider: str = "duckduckgo"
    serpapi_api_key: str | None = None

    x_bearer_token: str | None = None
    meta_ad_library_country: str = "ALL"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
