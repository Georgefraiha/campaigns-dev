# Competitor Agent Setup Guide

This guide explains how to use the competitor agent in [CompetitorAgent](/c:/Users/Admin/Desktop/Campains/CompetitorAgent).

## 1. What this agent does

The agent helps a user search for competitors in:

- a geographic area
- a work category or industry

It then tries to discover public competitor presence on:

- Instagram
- Facebook
- X
- TikTok

It stores:

- discovered profiles
- public post observations
- campaign observations

## 2. Why the design is different by platform

Platform access is not symmetrical.

### X

Official recent post search is available through the X API if you have a bearer token and the right access level.

### Facebook and Instagram

For competitors, official access is much more restricted. A professional implementation should not promise unsupported public post harvesting. This agent therefore uses:

- search-based discovery for public profile URLs and indexed public posts
- Meta Ad Library search URLs for campaign review

### TikTok

Official competitor research access is limited. This agent uses search-based public-result discovery by default.

## 3. Environment file

Copy [CompetitorAgent/.env.example](/c:/Users/Admin/Desktop/Campains/CompetitorAgent/.env.example) to `CompetitorAgent/.env`.

Example:

```env
APP_NAME=competitor-agent
ENVIRONMENT=development
DEBUG=true
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/competitor_agent
REQUEST_TIMEOUT_SECONDS=30
SEARCH_PROVIDER=duckduckgo
SERPAPI_API_KEY=
X_BEARER_TOKEN=
META_AD_LIBRARY_COUNTRY=ALL
```

## 4. Search provider choices

### Option 1. DuckDuckGo fallback

Set:

```env
SEARCH_PROVIDER=duckduckgo
```

This works without a paid key, but it is less structured and less stable than a dedicated search API.

### Option 2. SerpApi

Set:

```env
SEARCH_PROVIDER=serpapi
SERPAPI_API_KEY=your_key
```

This is the better production option because result parsing is more structured.

## 5. Optional X API support

If you want official X recent-post collection:

```env
X_BEARER_TOKEN=your_x_bearer_token
```

Without it, X discovery still works through search results, but official recent tweet retrieval is disabled.

## 6. Run the backend

```powershell
cd c:\Users\Admin\Desktop\Campains\CompetitorAgent
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8105
```

## 7. Discover competitors by area and category

Example:

```powershell
Invoke-RestMethod -Method Post http://localhost:8105/discover -ContentType "application/json" -Body '{
  "area":"Dubai",
  "category":"real estate",
  "keywords":["luxury","agency"],
  "platforms":["instagram","facebook","x","tiktok"],
  "max_results_per_platform":6
}'
```

This creates competitor records and platform profile records from public search results.

## 8. Scan one competitor for posts and campaigns

Example:

```powershell
Invoke-RestMethod -Method Post http://localhost:8105/competitors/1/scan -ContentType "application/json" -Body '{
  "include_campaigns":true,
  "max_results_per_platform":8
}'
```

This collects:

- public post observations from search results
- Meta Ad Library campaign search links for Facebook and Instagram competitors
- official recent X posts if `X_BEARER_TOKEN` is configured and a handle was discovered

## 9. Read the stored data

### List competitors

```powershell
Invoke-RestMethod http://localhost:8105/competitors
```

### List profiles for one competitor

```powershell
Invoke-RestMethod http://localhost:8105/competitors/1/profiles
```

### List observations for one competitor

```powershell
Invoke-RestMethod http://localhost:8105/competitors/1/observations
```

### Only campaign observations

```powershell
Invoke-RestMethod "http://localhost:8105/competitors/1/observations?observation_type=campaign"
```

## 10. What “campaigns” means here

Campaign tracking is platform-dependent.

Current implementation:

- Facebook and Instagram campaigns are represented with official Meta Ad Library search URLs
- Other campaign signals come from public search results and indexed public content

If you later obtain approved access to additional ad or research APIs, this agent can be extended with first-party connectors.

## 11. Good next extension

The natural next step is to add:

- scheduled rescans
- AI summaries per competitor
- clustering of repeated campaigns and themes
- frontend integration on the existing Competitors page
