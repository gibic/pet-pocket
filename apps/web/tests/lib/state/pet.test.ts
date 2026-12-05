import { describe, expect, test } from 'bun:test'
import type { Pet, PetApi } from '../../../src/lib/api/pets'
import { createPetState } from '../../../src/lib/state/pet.svelte'

const rex: Pet = { id: 'pet-1', name: 'Rex', hunger: 0, happiness: 100, ranAway: false }

type Call = { method: keyof PetApi; arg: string; resolve(pet: Pet): void; reject(error: Error): void }

/** Every call stays pending until the test resolves or rejects it. */
function createFakePetApi() {
  const calls: Call[] = []
  const record = (method: keyof PetApi) => (arg: string) =>
    new Promise<Pet>((resolve, reject) => calls.push({ method, arg, resolve, reject }))
  const api: PetApi = { create: record('create'), get: record('get'), feed: record('feed'), play: record('play') }
  return { api, calls }
}

async function settle(call: Call | undefined, outcome: Pet | Error, pending: Promise<void>) {
  if (!call) throw new Error('expected an API call')
  if (outcome instanceof Error) call.reject(outcome)
  else call.resolve(outcome)
  await pending
}

async function stateWithRex() {
  const { api, calls } = createFakePetApi()
  const state = createPetState(api)
  const pending = state.load(rex.id)
  await settle(calls[0], rex, pending)
  calls.length = 0
  return { state, calls }
}

describe('pet state', () => {
  test('starts empty', () => {
    const state = createPetState(createFakePetApi().api)
    expect(state.pet).toBeNull()
    expect(state.loading).toBe(false)
    expect(state.error).toBeNull()
  })

  test('create calls the API with the name and stores the pet', async () => {
    const { api, calls } = createFakePetApi()
    const state = createPetState(api)

    const pending = state.create('Rex')
    expect(state.loading).toBe(true)
    expect(calls[0]).toMatchObject({ method: 'create', arg: 'Rex' })

    await settle(calls[0], rex, pending)
    expect(state.pet).toEqual(rex)
    expect(state.loading).toBe(false)
  })

  test('load gets the pet by id', async () => {
    const { api, calls } = createFakePetApi()
    const state = createPetState(api)

    const pending = state.load('pet-1')
    expect(calls[0]).toMatchObject({ method: 'get', arg: 'pet-1' })

    await settle(calls[0], rex, pending)
    expect(state.pet).toEqual(rex)
  })

  test.each(['feed', 'play'] as const)('%s sends the current pet id and stores the result', async (action) => {
    const { state, calls } = await stateWithRex()
    const updated = { ...rex, hunger: 10 }

    const pending = state[action]()
    expect(calls[0]).toMatchObject({ method: action, arg: 'pet-1' })

    await settle(calls[0], updated, pending)
    expect(state.pet).toEqual(updated)
  })

  test.each(['feed', 'play'] as const)('%s without a pet does nothing', async (action) => {
    const { api, calls } = createFakePetApi()
    const state = createPetState(api)
    await state[action]()
    expect(calls).toHaveLength(0)
  })

  test('a failed request sets the error, keeps the pet and stops loading', async () => {
    const { state, calls } = await stateWithRex()

    const pending = state.feed()
    await settle(calls[0], new Error('Pet pet-1 ran away'), pending)

    expect(state.error).toBe('Pet pet-1 ran away')
    expect(state.pet).toEqual(rex)
    expect(state.loading).toBe(false)
  })

  test('a new request clears the previous error', async () => {
    const { api, calls } = createFakePetApi()
    const state = createPetState(api)
    const failed = state.load('x')
    await settle(calls[0], new Error('Pet x not found'), failed)

    const pending = state.create('Rex')
    expect(state.error).toBeNull()
    await settle(calls[1], rex, pending)
  })

  test('a stale response does not overwrite a newer one', async () => {
    const { api, calls } = createFakePetApi()
    const state = createPetState(api)
    const tom = { ...rex, id: 'pet-2', name: 'Tom' }

    const first = state.load('pet-1')
    const second = state.load('pet-2')
    await settle(calls[1], tom, second)
    expect(state.loading).toBe(false)

    await settle(calls[0], rex, first)
    expect(state.pet).toEqual(tom)
  })
})
