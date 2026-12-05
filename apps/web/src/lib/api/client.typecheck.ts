// Compile-time checks only: fails `bun run typecheck` if the client loses AppType's types.
import { api } from './client'

type PetResponse = { id: string; name: string; hunger: number; happiness: number; ranAway: boolean }

export async function petResponseIsTyped() {
  const res = await api.pets[':id'].$get({ param: { id: 'abc' } })
  const pet: PetResponse = await res.json()
  // @ts-expect-error hunger is a number, not a string
  const hunger: string = pet.hunger
  return hunger
}

export function unknownRouteIsRejected() {
  // @ts-expect-error no such route
  return api.pets.foo
}

export function createBodyIsTyped() {
  api.pets.$post({ json: { name: 'Rex' } })
  // @ts-expect-error name must be a string
  api.pets.$post({ json: { name: 42 } })
  // @ts-expect-error name is required
  return api.pets.$post({ json: {} })
}
