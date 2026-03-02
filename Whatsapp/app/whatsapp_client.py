from __future__ import annotations

from pathlib import Path
from typing import Any

import httpx

from app.config import Settings


class WhatsAppApiError(RuntimeError):
    pass


class WhatsAppCloudApiClient:
    def __init__(self, settings: Settings):
        self._settings = settings
        self._base_url = f"{settings.meta_graph_base_url.rstrip('/')}/{settings.meta_graph_api_version}"

    async def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json_body: dict[str, Any] | None = None,
        data: dict[str, Any] | None = None,
        files: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
        absolute_url: str | None = None,
    ) -> dict[str, Any]:
        req_headers = {"Authorization": f"Bearer {self._settings.whatsapp_access_token}"}
        if headers:
            req_headers.update(headers)

        url = absolute_url or f"{self._base_url}/{path.lstrip('/')}"
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.request(
                method,
                url,
                params=params,
                json=json_body,
                data=data,
                files=files,
                headers=req_headers,
            )

        if response.status_code >= 400:
            raise WhatsAppApiError(f"WhatsApp API error {response.status_code}: {response.text}")

        content_type = response.headers.get("content-type", "")
        if "application/json" in content_type:
            return response.json()
        return {"raw": response.text}

    async def send_text(self, to: str, body: str, reply_to_message_id: str | None = None) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "messaging_product": "whatsapp",
            "to": to,
            "type": "text",
            "text": {"body": body},
        }
        if reply_to_message_id:
            payload["context"] = {"message_id": reply_to_message_id}
        return await self._request("POST", f"{self._settings.whatsapp_phone_number_id}/messages", json_body=payload)

    async def send_audio(
        self,
        to: str,
        media_id: str | None = None,
        link: str | None = None,
        reply_to_message_id: str | None = None,
    ) -> dict[str, Any]:
        audio_payload = {"id": media_id} if media_id else {"link": link}
        payload: dict[str, Any] = {
            "messaging_product": "whatsapp",
            "to": to,
            "type": "audio",
            "audio": audio_payload,
        }
        if reply_to_message_id:
            payload["context"] = {"message_id": reply_to_message_id}
        return await self._request("POST", f"{self._settings.whatsapp_phone_number_id}/messages", json_body=payload)

    async def send_video(
        self,
        to: str,
        media_id: str | None = None,
        link: str | None = None,
        caption: str | None = None,
        reply_to_message_id: str | None = None,
    ) -> dict[str, Any]:
        video_payload = {"id": media_id} if media_id else {"link": link}
        if caption:
            video_payload["caption"] = caption
        payload: dict[str, Any] = {
            "messaging_product": "whatsapp",
            "to": to,
            "type": "video",
            "video": video_payload,
        }
        if reply_to_message_id:
            payload["context"] = {"message_id": reply_to_message_id}
        return await self._request("POST", f"{self._settings.whatsapp_phone_number_id}/messages", json_body=payload)

    async def upload_media(self, file_path: Path, mime_type: str) -> dict[str, Any]:
        with file_path.open("rb") as handle:
            files = {"file": (file_path.name, handle, mime_type)}
            data = {"messaging_product": "whatsapp", "type": mime_type}
            return await self._request("POST", f"{self._settings.whatsapp_phone_number_id}/media", data=data, files=files)

    async def get_media_metadata(self, media_id: str) -> dict[str, Any]:
        return await self._request("GET", media_id)

    async def download_media_bytes(self, media_url: str) -> bytes:
        async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
            response = await client.get(
                media_url,
                headers={"Authorization": f"Bearer {self._settings.whatsapp_access_token}"},
            )
        if response.status_code >= 400:
            raise WhatsAppApiError(f"WhatsApp media download failed {response.status_code}: {response.text}")
        return response.content
