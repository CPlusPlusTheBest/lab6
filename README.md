# URL Shortener — Lab 6

URL shortener on Express.js 5 with PostgreSQL (pg-promise), running in Docker.
API is described in `openapi.yaml` (design-first).

## Requirements

- Docker Desktop
- Git

## Run from scratch

    git clone <repo-url>
    cd lab6
    cp .env.sample .env
    docker compose up --build -d

After copying, set your own `POSTGRES_PASSWORD` in `.env`.

| URL | Description |
|---|---|
| http://localhost:3000/health | server and database status |
| http://localhost:3000/docs | Swagger UI |
| http://localhost:3000/api/links | links API |
| http://localhost:3000/{code} | redirect by short code |

## Stop

    docker compose down             # data in volume pgdata is kept
    docker compose down --volumes   # also deletes the data

## Lint the API spec

    npx @redocly/cli lint openapi.yaml
