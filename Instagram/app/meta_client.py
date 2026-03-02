from typing import Any

import httpx

from app.config import Settings


class MetaApiError(RuntimeError):
    pass


class InstagramGraphClient:
    def __init__(self, settings: Settings):
        self._settings = settings
        self._base_url = f"{settings.meta_graph_base_url.rstrip('/')}/{settings.meta_graph_api_version}"

    async def _get(self, path: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
        request_params = {"access_token": self._settings.instagram_access_token}
        if params:
            request_params.update(params)

        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.get(f"{self._base_url}/{path.lstrip('/')}", params=request_params)

        if response.status_code >= 400:
            raise MetaApiError(f"Meta API error {response.status_code}: {response.text}")
        return response.json()

    async def get_media(self) -> list[dict[str, Any]]:
        payload = await self._get(
            f"{self._settings.instagram_business_account_id}/media",
            {"fields": self._settings.instagram_media_fields},
        )
        return payload.get("data", [])

    async def get_account_insights(self) -> list[dict[str, Any]]:
        payload = await self._get(
            f"{self._settings.instagram_business_account_id}/insights",
            {"metric": self._settings.instagram_account_metrics, "period": "day"},
        )
        return payload.get("data", [])

    async def get_media_insights(self, media_id: str) -> list[dict[str, Any]]:
        payload = await self._get(
            f"{media_id}/insights",
            {"metric": self._settings.instagram_media_metrics},
        )
        return payload.get("data", [])
