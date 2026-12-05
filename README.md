# Pocket Pet

A virtual pet REST API, built with Bun, Hono, TypeScript and Zod to practice clean architecture.

## Requirements

- Bun 1.2.23

Type packages are pinned to match this Bun version: `@types/bun` 1.2.23, `@types/node` 24.5.2 and TypeScript 5.9. Newer versions fail to typecheck against `bun-types` 1.2.23.

## Setup

```sh
bun install
```

## Commands

This is a Bun workspace monorepo. The API lives in `apps/api`. Run these from the repo root:

```sh
bun run dev         # start the server with hot reload on http://localhost:3000
bun run test        # run the tests in every workspace
bun run typecheck   # typecheck every workspace
```

Inside `apps/api`, `bun test` and `bunx tsc --noEmit` also work.

## Game rules

- A pet has a name (1-20 characters, trimmed), hunger and happiness (both 0-100).
- A new pet starts with hunger 0 and happiness 100.
- Every full hour: hunger +5, happiness -3. Partial hours carry over.
- Feed: hunger -30. Play: happiness +20, hunger +10.
- At hunger 100 the pet has run away and can no longer be fed or played with.

## Status

- [x] Domain rules (`apps/api/src/domain`)
- [x] Use cases and ports (`apps/api/src/application`)
- [x] In-memory infrastructure (`apps/api/src/infrastructure`)
- [x] HTTP API (`apps/api/src/http`)
- [x] Composition root (`apps/api/src/app.ts`) and server entry (`apps/api/src/index.ts`)

## API

Start the server with `bun run dev`. It listens on port 3000; set `PORT` to change it. Pets live in memory, so a restart clears them.

Every pet response has this shape:

```json
{ "id": "fb1b6ca3-4ed6-4db3-a16e-d6c861fe50ec", "name": "Rex", "hunger": 0, "happiness": 100, "ranAway": false }
```

Errors look like `{ "error": "<name>", "message": "<text>" }`.

### Create a pet: `POST /pets`

```sh
curl -X POST http://localhost:3000/pets \
  -H 'Content-Type: application/json' \
  -d '{"name":"Rex"}'
```

Returns `201` with the new pet. Copy its `id` for the next calls:

```sh
PET=fb1b6ca3-4ed6-4db3-a16e-d6c861fe50ec
```

### Get a pet: `GET /pets/:id`

```sh
curl http://localhost:3000/pets/$PET
```

Returns `200` with stats updated for the time passed. A pet that ran away still returns `200`, with `"ranAway": true`.

### Feed a pet: `POST /pets/:id/feed`

```sh
curl -X POST http://localhost:3000/pets/$PET/feed
```

Returns `200` with hunger lowered by 30 (not below 0).

### Play with a pet: `POST /pets/:id/play`

```sh
curl -X POST http://localhost:3000/pets/$PET/play
```

Returns `200` with happiness raised by 20 (not above 100) and hunger raised by 10.

### Errors

| Status | `error` | When |
| --- | --- | --- |
| 400 | `ValidationError` | Body is not JSON, or `name` is not a string |
| 400 | `InvalidPetNameError` | Name is empty or longer than 20 characters after trimming |
| 404 | `PetNotFoundError` | No pet with that id |
| 409 | `PetRanAwayError` | Feed or play on a pet that ran away |
| 500 | `InternalError` | Unexpected error; details are logged, not returned |

```sh
curl -i -X POST http://localhost:3000/pets \
  -H 'Content-Type: application/json' \
  -d '{"name":""}'
# HTTP/1.1 400 Bad Request
# {"error":"InvalidPetNameError","message":"Pet name must be 1-20 characters"}

curl -i http://localhost:3000/pets/nope
# HTTP/1.1 404 Not Found
# {"error":"PetNotFoundError","message":"Pet nope not found"}
```
