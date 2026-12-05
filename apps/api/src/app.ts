import { Hono } from 'hono'
import type { PetDeps } from './application/pet-use-cases'
import { handleError } from './http/error-handler'
import { createPetRoutes } from './http/pet-routes'

export function createApp(deps: PetDeps) {
  return new Hono().onError(handleError).route('/pets', createPetRoutes(deps))
}

export type AppType = ReturnType<typeof createApp>
