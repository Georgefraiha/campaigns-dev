# YouTube Tracker Backend

FastAPI service for tracking your YouTube channel, uploaded videos, comments, and analytics.

## What it supports

- OAuth helper endpoints for Google authorization
- Sync your authenticated YouTube channel
- Sync uploaded videos from your uploads playlist
- Sync top-level comment threads for stored videos
- Sync channel analytics and top video analytics

## What it does not pretend to support

- Regular DM inbox tracking, because YouTube does not expose a normal channel DM API like Meta
- Generic webhook-based message tracking for comments, because YouTube analytics and comments are typically polled

## Setup

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8103
```

Copy `.env.example` to `.env` before starting.
Create the PostgreSQL database first, for example `youtube_tracker`.

## Main endpoints

- `GET /health`
- `GET /auth/url`
- `GET /auth/callback`
- `POST /sync/channel`
- `POST /sync/videos`
- `POST /sync/comments`
- `POST /sync/analytics/channel`
- `POST /sync/analytics/videos`
- `GET /channel`
- `GET /videos`
- `GET /comments`
- `GET /analytics`

## Full setup guide

See [YOUTUBE_SETUP.md](/c:/Users/Admin/Desktop/Campains/YOUTUBE_SETUP.md) for Google Cloud setup, OAuth token flow, and usage examples.
See [POSTGRES_SETUP.md](/c:/Users/Admin/Desktop/Campains/POSTGRES_SETUP.md) for database creation.
