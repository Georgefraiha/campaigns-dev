from __future__ import annotations

from typing import Any

import httpx

from app.config import Settings


class XApiError(RuntimeError):
    pass


class XClient:
    base_url = "https://api.x.com/2"

    def __init__(self, settings: Settings):
        self._settings = settings

    @property
    def enabled(self) -> bool:
        return bool(self._settings.x_bearer_token)

    async def _get(self, path: str, params: dict[str, Any]) -> dict[str, Any]:
        if not self._settings.x_bearer_token:
            raise XApiError("Missing X_BEARER_TOKEN in .env")
        headers = {"Authorization": f"Bearer {self._settings.x_bearer_token}"}
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.get(f"{self.base_url}/{path.lstrip('/')}", params=params, headers=headers)
        if response.status_code >= 400:
            raise XApiError(f"X API error {response.status_code}: {response.text}")
        return response.json()

    async def recent_search(self, query: str, max_results: int = 10) -> list[dict[str, Any]]:
        payload = await self._get(
            "tweets/search/recent",
            {
                "query": query,
                "max_results": min(max_results, 100),
                "tweet.fields": "created_at,public_metrics,text,author_id",
            },
        )
        return payload.get("data", [])
