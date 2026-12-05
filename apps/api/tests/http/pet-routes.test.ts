import { beforeEach, describe, expect, test } from 'bun:test'
import type { PetRepository } from '../../src/application/ports'
import { createApp } from '../../src/app'
import { createInMemoryPetRepository } from '../../src/infrastructure/in-memory-pet-repository'
import { createFakeClock, createSequentialIdGenerator, type FakeClock } from '../fakes'

const T0 = new Date('2026-01-01T00:00:00Z')

let clock: FakeClock
let app: ReturnType<typeof createApp>

beforeEach(() => {
  clock = createFakeClock(T0)
  app = createApp({ pets: createInMemoryPetRepository(), clock, ids: createSequentialIdGenerator() })
})

const postJson = (path: string, body: unknown) =>
  app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

const adopt = () => postJson('/pets', { name: 'Rex' })

describe('POST /pets', () => {
  test('creates a pet', async () => {
    const res = await adopt()
    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({ id: 'pet-1', name: 'Rex', hunger: 0, happiness: 100, ranAway: false })
  })

  test('rejects an invalid name with 400', async () => {
    const res = await postJson('/pets', { name: 'a'.repeat(21) })
    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ error: 'InvalidPetNameError' })
  })

  test('rejects a body without a string name with 400', async () => {
    const res = await postJson('/pets', { name: 42 })
    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ error: 'ValidationError' })
  })

  test('rejects a body that is not JSON with 400', async () => {
    const res = await app.request('/pets', { method: 'POST', body: 'not json' })
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'ValidationError', message: '✖ Request body must be valid JSON' })
  })

  test('rejects malformed JSON sent as application/json with 400', async () => {
    const res = await app.request('/pets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name":',
    })
    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ error: 'ValidationError' })
  })

  test('rejects a JSON body that is not an object with 400', async () => {
    const res = await postJson('/pets', 'Rex')
    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ message: expect.stringContaining('expected object, received string') })
  })
})

describe('GET /pets/:id', () => {
  test('returns the pet with elapsed time applied', async () => {
    await adopt()
    clock.advanceHours(2)
    const res = await app.request('/pets/pet-1')
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ hunger: 10, happiness: 94, ranAway: false })
  })

  test('returns a pet that ran away', async () => {
    await adopt()
    clock.advanceHours(20)
    const res = await app.request('/pets/pet-1')
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ hunger: 100, ranAway: true })
  })

  test('returns 404 for an unknown pet', async () => {
    const res = await app.request('/pets/missing')
    expect(res.status).toBe(404)
    expect(await res.json()).toMatchObject({ error: 'PetNotFoundError' })
  })
})

describe('POST /pets/:id/feed', () => {
  test('feeds the pet', async () => {
    await adopt()
    clock.advanceHours(10)
    const res = await app.request('/pets/pet-1/feed', { method: 'POST' })
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ hunger: 20 })
  })

  test('returns 409 for a pet that ran away', async () => {
    await adopt()
    clock.advanceHours(20)
    const res = await app.request('/pets/pet-1/feed', { method: 'POST' })
    expect(res.status).toBe(409)
    expect(await res.json()).toMatchObject({ error: 'PetRanAwayError' })
  })

  test('returns 404 for an unknown pet', async () => {
    const res = await app.request('/pets/missing/feed', { method: 'POST' })
    expect(res.status).toBe(404)
  })
})

describe('POST /pets/:id/play', () => {
  test('plays with the pet', async () => {
    await adopt()
    const res = await app.request('/pets/pet-1/play', { method: 'POST' })
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ hunger: 10, happiness: 100 })
  })

  test('returns 409 for a pet that ran away', async () => {
    await adopt()
    clock.advanceHours(20)
    const res = await app.request('/pets/pet-1/play', { method: 'POST' })
    expect(res.status).toBe(409)
  })

  test('returns 404 for an unknown pet', async () => {
    const res = await app.request('/pets/missing/play', { method: 'POST' })
    expect(res.status).toBe(404)
  })
})

test('hides unexpected errors behind a generic 500', async () => {
  const broken: PetRepository = {
    findById: async () => {
      throw new Error('database password is hunter2')
    },
    save: async () => {},
  }
  const brokenApp = createApp({ pets: broken, clock, ids: createSequentialIdGenerator() })
  const originalError = console.error
  console.error = () => {}
  try {
    const res = await brokenApp.request('/pets/pet-1')
    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ error: 'InternalError', message: 'Internal server error' })
  } finally {
    console.error = originalError
  }
})
