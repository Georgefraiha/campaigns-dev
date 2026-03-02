# Meta Token And Usage Guide

This guide explains how to get the Meta credentials for the two backends in this workspace:

- [Facebook](/c:/Users/Admin/Desktop/Campains/Facebook)
- [Instagram](/c:/Users/Admin/Desktop/Campains/Instagram)

The backends were built for current Meta APIs:

- Facebook posts and impressions are read through Graph API
- Instagram media and impressions are read through Graph API
- Facebook and Instagram messages are tracked through Meta webhooks

## 1. Create Your Meta App

1. Go to `https://developers.facebook.com/`
2. Open `My Apps`
3. Click `Create App`
4. Choose a business-type app that supports Facebook Pages and Instagram integrations
5. Add the products you need:
   - `Facebook Login`
   - `Webhooks`
   - `Messenger`
   - `Instagram Graph API` or Instagram API access used by your app flow

After the app is created, save these values:

- `App ID`
- `App Secret`

You will use the `App Secret` as:

- `META_APP_SECRET`

## 2. What Tokens You Need

The code expects these main credentials.

### Facebook backend

In [Facebook/.env.example](/c:/Users/Admin/Desktop/Campains/Facebook/.env.example):

- `FACEBOOK_PAGE_ID`
- `FACEBOOK_PAGE_ACCESS_TOKEN`
- `META_APP_SECRET`
- `META_WEBHOOK_VERIFY_TOKEN`

### Instagram backend

In [Instagram/.env.example](/c:/Users/Admin/Desktop/Campains/Instagram/.env.example):

- `INSTAGRAM_BUSINESS_ACCOUNT_ID`
- `INSTAGRAM_ACCESS_TOKEN`
- `META_APP_SECRET`
- `META_WEBHOOK_VERIFY_TOKEN`

## 3. How To Get Facebook Page ID And Page Access Token

## A. Requirements

Your Facebook user should have admin or enough task access on the Facebook Page.

Your app will usually need permissions like:

- `pages_read_engagement`
- `pages_read_user_content`
- `pages_manage_metadata`

If you want production use for pages you do not own, your app usually also needs App Review and the right access level in Meta.

## B. Get a user access token first

The easiest path during development:

1. Open Graph API Explorer in Meta for Developers
2. Choose your app
3. Generate a User Access Token
4. Grant the Facebook Page related permissions

## C. Get your Page ID

Options:

1. In Graph API Explorer call `/me/accounts`
2. Find your Page in the response
3. Copy its `id`

Use that as:

- `FACEBOOK_PAGE_ID`

## D. Get the Page Access Token

From the same `/me/accounts` response, Meta usually returns a Page access token for each page you manage.

Use the token for the correct page as:

- `FACEBOOK_PAGE_ACCESS_TOKEN`

For more stable production setups, many teams switch to a long-lived or system-user-based flow, but the backend here works with a valid Page access token in `.env`.

## 4. How To Get Instagram Business Account ID And Access Token

## A. Requirements

The backend is designed for an Instagram Professional account:

- Business account or Creator account

Not a personal account.

Typical permissions for production:

- `instagram_basic`
- `instagram_manage_insights`
- `instagram_manage_messages`
- `pages_manage_metadata`
- `pages_show_list`
- `business_management`

## B. Two common ways to connect Instagram

### Option 1. Facebook Login based flow

This is the classic Meta business flow.

1. Log in with a Facebook user that manages the connected Facebook Page
2. Make sure the Instagram Professional account is connected to that Facebook Page
3. Generate an access token for the app with the needed Instagram permissions

### Option 2. Instagram Login based flow

Meta also supports newer Instagram login flows for professional accounts. If you use that flow, make sure your app and token still have the scopes needed for insights and messaging.

## C. Find the Instagram business account ID

Common path:

1. Query `/me/accounts`
2. Find the Facebook Page linked to your Instagram account
3. Query that Page with `instagram_business_account`
4. Copy the Instagram account ID

Use that value as:

- `INSTAGRAM_BUSINESS_ACCOUNT_ID`

## D. Get the Instagram access token

Use the token from your Meta login flow that has the required Instagram permissions and works for Graph API calls on the professional account.

Use it as:

- `INSTAGRAM_ACCESS_TOKEN`

## 5. Webhook Verify Token

This one is not provided by Meta. You create it yourself.

Example:

- `META_WEBHOOK_VERIFY_TOKEN=my_custom_random_string_123`

Use the same string:

- in your `.env`
- in the Meta Webhooks dashboard when subscribing the callback URL

## 6. Where To Put The Tokens

Create these files from the examples:

- [Facebook/.env.example](/c:/Users/Admin/Desktop/Campains/Facebook/.env.example) -> `Facebook/.env`
- [Instagram/.env.example](/c:/Users/Admin/Desktop/Campains/Instagram/.env.example) -> `Instagram/.env`

