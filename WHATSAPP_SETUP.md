# WhatsApp Token And Agent Usage Guide

This guide explains how to configure the backend in [Whatsapp](/c:/Users/Admin/Desktop/Campains/Whatsapp).

## 1. What this backend uses

The service is built for WhatsApp Business Platform Cloud API.

It supports:

- inbound webhook events
- outbound text messages
- outbound audio messages
- outbound video messages
- media upload and media download
- agent-facing inbox APIs so an AI system can read pending messages and reply

## 2. Meta setup

1. Go to `https://developers.facebook.com/`
2. Create or open a Meta app
3. Add the `WhatsApp` product
4. In the WhatsApp product dashboard, collect:
   - temporary or permanent access token
   - phone number ID
   - business account ID

You also need:

- `App Secret`

That becomes:

- `META_APP_SECRET`

## 3. Required values for `.env`

Copy [Whatsapp/.env.example](/c:/Users/Admin/Desktop/Campains/Whatsapp/.env.example) to `Whatsapp/.env`.

Important values:

- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_BUSINESS_ACCOUNT_ID`
- `WHATSAPP_BUSINESS_PHONE_NUMBER`
- `META_APP_SECRET`
- `META_WEBHOOK_VERIFY_TOKEN`

## 4. Example `.env`

```env
APP_NAME=whatsapp-agent
ENVIRONMENT=development
DEBUG=true
META_GRAPH_API_VERSION=v23.0
META_GRAPH_BASE_URL=https://graph.facebook.com
WHATSAPP_ACCESS_TOKEN=EAAB...
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_BUSINESS_ACCOUNT_ID=987654321098765
WHATSAPP_BUSINESS_PHONE_NUMBER=15551234567
META_APP_SECRET=abcd1234
META_WEBHOOK_VERIFY_TOKEN=my_whatsapp_verify_token
VERIFY_WEBHOOK_SIGNATURE=true
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/whatsapp_agent
REQUEST_TIMEOUT_SECONDS=30
MEDIA_STORAGE_PATH=./media
AUTO_DOWNLOAD_MEDIA=true
```

## 5. Run the backend

```powershell
cd c:\Users\Admin\Desktop\Campains\Whatsapp
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8104
```

## 6. Configure webhooks

The backend uses:

- `GET /webhooks/meta` for verify challenge
- `POST /webhooks/meta` for inbound notifications

In Meta:

1. Open your app
2. Open the WhatsApp product webhooks section
3. Set the callback URL to your public HTTPS endpoint
4. Set the verify token to the same value as `META_WEBHOOK_VERIFY_TOKEN`
5. Subscribe the relevant WhatsApp message fields

Important:

- Meta requires public HTTPS
- localhost alone is not enough unless tunneled or deployed

## 7. Agent workflow

This backend is designed so an AI agent can work safely through your server instead of calling Meta directly.

Typical loop:

1. Agent reads pending inbound items from `GET /agent/inbox`
2. Agent reads conversation context from `GET /agent/conversations/{conversation_key}/messages`
3. Agent sends a reply using one of:
   - `POST /agent/reply/text`
   - `POST /agent/reply/audio`
   - `POST /agent/reply/video`
4. Agent marks the inbound item as processed using `POST /agent/messages/{wa_message_id}/mark-processed`

## 8. Upload media for audio or video replies

If your agent has a local audio or video file, upload it first:

```powershell
curl.exe -X POST http://localhost:8104/media/upload -F "file=@C:\path\to\clip.mp4"
```

The response contains a WhatsApp `media_id`.

Then send it:

### Audio reply

```powershell
Invoke-RestMethod -Method Post http://localhost:8104/agent/reply/audio -ContentType "application/json" -Body '{
  "to":"15550001111",
  "media_id":"MEDIA_ID_HERE"
}'
```

### Video reply

```powershell
Invoke-RestMethod -Method Post http://localhost:8104/agent/reply/video -ContentType "application/json" -Body '{
  "to":"15550001111",
  "media_id":"MEDIA_ID_HERE",
  "caption":"Here is the requested video"
}'
```

You can also send by public `link` instead of `media_id`.

## 9. Text reply example

```powershell
Invoke-RestMethod -Method Post http://localhost:8104/agent/reply/text -ContentType "application/json" -Body '{
  "to":"15550001111",
  "body":"Hello from the AI agent"
}'
```

## 10. Download inbound audio or video

If `AUTO_DOWNLOAD_MEDIA=true`, the backend tries to fetch inbound media automatically.

You can also trigger it manually:

```powershell
Invoke-RestMethod -Method Post http://localhost:8104/media/WHATSAPP_MESSAGE_ID/download
```

The returned `local_path` points to the saved file on disk.

## 11. Important limitations

- This backend is for WhatsApp Business Platform, not personal WhatsApp
- AI automation must still follow WhatsApp and Meta business and policy requirements
- Audio and video sending here uses WhatsApp Cloud API media mechanisms
- Voice call and video call handling are not included, because that is a different capability from message media

## 12. Common problems

### Invalid OAuth access token

Usually means:

- the token expired
- the token belongs to the wrong app or business setup

### Webhook verification failed

Usually means:

- verify token in Meta does not match `.env`
- callback URL is wrong

### Media upload failed

Usually means:

- unsupported MIME type
- file too large
- token or phone number ID is wrong

### Inbound messages not arriving

Usually means:

- webhook callback is not public HTTPS
- fields were not subscribed in Meta
- the WhatsApp business asset is not connected correctly
