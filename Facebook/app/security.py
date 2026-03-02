import hashlib
import hmac

from fastapi import HTTPException, Request, status

from app.config import Settings


def verify_meta_signature(request_body: bytes, signature_header: str | None, settings: Settings) -> None:
    if not settings.verify_webhook_signature:
        return
    if not signature_header:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing signature header")

    try:
        algorithm, provided_signature = signature_header.split("=", 1)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid signature header") from exc

    if algorithm.lower() != "sha256":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unsupported signature algorithm")

    expected_signature = hmac.new(
        settings.meta_app_secret.encode("utf-8"),
        msg=request_body,
        digestmod=hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, provided_signature):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid webhook signature")


async def get_verified_request_body(request: Request, settings: Settings) -> bytes:
    body = await request.body()
    verify_meta_signature(body, request.headers.get("X-Hub-Signature-256"), settings)
    return body
