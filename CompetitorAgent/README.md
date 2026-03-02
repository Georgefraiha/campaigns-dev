# Competitor Agent Backend

FastAPI service for discovering competitors by area and category, finding public cross-platform profiles, and collecting public post or campaign observations.

## What it supports

- Search-based competitor discovery on Instagram, Facebook, X, and TikTok
- Profile extraction and storage per platform
- Public observation collection for posts and campaign references
- Official X recent-post collection when `X_BEARER_TOKEN` is configured
- Meta Ad Library search URL generation for Facebook and Instagram campaign review

## Important limits

- Instagram, Facebook, and TikTok competitor tracking here is search-based and public-result-based
- It does not scrape private data or use unsupported platform access
- Full competitor post history on Instagram and Facebook is generally not available through official public APIs in the same way as owned-account data
- TikTok official competitor research access is limited and not assumed here

## Main endpoints

- `GET /health`
- `POST /discover`
- `POST /competitors/{competitor_id}/scan`
- `GET /competitors`
- `GET /competitors/{competitor_id}/profiles`
- `GET /competitors/{competitor_id}/observations`

## Setup

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8105
```

Copy `.env.example` to `.env` before starting.
Create the PostgreSQL database first, for example `competitor_agent`.

## Full setup guide

See [COMPETITOR_AGENT_SETUP.md](/c:/Users/Admin/Desktop/Campains/COMPETITOR_AGENT_SETUP.md) for platform limits, search provider setup, X token setup, and example usage.
See [POSTGRES_SETUP.md](/c:/Users/Admin/Desktop/Campains/POSTGRES_SETUP.md) for database creation.
