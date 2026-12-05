import { Hono } from 'hono'
import type { PetDeps } from './application/pet-use-cases'
import { handleError } from './http/error-handler'
import { createPetRoutes } from './http/pet-routes'

export function createApp(deps: PetDeps) {
  const app = new Hono()
  app.onError(handleError)
  app.route('/pets', createPetRoutes(deps))
  return app
}
