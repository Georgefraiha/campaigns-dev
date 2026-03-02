import json
from urllib.parse import quote

from fastapi import Depends, FastAPI, HTTPException, Query
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import Base, engine, get_db
from app.models import Competitor, Observation, PlatformProfile
from app.schemas import (
    CompetitorRead,
    DiscoverRequest,
    ObservationRead,
    PlatformProfileRead,
    ScanRequest,
    SyncResult,
)
from app.search_client import SearchClient, SearchProviderError, detect_platform, extract_handle
from app.x_client import XApiError, XClient

app = FastAPI(title="Competitor Agent API", version="1.0.0")


PLATFORM_QUERY_TEMPLATES = {
    "instagram": 'site:instagram.com "{category}" "{area}"',
    "facebook": 'site:facebook.com "{category}" "{area}"',
    "x": 'site:x.com "{category}" "{area}"',
    "tiktok": 'site:tiktok.com "{category}" "{area}"',
}


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


def get_search_client(settings: Settings = Depends(get_settings)) -> SearchClient:
    return SearchClient(settings)


def get_x_client(settings: Settings = Depends(get_settings)) -> XClient:
    return XClient(settings)


def _normalize_brand(title: str, url: str) -> str:
    clean = title.split("|")[0].split("-")[0].strip()
    if clean:
        return clean[:255]
    return url


def _meta_ad_library_url(brand_name: str, settings: Settings) -> str:
    return (
        "https://www.facebook.com/ads/library/"
        f"?active_status=all&ad_type=all&country={settings.meta_ad_library_country}&q={quote(brand_name)}"
    )


