from __future__ import annotations

from datetime import date, timedelta
from typing import Any
from urllib.parse import urlencode

import httpx

from app.config import Settings


class YouTubeApiError(RuntimeError):
    pass


class YouTubeOAuthClient:
    auth_base_url = "https://accounts.google.com/o/oauth2/v2/auth"
    token_url = "https://oauth2.googleapis.com/token"

    def __init__(self, settings: Settings):
        self._settings = settings

    def build_auth_url(self, state: str | None = None) -> str:
        if not self._settings.google_oauth_client_id or not self._settings.google_oauth_redirect_uri:
            raise YouTubeApiError("Missing GOOGLE_OAUTH_CLIENT_ID or GOOGLE_OAUTH_REDIRECT_URI")

        params = {
            "client_id": self._settings.google_oauth_client_id,
            "redirect_uri": self._settings.google_oauth_redirect_uri,
            "response_type": "code",
            "access_type": "offline",
            "prompt": "consent",
            "scope": self._settings.oauth_scopes,
        }
        if state:
            params["state"] = state
        return f"{self.auth_base_url}?{urlencode(params)}"

    async def exchange_code(self, code: str) -> dict[str, Any]:
        if (
            not self._settings.google_oauth_client_id
            or not self._settings.google_oauth_client_secret
            or not self._settings.google_oauth_redirect_uri
        ):
            raise YouTubeApiError("Missing OAuth client settings in .env")

        data = {
            "code": code,
            "client_id": self._settings.google_oauth_client_id,
            "client_secret": self._settings.google_oauth_client_secret,
            "redirect_uri": self._settings.google_oauth_redirect_uri,
            "grant_type": "authorization_code",
        }
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.post(self.token_url, data=data)
        if response.status_code >= 400:
            raise YouTubeApiError(f"OAuth exchange failed {response.status_code}: {response.text}")
        return response.json()

    async def refresh_access_token(self) -> str:
        if (
            not self._settings.google_oauth_client_id
            or not self._settings.google_oauth_client_secret
            or not self._settings.google_oauth_refresh_token
        ):
            if self._settings.google_oauth_access_token:
                return self._settings.google_oauth_access_token
            raise YouTubeApiError("Missing refresh token or fallback access token in .env")

        data = {
            "client_id": self._settings.google_oauth_client_id,
            "client_secret": self._settings.google_oauth_client_secret,
            "refresh_token": self._settings.google_oauth_refresh_token,
            "grant_type": "refresh_token",
        }
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.post(self.token_url, data=data)
        if response.status_code >= 400:
            raise YouTubeApiError(f"OAuth refresh failed {response.status_code}: {response.text}")
        payload = response.json()
        return payload["access_token"]


class YouTubeApiClient:
    def __init__(self, settings: Settings):
        self._settings = settings
        self._oauth = YouTubeOAuthClient(settings)

    async def _authorized_get(self, base_url: str, path: str, params: dict[str, Any]) -> dict[str, Any]:
        token = await self._oauth.refresh_access_token()
        headers = {"Authorization": f"Bearer {token}"}
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.get(f"{base_url}/{path.lstrip('/')}", params=params, headers=headers)
        if response.status_code >= 400:
            raise YouTubeApiError(f"YouTube API error {response.status_code}: {response.text}")
        return response.json()

    async def get_my_channel(self) -> dict[str, Any]:
        return await self._authorized_get(
            self._settings.youtube_data_api_base_url,
            "channels",
            {"part": self._settings.channel_parts, "mine": "true"},
        )

    async def get_playlist_items(self, playlist_id: str, max_results: int = 50) -> list[dict[str, Any]]:
        items: list[dict[str, Any]] = []
        page_token: str | None = None
        while len(items) < max_results:
            batch_size = min(50, max_results - len(items))
            params = {
                "part": "contentDetails",
                "playlistId": playlist_id,
                "maxResults": batch_size,
            }
            if page_token:
                params["pageToken"] = page_token
            payload = await self._authorized_get(self._settings.youtube_data_api_base_url, "playlistItems", params)
            items.extend(payload.get("items", []))
            page_token = payload.get("nextPageToken")
            if not page_token:
                break
        return items

    async def get_videos(self, video_ids: list[str]) -> list[dict[str, Any]]:
        if not video_ids:
            return []
        payload = await self._authorized_get(
            self._settings.youtube_data_api_base_url,
            "videos",
            {"part": self._settings.video_parts, "id": ",".join(video_ids[:50])},
        )
        return payload.get("items", [])

    async def get_comment_threads(self, video_id: str, max_results: int = 100) -> list[dict[str, Any]]:
        items: list[dict[str, Any]] = []
        page_token: str | None = None
        while len(items) < max_results:
            batch_size = min(100, max_results - len(items))
            params = {
                "part": self._settings.comment_parts,
                "videoId": video_id,
                "textFormat": "plainText",
                "maxResults": batch_size,
            }
            if page_token:
                params["pageToken"] = page_token
            payload = await self._authorized_get(self._settings.youtube_data_api_base_url, "commentThreads", params)
            items.extend(payload.get("items", []))
            page_token = payload.get("nextPageToken")
            if not page_token:
                break
        return items

    async def query_channel_analytics(
        self,
        start_date: str | None = None,
        end_date: str | None = None,
    ) -> dict[str, Any]:
        end = end_date or date.today().isoformat()
        start = start_date or (date.today() - timedelta(days=30)).isoformat()
        return await self._authorized_get(
            self._settings.youtube_analytics_api_base_url,
            "reports",
            {
                "ids": "channel==MINE",
                "startDate": start,
                "endDate": end,
                "metrics": self._settings.channel_metrics,
                "dimensions": "day",
                "sort": "day",
            },
        )

    async def query_video_analytics(
        self,
        start_date: str | None = None,
        end_date: str | None = None,
    ) -> dict[str, Any]:
        end = end_date or date.today().isoformat()
        start = start_date or (date.today() - timedelta(days=30)).isoformat()
        return await self._authorized_get(
            self._settings.youtube_analytics_api_base_url,
            "reports",
            {
                "ids": "channel==MINE",
                "startDate": start,
                "endDate": end,
                "metrics": self._settings.video_metrics,
                "dimensions": "video",
                "sort": "-views",
                "maxResults": 50,
            },
        )
