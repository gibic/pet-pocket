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

```sh
bun run dev         # start the server with hot reload on http://localhost:3000
bun test            # run the tests
bunx tsc --noEmit   # typecheck
```

## Game rules

- A pet has a name (1-20 characters, trimmed), hunger and happiness (both 0-100).
- A new pet starts with hunger 0 and happiness 100.
- Every full hour: hunger +5, happiness -3. Partial hours carry over.
- Feed: hunger -30. Play: happiness +20, hunger +10.
- At hunger 100 the pet has run away and can no longer be fed or played with.

## Status

- [x] Domain rules (`src/domain`)
- [x] Use cases and ports (`src/application`)
- [x] In-memory infrastructure (`src/infrastructure`)
- [x] HTTP API (`src/http`)

Endpoints:

- `POST /pets`
- `GET /pets/:id`
- `POST /pets/:id/feed`
- `POST /pets/:id/play`
