import { Hono } from 'hono'
import { validator } from 'hono/validator'
import { z } from 'zod'
import { createPet, feedPet, getPet, playWithPet, type PetDeps } from '../application/pet-use-cases'
import { hasRunAway, type Pet } from '../domain/pet'

const createPetBody = z.object(
  { name: z.string() },
  { error: (iss) => (iss.input === undefined ? 'Request body must be valid JSON' : undefined) },
)

const toPetResponse = (pet: Pet) => ({
  id: pet.id,
  name: pet.name,
  hunger: pet.hunger,
  happiness: pet.happiness,
  ranAway: hasRunAway(pet),
})

export function createPetRoutes(deps: PetDeps) {
  return new Hono()
    // Reads the body itself so a non-JSON Content-Type still gets parsed, as before.
    .post('/', validator('json', async (_value, c) => createPetBody.parse(await c.req.json().catch(() => undefined))), async (c) => {
      const { name } = c.req.valid('json')
      return c.json(toPetResponse(await createPet(deps, name)), 201)
    })
    .get('/:id', async (c) => c.json(toPetResponse(await getPet(deps, c.req.param('id')))))
    .post('/:id/feed', async (c) => c.json(toPetResponse(await feedPet(deps, c.req.param('id')))))
    .post('/:id/play', async (c) => c.json(toPetResponse(await playWithPet(deps, c.req.param('id')))))
}
