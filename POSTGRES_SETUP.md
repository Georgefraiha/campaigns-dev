# PostgreSQL Setup

All backends in this workspace are now configured to use PostgreSQL.

## Default databases

Create these databases:

- `facebook_tracker`
- `instagram_tracker`
- `youtube_tracker`
- `whatsapp_agent`
- `competitor_agent`

## Example local setup

If PostgreSQL is installed locally and the `postgres` user exists:

```powershell
psql -U postgres -c "CREATE DATABASE facebook_tracker;"
psql -U postgres -c "CREATE DATABASE instagram_tracker;"
psql -U postgres -c "CREATE DATABASE youtube_tracker;"
psql -U postgres -c "CREATE DATABASE whatsapp_agent;"
psql -U postgres -c "CREATE DATABASE competitor_agent;"
```

## Default connection pattern

Each service now defaults to:

```text
postgresql+psycopg://postgres:postgres@localhost:5432/<database_name>
```

Change the username, password, host, or database name in each `.env` file if needed.

## Python driver

Each backend now includes:

```text
psycopg[binary]
```

so SQLAlchemy can connect to PostgreSQL using the `postgresql+psycopg` driver.
