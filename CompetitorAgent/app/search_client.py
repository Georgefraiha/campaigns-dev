from __future__ import annotations

import json
import re
from dataclasses import dataclass
from urllib.parse import quote, unquote, urlparse

import httpx
from bs4 import BeautifulSoup

from app.config import Settings


class SearchProviderError(RuntimeError):
    pass


@dataclass
class SearchResult:
    title: str
    url: str
    snippet: str | None
    source: str
    raw_json: str


class SearchClient:
    def __init__(self, settings: Settings):
        self._settings = settings

    async def search(self, query: str, max_results: int = 10) -> list[SearchResult]:
        provider = self._settings.search_provider.lower()
        if provider == "serpapi" and self._settings.serpapi_api_key:
            return await self._search_serpapi(query, max_results)
        return await self._search_duckduckgo(query, max_results)

    async def _search_serpapi(self, query: str, max_results: int) -> list[SearchResult]:
        params = {
            "engine": "google",
            "q": query,
            "num": max_results,
            "api_key": self._settings.serpapi_api_key,
        }
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.get("https://serpapi.com/search.json", params=params)
        if response.status_code >= 400:
            raise SearchProviderError(f"SerpApi search failed {response.status_code}: {response.text}")
        payload = response.json()
        results: list[SearchResult] = []
        for item in payload.get("organic_results", [])[:max_results]:
            results.append(
                SearchResult(
                    title=item.get("title", ""),
                    url=item.get("link", ""),
                    snippet=item.get("snippet"),
                    source="serpapi",
                    raw_json=json.dumps(item),
                )
            )
        return results

    async def _search_duckduckgo(self, query: str, max_results: int) -> list[SearchResult]:
        url = f"https://html.duckduckgo.com/html/?q={quote(query)}"
        headers = {"User-Agent": "Mozilla/5.0"}
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds, follow_redirects=True) as client:
            response = await client.get(url, headers=headers)
        if response.status_code >= 400:
            raise SearchProviderError(f"DuckDuckGo search failed {response.status_code}: {response.text}")

        soup = BeautifulSoup(response.text, "html.parser")
        results: list[SearchResult] = []
        for node in soup.select(".result")[:max_results]:
            anchor = node.select_one(".result__a")
            snippet_node = node.select_one(".result__snippet")
            if not anchor:
                continue
            href = anchor.get("href", "")
            clean_url = self._extract_duckduckgo_target(href)
            results.append(
                SearchResult(
                    title=anchor.get_text(" ", strip=True),
                    url=clean_url,
                    snippet=snippet_node.get_text(" ", strip=True) if snippet_node else None,
                    source="duckduckgo",
                    raw_json=json.dumps({"href": href}),
                )
            )
        return results

    @staticmethod
    def _extract_duckduckgo_target(href: str) -> str:
        if "uddg=" in href:
            match = re.search(r"uddg=([^&]+)", href)
            if match:
                return unquote(match.group(1))
        return href


PLATFORM_HOSTS = {
    "instagram": ["instagram.com", "www.instagram.com"],
    "facebook": ["facebook.com", "www.facebook.com"],
    "x": ["x.com", "www.x.com", "twitter.com", "www.twitter.com"],
    "tiktok": ["tiktok.com", "www.tiktok.com"],
}


def detect_platform(url: str) -> str | None:
    host = urlparse(url).netloc.lower()
    for platform, hosts in PLATFORM_HOSTS.items():
        if host in hosts:
            return platform
    return None


def extract_handle(platform: str, url: str) -> str | None:
    path = urlparse(url).path.strip("/")
    if not path:
        return None
    first = path.split("/")[0]
    if platform == "tiktok" and first.startswith("@"):
        return first.lstrip("@")
    if platform in {"instagram", "x"}:
        return first.lstrip("@")
    if platform == "facebook":
        if first in {"ads", "watch", "reel", "share", "groups"}:
            return None
        return first
    return None