## Facebook example

```env
APP_NAME=facebook-tracker
ENVIRONMENT=development
DEBUG=true
META_GRAPH_API_VERSION=v25.0
META_GRAPH_BASE_URL=https://graph.facebook.com
FACEBOOK_PAGE_ID=123456789012345
FACEBOOK_PAGE_ACCESS_TOKEN=EAAB...
META_APP_SECRET=abcd1234
META_WEBHOOK_VERIFY_TOKEN=my_fb_verify_token
VERIFY_WEBHOOK_SIGNATURE=true
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/facebook_tracker
REQUEST_TIMEOUT_SECONDS=30
PAGE_INSIGHT_METRICS=page_impressions,page_impressions_unique,page_post_engagements
```

## Instagram example

```env
APP_NAME=instagram-tracker
ENVIRONMENT=development
DEBUG=true
META_GRAPH_API_VERSION=v25.0
META_GRAPH_BASE_URL=https://graph.facebook.com
INSTAGRAM_BUSINESS_ACCOUNT_ID=17841400000000000
INSTAGRAM_ACCESS_TOKEN=EAAB...
META_APP_SECRET=abcd1234
META_WEBHOOK_VERIFY_TOKEN=my_ig_verify_token
VERIFY_WEBHOOK_SIGNATURE=true
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/instagram_tracker
REQUEST_TIMEOUT_SECONDS=30
INSTAGRAM_ACCOUNT_METRICS=impressions,reach,profile_views
INSTAGRAM_MEDIA_METRICS=engagement,impressions,reach,saved
```

## 7. How To Run Both Backends

Open two terminals.

## Facebook terminal

```powershell
cd c:\Users\Admin\Desktop\Campains\Facebook
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8101
```

## Instagram terminal

```powershell
cd c:\Users\Admin\Desktop\Campains\Instagram
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8102
```

## 8. How To Use The Facebook Backend

Base URL:

- `http://localhost:8101`

Useful endpoints:

- `GET /health`
- `POST /sync/posts`
- `POST /sync/insights`
- `GET /posts`
- `GET /insights`
- `GET /messages`

Example:

```powershell
Invoke-RestMethod -Method Post http://localhost:8101/sync/posts
Invoke-RestMethod -Method Post http://localhost:8101/sync/insights
Invoke-RestMethod http://localhost:8101/posts
```

## 9. How To Use The Instagram Backend

Base URL:

- `http://localhost:8102`

Useful endpoints:

- `GET /health`
- `POST /sync/media`
- `POST /sync/account-insights`
- `POST /sync/media-insights`
- `GET /media`
- `GET /insights`
- `GET /messages`

Example:

```powershell
Invoke-RestMethod -Method Post http://localhost:8102/sync/media
Invoke-RestMethod -Method Post http://localhost:8102/sync/account-insights
Invoke-RestMethod -Method Post http://localhost:8102/sync/media-insights
Invoke-RestMethod http://localhost:8102/media
```

## 10. Webhook Setup For Messages

Messages and chat tracking should be done through webhooks, not only pull-based sync.

Each backend exposes:

- `GET /webhooks/meta` for verification
- `POST /webhooks/meta` for receiving events

### Facebook webhook callback

- `https://your-domain/facebook/webhooks/meta`

or if exposed directly:

- `https://your-domain/webhooks/meta`

for the Facebook service.

### Instagram webhook callback

- `https://your-domain/instagram/webhooks/meta`

or the direct service URL for the Instagram service.

### Important

- Meta requires a public HTTPS callback URL
- Localhost is not enough unless you expose it using a tunnel such as ngrok or a deployed server
- The callback URL in Meta must exactly match the running service route

## 11. Recommended Testing Order

1. Start Facebook backend
2. Call `/sync/posts`
3. Call `/sync/insights`
4. Start Instagram backend
5. Call `/sync/media`
6. Call `/sync/account-insights`
7. Call `/sync/media-insights`
8. Configure webhooks
9. Send test messages to verify they appear in `/messages`

## 12. Common Problems

### Invalid OAuth access token

Usually means:

- wrong token
- expired token
- token generated for the wrong app

### Missing permissions

Usually means:

- the token does not include the needed scope
- the app is still in development mode and the account is not added as a tester, developer, or admin
- App Review has not been approved for production use

### Instagram account not found

Usually means:

- the account is not Professional
- it is not correctly linked in the Meta setup used by your chosen login flow
- the wrong Instagram account ID was copied

### Webhooks not arriving

Usually means:

- callback URL is not public HTTPS
- verify token does not match
- app is not subscribed to the right object and fields
- page/account subscription is incomplete
