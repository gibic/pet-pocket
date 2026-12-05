# Pocket Pet web

Svelte 5 + Vite + TypeScript frontend for the Pocket Pet API (`apps/api`). There is no UI yet, only the API client.

## Run

Start the API and the web dev server in two terminals, from the repo root:

```sh
bun run dev                        # API on http://localhost:3000
bun run --filter web dev           # web on http://localhost:5173
```

In dev, Vite forwards every request under `/pets` to `http://localhost:3000` (see `vite.config.ts`), so the browser only talks to the Vite origin and no CORS setup is needed. If the API runs on another port, change the proxy target.

## API client

`src/lib/api/client.ts` exports `api`, a typed client made with Hono's `hc` and the API's `AppType`:

```ts
import { api } from './lib/api/client'

const res = await api.pets.$post({ json: { name: 'Rex' } })
const pet = await res.json() // { id, name, hunger, happiness, ranAway }

await api.pets[':id'].$get({ param: { id: pet.id } })
await api.pets[':id'].feed.$post({ param: { id: pet.id } })
await api.pets[':id'].play.$post({ param: { id: pet.id } })
```

- `AppType` is a type-only import from `apps/api/src/app.ts`, so no API code ends up in the web bundle.
- Request bodies, route params and success responses are typed. Error responses (400, 404, 409) are not; check `res.ok` or `res.status` first.
- `src/lib/api/client.typecheck.ts` holds compile-time checks that fail the typecheck if the client stops matching the API. It never runs.

## Checks

From the repo root:

```sh
bun run typecheck   # svelte-check + tsc for web, tsc for api
bun run test
```

## Conventions

- `src/lib/api`: API access. `src/lib/state`: state with runes. `src/lib/components`: UI.
- Components don't call the API directly; they go through state.
- Game rules stay in the API. The web app shows what the API returns.
- The UI SDK (`@ui-sdk/*`) is in beta: keep exact versions, and update `core` and `svelte` together.
