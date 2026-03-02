# Facebook Tracker Backend

FastAPI service for tracking Facebook Page posts, Page impressions and engagement snapshots, and Messenger webhook events.

## What it supports

- Sync Facebook Page feed data through Graph API
- Sync Page Insights metrics through Graph API
- Receive Messenger webhooks for messages, deliveries, reads, and postbacks
- Store data in PostgreSQL

## Meta requirements

- A Meta app with Messenger and Facebook Login configured
- A Facebook Page you manage
- A Page access token with the permissions your app was approved for
- Commonly needed permissions:
  - `pages_read_engagement`
  - `pages_read_user_content`
  - `pages_manage_metadata`

Message history is not backfilled here. Tracking starts when your webhook is subscribed and live.

## Setup

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8101
```

Copy `.env.example` to `.env` before starting.
Create the PostgreSQL database first, for example `facebook_tracker`.

## Main endpoints

- `GET /health`
- `POST /sync/posts`
- `POST /sync/insights`
- `GET /posts`
- `GET /insights`
- `GET /messages`
- `GET /webhooks/meta`
- `POST /webhooks/meta`

## Webhook setup

- Set the callback URL to `/webhooks/meta`
- Use `META_WEBHOOK_VERIFY_TOKEN` as the verify token
- Keep `META_APP_SECRET` set so `X-Hub-Signature-256` can be validated

## Full setup guide

See [META_SETUP.md](/c:/Users/Admin/Desktop/Campains/META_SETUP.md) for token creation, account IDs, webhook setup, and example usage.
See [POSTGRES_SETUP.md](/c:/Users/Admin/Desktop/Campains/POSTGRES_SETUP.md) for database creation.
