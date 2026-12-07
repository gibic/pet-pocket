# Pocket Pet

A virtual pet REST API, built to learn Hono and clean architecture.

## Environment

- macOS Monterey, Bun 1.2.23 (do not upgrade Bun or use newer-only APIs)
- Hono, TypeScript strict, Zod, `bun test`
- If a dependency fails on this setup, tell me before changing versions

## Architecture

Bun workspace monorepo. Apps live in apps/\*; the API is apps/api.

apps/api/src/
domain/ pure entities and rules; no imports from other layers
application/ use cases and ports (PetRepository, Clock, IdGenerator)
infrastructure/ port implementations (in-memory for tests, SQLite via bun:sqlite)
http/ routes, validation, error mapping
app.ts composition root: createApp(deps)
index.ts server entry; uses the SQLite repository (DB_PATH, default pets.db)
apps/api/tests/ mirrors apps/api/src/

Dependencies point inward: http/infrastructure -> application -> domain.

## Rules

- No business logic in route handlers
- Domain functions are pure; pass in the current time, never call Date.now()
- Typed domain errors, mapped to HTTP status in one place
- Small functions, clear names, no `any`
- No abstraction until it is needed
- SQLite schema has no migrations yet: `CREATE TABLE IF NOT EXISTS` never alters an existing table, so add a migration before changing the pets schema

## Testing

- Write the test first
- Domain and use cases: unit tests with a fake clock and fixed IDs
- HTTP: test with `app.request()`, no real server
- Before finishing a step: `bun run test` and `bun run typecheck` (from the repo root) must pass

## Git workflow

- Trunk-based development: `main` is the trunk and is always releasable
- Short-lived branches off `main` (hours to a day or two), merged back to `main` and then deleted
- Small, focused commits; rebase on `main` before merging to keep history linear
- `bun run test` and `bun run typecheck` must pass before merging to `main`
- Hide unfinished features behind a flag instead of keeping long-lived branches

## Game rules

- Pet: name (1-20 chars), hunger and happiness (0-100)
- New pet: hunger 0, happiness 100
- Each full hour: hunger +5, happiness -3
- Feed: hunger -30. Play: happiness +20, hunger +10
- Hunger 100 means the pet ran away; it cannot be fed or played with
- Partial hours must carry over between actions

## API

- POST /pets
- GET /pets/:id
- POST /pets/:id/feed
- POST /pets/:id/play

## Layout

- apps/api: Hono API (the earlier src/ and tests/ paths are inside here)
- apps/web: Svelte 5, Vite, TypeScript

## Frontend

- src/lib/api, src/lib/state (runes), src/lib/components
- Components don't call the API directly
- Game rules stay in the API
- UI SDK is beta: pin exact versions, don't invent APIs
