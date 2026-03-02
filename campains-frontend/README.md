# Campains Frontend

React + Vite frontend with CRM-personalized video generation (Remotion) and TTS API integration.

## Requirements

- Node.js 20+
- npm 10+
- Docker Desktop (for containerized run)

## Run Locally

Install dependencies:

```bash
npm install
```

Run frontend + TTS API together:

```bash
npm run dev:full
```

Open:

- Frontend: `http://localhost:5173`
- TTS API health: `http://localhost:8787/api/tts/health`

### Run services separately (optional)

Frontend only:

```bash
npm run dev
```

TTS API only:

```bash
npm run tts:api
```

## Run with Docker Compose (Build + Nginx)

Build and start all services:

```bash
docker compose up --build
```

Open:

- App (Nginx): `http://localhost:8080`

Stop:

```bash
docker compose down
```

## Production Build (Local)

```bash
npm run build
npm run preview
```
