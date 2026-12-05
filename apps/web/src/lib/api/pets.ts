import type { InferResponseType } from 'hono/client'
import { api } from './client'

export type Pet = InferResponseType<typeof api.pets[':id']['$get'], 200>

export type PetApi = {
  create(name: string): Promise<Pet>
  get(id: string): Promise<Pet>
  feed(id: string): Promise<Pet>
  play(id: string): Promise<Pet>
}

async function petOrThrow(res: { ok: boolean; status: number; json(): Promise<unknown> }): Promise<Pet> {
  const body = await res.json().catch(() => null)
  if (res.ok) return body as Pet
  // Error bodies come from the API's error handler, so AppType does not describe them.
  const message = (body as { message?: unknown } | null)?.message
  throw new Error(typeof message === 'string' ? message : `Request failed with status ${res.status}`)
}

export function createPetApi(client = api): PetApi {
  return {
    create: async (name) => petOrThrow(await client.pets.$post({ json: { name } })),
    get: async (id) => petOrThrow(await client.pets[':id'].$get({ param: { id } })),
    feed: async (id) => petOrThrow(await client.pets[':id'].feed.$post({ param: { id } })),
    play: async (id) => petOrThrow(await client.pets[':id'].play.$post({ param: { id } })),
  }
}
