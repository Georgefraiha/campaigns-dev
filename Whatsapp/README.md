# WhatsApp Agent Backend

FastAPI service for WhatsApp Cloud API with agent-facing inbox and reply endpoints.

## What it supports

- Receive inbound WhatsApp webhook events
- Store contacts and inbound/outbound messages
- Download inbound media locally
- Upload media to WhatsApp Cloud API
- Send text, audio, and video messages
- Expose pending inbox items for an AI agent

## Main endpoints

- `GET /health`
- `GET /webhooks/meta`
- `POST /webhooks/meta`
- `GET /contacts`
- `GET /messages`
- `GET /agent/inbox`
- `GET /agent/conversations/{conversation_key}/messages`
- `POST /agent/messages/{wa_message_id}/mark-processed`
- `POST /media/upload`
- `POST /media/{wa_message_id}/download`
- `POST /agent/reply/text`
- `POST /agent/reply/audio`
- `POST /agent/reply/video`

## Setup

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8104
```

Copy `.env.example` to `.env` before starting.
Create the PostgreSQL database first, for example `whatsapp_agent`.

## Full setup guide

See [WHATSAPP_SETUP.md](/c:/Users/Admin/Desktop/Campains/WHATSAPP_SETUP.md) for Meta setup, tokens, phone number ID, webhook configuration, and agent usage.
See [POSTGRES_SETUP.md](/c:/Users/Admin/Desktop/Campains/POSTGRES_SETUP.md) for database creation.