@app.get("/health")
def health(settings: Settings = Depends(get_settings)) -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.post("/discover", response_model=SyncResult)
async def discover_competitors(
    payload: DiscoverRequest,
    settings: Settings = Depends(get_settings),
    search: SearchClient = Depends(get_search_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    synced = 0
    for platform in payload.platforms:
        template = PLATFORM_QUERY_TEMPLATES.get(platform)
        if not template:
            continue
        query = template.format(area=payload.area, category=payload.category)
        if payload.keywords:
            query = f'{query} {" ".join(payload.keywords)}'
        try:
            results = await search.search(query, payload.max_results_per_platform)
        except SearchProviderError as exc:
            raise HTTPException(status_code=502, detail=str(exc)) from exc

        for result in results:
            detected_platform = detect_platform(result.url)
            if detected_platform != platform:
                continue
            brand_name = _normalize_brand(result.title, result.url)
            competitor = (
                db.query(Competitor)
                .filter(
                    Competitor.brand_name == brand_name,
                    Competitor.area == payload.area,
                    Competitor.category == payload.category,
                )
                .one_or_none()
            )
            if competitor is None:
                competitor = Competitor(
                    brand_name=brand_name,
                    area=payload.area,
                    category=payload.category,
                    summary=f"Discovered from {platform} search for {payload.category} in {payload.area}",
                )
                db.add(competitor)
                db.flush()
                synced += 1

            existing_profile = (
                db.query(PlatformProfile)
                .filter(
                    PlatformProfile.competitor_id == competitor.id,
                    PlatformProfile.platform == platform,
                    PlatformProfile.profile_url == result.url,
                )
                .one_or_none()
            )
            if existing_profile is None:
                db.add(
                    PlatformProfile(
                        competitor_id=competitor.id,
                        platform=platform,
                        handle=extract_handle(platform, result.url),
                        profile_url=result.url,
                        title=result.title,
                        snippet=result.snippet,
                        discovered_query=query,
                        relevance_score=None,
                        raw_json=result.raw_json,
                    )
                )
    db.commit()
    return SyncResult(synced=synced, detail="Competitor discovery completed")


@app.post("/competitors/{competitor_id}/scan", response_model=SyncResult)
async def scan_competitor(
    competitor_id: int,
    payload: ScanRequest,
    settings: Settings = Depends(get_settings),
    search: SearchClient = Depends(get_search_client),
    x_client: XClient = Depends(get_x_client),
    db: Session = Depends(get_db),
) -> SyncResult:
    competitor = db.query(Competitor).filter(Competitor.id == competitor_id).one_or_none()
    if competitor is None:
        raise HTTPException(status_code=404, detail="Competitor not found")

    profiles = db.query(PlatformProfile).filter(PlatformProfile.competitor_id == competitor_id).all()
    synced = 0

    for profile in profiles:
        query = f'"{competitor.brand_name}" site:{profile.profile_url.split("/")[2]}'
        try:
            results = await search.search(query, payload.max_results_per_platform)
        except SearchProviderError as exc:
            raise HTTPException(status_code=502, detail=str(exc)) from exc

        for result in results:
            if not result.url:
                continue
            existing = (
                db.query(Observation)
                .filter(
                    Observation.competitor_id == competitor_id,
                    Observation.platform == profile.platform,
                    Observation.source_url == result.url,
                    Observation.observation_type == "post",
                )
                .one_or_none()
            )
            if existing is None:
                db.add(
                    Observation(
                        competitor_id=competitor_id,
                        platform=profile.platform,
                        observation_type="post",
                        title=result.title,
                        content_snippet=result.snippet,
                        source_url=result.url,
                        published_at=None,
                        discovered_query=query,
                        raw_json=result.raw_json,
                    )
                )
                synced += 1

        if payload.include_campaigns and profile.platform in {"instagram", "facebook"}:
            ad_url = _meta_ad_library_url(competitor.brand_name, settings)
            existing = (
                db.query(Observation)
                .filter(
                    Observation.competitor_id == competitor_id,
                    Observation.platform == "facebook",
                    Observation.source_url == ad_url,
                    Observation.observation_type == "campaign",
                )
                .one_or_none()
            )
            if existing is None:
                db.add(
                    Observation(
                        competitor_id=competitor_id,
                        platform="facebook",
                        observation_type="campaign",
                        title=f"Meta Ad Library search for {competitor.brand_name}",
                        content_snippet="Official Meta ad library search URL for competitor campaign review.",
                        source_url=ad_url,
                        published_at=None,
                        discovered_query=competitor.brand_name,
                        raw_json=json.dumps({"brand_name": competitor.brand_name, "ad_library_url": ad_url}),
                    )
                )
                synced += 1

        if profile.platform == "x" and profile.handle and x_client.enabled:
            try:
                tweets = await x_client.recent_search(f"from:{profile.handle}", payload.max_results_per_platform)
            except XApiError:
                tweets = []
            for tweet in tweets:
                tweet_url = f"https://x.com/{profile.handle}/status/{tweet['id']}"
                existing = (
                    db.query(Observation)
                    .filter(
                        Observation.competitor_id == competitor_id,
                        Observation.platform == "x",
                        Observation.source_url == tweet_url,
                        Observation.observation_type == "post",
                    )
                    .one_or_none()
                )
                if existing is None:
                    db.add(
                        Observation(
                            competitor_id=competitor_id,
                            platform="x",
                            observation_type="post",
                            title=f"Post from @{profile.handle}",
                            content_snippet=tweet.get("text"),
                            source_url=tweet_url,
                            published_at=tweet.get("created_at"),
                            discovered_query=f"from:{profile.handle}",
                            raw_json=json.dumps(tweet),
                        )
                    )
                    synced += 1

    db.commit()
    return SyncResult(synced=synced, detail="Competitor scan completed")


@app.get("/competitors", response_model=list[CompetitorRead])
def list_competitors(
    area: str | None = Query(default=None),
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[Competitor]:
    query = db.query(Competitor)
    if area:
        query = query.filter(Competitor.area == area)
    if category:
        query = query.filter(Competitor.category == category)
    return query.order_by(Competitor.id.desc()).all()


@app.get("/competitors/{competitor_id}/profiles", response_model=list[PlatformProfileRead])
def competitor_profiles(competitor_id: int, db: Session = Depends(get_db)) -> list[PlatformProfile]:
    return (
        db.query(PlatformProfile)
        .filter(PlatformProfile.competitor_id == competitor_id)
        .order_by(PlatformProfile.id.desc())
        .all()
    )


@app.get("/competitors/{competitor_id}/observations", response_model=list[ObservationRead])
def competitor_observations(
    competitor_id: int,
    observation_type: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[Observation]:
    query = db.query(Observation).filter(Observation.competitor_id == competitor_id)
    if observation_type:
        query = query.filter(Observation.observation_type == observation_type)
    return query.order_by(Observation.id.desc()).all()
