from pydantic import BaseModel


class DiscoverRequest(BaseModel):
    area: str
    category: str
    keywords: list[str] = []
    platforms: list[str] = ["instagram", "facebook", "x", "tiktok"]
    max_results_per_platform: int = 8


class ScanRequest(BaseModel):
    include_campaigns: bool = True
    max_results_per_platform: int = 10


class SyncResult(BaseModel):
    synced: int
    detail: str


class CompetitorRead(BaseModel):
    id: int
    brand_name: str
    area: str
    category: str
    summary: str | None

    model_config = {"from_attributes": True}


class PlatformProfileRead(BaseModel):
    competitor_id: int
    platform: str
    handle: str | None
    profile_url: str
    title: str | None
    snippet: str | None
    discovered_query: str | None
    relevance_score: float | None

    model_config = {"from_attributes": True}


class ObservationRead(BaseModel):
    competitor_id: int
    platform: str
    observation_type: str
    title: str | None
    content_snippet: str | None
    source_url: str
    published_at: str | None
    discovered_query: str | None

    model_config = {"from_attributes": True}
