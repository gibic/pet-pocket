import { beforeEach, describe, expect, test } from 'bun:test'
import { createPet, feedPet, getPet, playWithPet, type PetDeps } from '../../src/application/pet-use-cases'
import type { PetRepository } from '../../src/application/ports'
import { createInMemoryPetRepository } from '../../src/infrastructure/in-memory-pet-repository'
import { createFakeClock, createSequentialIdGenerator, type FakeClock } from '../fakes'

const T0 = new Date('2026-01-01T00:00:00Z')

let clock: FakeClock
let pets: PetRepository
let deps: PetDeps

beforeEach(() => {
  clock = createFakeClock(T0)
  pets = createInMemoryPetRepository()
  deps = { pets, clock, ids: createSequentialIdGenerator() }
})

describe('createPet', () => {
  test('creates and saves a new pet', async () => {
    const pet = await createPet(deps, 'Rex')
    expect(pet).toEqual({ id: 'pet-1', name: 'Rex', hunger: 0, happiness: 100, lastTickAt: T0 })
    expect(await pets.findById('pet-1')).toEqual(pet)
  })

  test('rejects an invalid name and saves nothing', async () => {
    await expect(createPet(deps, '')).rejects.toThrow(expect.objectContaining({ name: 'InvalidPetNameError' }))
    expect(await pets.findById('pet-1')).toBeUndefined()
  })
})

describe('getPet', () => {
  test('returns the pet with elapsed time applied', async () => {
    await createPet(deps, 'Rex')
    clock.advanceHours(2)
    const pet = await getPet(deps, 'pet-1')
    expect(pet.hunger).toBe(10)
    expect(pet.happiness).toBe(94)
  })

  test('does not save the pet', async () => {
    const created = await createPet(deps, 'Rex')
    clock.advanceHours(2)
    await getPet(deps, 'pet-1')
    expect(await pets.findById('pet-1')).toEqual(created)
  })

  test('returns a pet that ran away', async () => {
    await createPet(deps, 'Rex')
    clock.advanceHours(20)
    expect((await getPet(deps, 'pet-1')).hunger).toBe(100)
  })

  test('rejects an unknown id', async () => {
    await expect(getPet(deps, 'missing')).rejects.toThrow(expect.objectContaining({ name: 'PetNotFoundError' }))
  })
})

describe('feedPet', () => {
  test('feeds and saves the pet', async () => {
    await createPet(deps, 'Rex')
    clock.advanceHours(10)
    const pet = await feedPet(deps, 'pet-1')
    expect(pet.hunger).toBe(20)
    expect(await pets.findById('pet-1')).toEqual(pet)
  })

  test('carries the partial hour over to the next action', async () => {
    await createPet(deps, 'Rex')
    clock.advanceHours(10.5)
    await feedPet(deps, 'pet-1')
    clock.advanceHours(0.5)
    expect((await getPet(deps, 'pet-1')).hunger).toBe(25)
  })

  test('rejects a pet that ran away and saves nothing', async () => {
    const created = await createPet(deps, 'Rex')
    clock.advanceHours(20)
    await expect(feedPet(deps, 'pet-1')).rejects.toThrow(expect.objectContaining({ name: 'PetRanAwayError' }))
    expect(await pets.findById('pet-1')).toEqual(created)
  })

  test('rejects an unknown id', async () => {
    await expect(feedPet(deps, 'missing')).rejects.toThrow(expect.objectContaining({ name: 'PetNotFoundError' }))
  })
})

describe('playWithPet', () => {
  test('plays with and saves the pet', async () => {
    await createPet(deps, 'Rex')
    clock.advanceHours(10)
    const pet = await playWithPet(deps, 'pet-1')
    expect(pet.happiness).toBe(90)
    expect(pet.hunger).toBe(60)
    expect(await pets.findById('pet-1')).toEqual(pet)
  })

  test('rejects a pet that ran away and saves nothing', async () => {
    const created = await createPet(deps, 'Rex')
    clock.advanceHours(20)
    await expect(playWithPet(deps, 'pet-1')).rejects.toThrow(expect.objectContaining({ name: 'PetRanAwayError' }))
    expect(await pets.findById('pet-1')).toEqual(created)
  })

  test('rejects an unknown id', async () => {
    await expect(playWithPet(deps, 'missing')).rejects.toThrow(expect.objectContaining({ name: 'PetNotFoundError' }))
  })
})
