# Instagram Tracker Backend

FastAPI service for tracking Instagram professional account media, impressions and reach snapshots, and Instagram Messaging webhook events.

## What it supports

- Sync Instagram media from a professional account
- Sync account-level insights like impressions, reach, and profile views
- Sync media-level insights like engagement, impressions, reach, and saved
- Receive Instagram Messaging webhook events and store them

## Meta requirements

- An Instagram Professional account, not a personal account
- A Meta app configured for Instagram Graph API and Instagram Messaging
- An access token approved for the permissions your app needs
- Commonly needed permissions:
  - `instagram_basic`
  - `instagram_manage_insights`
  - `instagram_manage_messages`
  - `pages_manage_metadata`
  - `pages_show_list`
  - `business_management`

Message tracking is webhook-first. This backend stores new events after your webhook is live and does not promise historical DM backfill.

## Setup

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8102
```

Copy `.env.example` to `.env` before starting.
Create the PostgreSQL database first, for example `instagram_tracker`.

## Main endpoints

- `GET /health`
- `POST /sync/media`
- `POST /sync/account-insights`
- `POST /sync/media-insights`
- `GET /media`
- `GET /insights`
- `GET /messages`
- `GET /webhooks/meta`
- `POST /webhooks/meta`

## Webhook setup

- Set the callback URL to `/webhooks/meta`
- Use `META_WEBHOOK_VERIFY_TOKEN` in the App Dashboard
- Keep `META_APP_SECRET` set so `X-Hub-Signature-256` can be validated

## Full setup guide

See [META_SETUP.md](/c:/Users/Admin/Desktop/Campains/META_SETUP.md) for token creation, account IDs, webhook setup, and example usage.
See [POSTGRES_SETUP.md](/c:/Users/Admin/Desktop/Campains/POSTGRES_SETUP.md) for database creation.
