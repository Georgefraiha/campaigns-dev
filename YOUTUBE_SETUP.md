# YouTube Token And Usage Guide

This guide explains how to get Google and YouTube credentials for the backend in [Youtube](/c:/Users/Admin/Desktop/Campains/Youtube).

## 1. What this backend uses

The service uses:

- YouTube Data API v3 for channel, uploads, videos, and comments
- YouTube Analytics API for channel and video performance reports
- Google OAuth 2.0 for authorization

## 2. Create a Google Cloud project

1. Go to `https://console.cloud.google.com/`
2. Create or choose a project
3. Open `APIs & Services`
4. Enable:
   - `YouTube Data API v3`
   - `YouTube Analytics API`

## 3. Create OAuth credentials

1. Go to `APIs & Services` -> `Credentials`
2. Click `Create Credentials`
3. Choose `OAuth client ID`
4. If asked, configure the OAuth consent screen first
5. Create a `Web application` client
6. Add an authorized redirect URI, for example:

```text
http://localhost:8103/auth/callback
```

Save:

- `Client ID`
- `Client Secret`

Put them in [Youtube/.env.example](/c:/Users/Admin/Desktop/Campains/Youtube/.env.example) copied to `Youtube/.env` as:

- `GOOGLE_OAUTH_CLIENT_ID`
- `GOOGLE_OAUTH_CLIENT_SECRET`
- `GOOGLE_OAUTH_REDIRECT_URI`

## 4. Get your refresh token

The backend includes helper endpoints:

- `GET /auth/url`
- `GET /auth/callback`

### Step by step

1. Start the backend:

```powershell
cd c:\Users\Admin\Desktop\Campains\Youtube
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8103
```

2. Open:

```text
http://localhost:8103/auth/url
```

3. Copy the `authorization_url` and open it in your browser
4. Sign in with the Google account that owns or manages the YouTube channel
5. Approve access
6. Google redirects back to `/auth/callback`
7. The backend returns JSON with tokens

Important:

- Save the returned `refresh_token`
- Put it into `GOOGLE_OAUTH_REFRESH_TOKEN` in `Youtube/.env`

The service can then refresh short-lived access tokens automatically.

## 5. Environment file example

```env
APP_NAME=youtube-tracker
ENVIRONMENT=development
DEBUG=true

YOUTUBE_DATA_API_BASE_URL=https://www.googleapis.com/youtube/v3
YOUTUBE_ANALYTICS_API_BASE_URL=https://youtubeanalytics.googleapis.com/v2

GOOGLE_OAUTH_CLIENT_ID=your_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_client_secret
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:8103/auth/callback
GOOGLE_OAUTH_REFRESH_TOKEN=your_refresh_token
GOOGLE_OAUTH_ACCESS_TOKEN=

YOUTUBE_CHANNEL_ID=

DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/youtube_tracker
REQUEST_TIMEOUT_SECONDS=30
```

## 6. How to use the backend

Base URL:

- `http://localhost:8103`

Recommended first run order:

1. `POST /sync/channel`
2. `POST /sync/videos`
3. `POST /sync/comments`
4. `POST /sync/analytics/channel`
5. `POST /sync/analytics/videos`

### PowerShell examples

```powershell
Invoke-RestMethod -Method Post http://localhost:8103/sync/channel
Invoke-RestMethod -Method Post http://localhost:8103/sync/videos
Invoke-RestMethod -Method Post http://localhost:8103/sync/comments
Invoke-RestMethod -Method Post http://localhost:8103/sync/analytics/channel
Invoke-RestMethod -Method Post http://localhost:8103/sync/analytics/videos
Invoke-RestMethod http://localhost:8103/videos
Invoke-RestMethod http://localhost:8103/comments
Invoke-RestMethod http://localhost:8103/analytics
```

## 7. Important limitations

- This backend tracks channel data, videos, comments, and analytics
- It does not implement a Meta-style chat inbox because YouTube does not provide a normal creator DM API
- Comments are synced by polling recent stored videos
- Live chat for livestreams is a separate API pattern and is not included here

## 8. Common problems

### invalid_client

Usually means:

- wrong client ID or client secret
- wrong redirect URI

### redirect_uri_mismatch

Usually means:

- the URI in `.env` does not exactly match the URI configured in Google Cloud

### insufficientPermissions

Usually means:

- the authorized Google account did not grant the requested YouTube or analytics scopes

### no refresh token returned

Usually means:

- Google reused an old consent session
- you need `access_type=offline` and consent prompt, which this backend requests
- you may need to revoke the old grant and authorize again
