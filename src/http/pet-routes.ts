import { Hono } from 'hono'
import { z } from 'zod'
import { createPet, feedPet, getPet, playWithPet, type PetDeps } from '../application/pet-use-cases'
import { hasRunAway, type Pet } from '../domain/pet'

const createPetBody = z.object({ name: z.string() })

const toPetResponse = (pet: Pet) => ({
  id: pet.id,
  name: pet.name,
  hunger: pet.hunger,
  happiness: pet.happiness,
  ranAway: hasRunAway(pet),
})

export function createPetRoutes(deps: PetDeps) {
  return new Hono()
    .post('/', async (c) => {
      // Invalid JSON becomes undefined, so Zod reports it as a 400.
      const { name } = createPetBody.parse(await c.req.json().catch(() => undefined))
      return c.json(toPetResponse(await createPet(deps, name)), 201)
    })
    .get('/:id', async (c) => c.json(toPetResponse(await getPet(deps, c.req.param('id')))))
    .post('/:id/feed', async (c) => c.json(toPetResponse(await feedPet(deps, c.req.param('id')))))
    .post('/:id/play', async (c) => c.json(toPetResponse(await playWithPet(deps, c.req.param('id')))))
}
