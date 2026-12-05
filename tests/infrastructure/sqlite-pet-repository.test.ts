import { Database } from 'bun:sqlite'
import { expect, test } from 'bun:test'
import type { Pet } from '../../src/domain/pet'
import { createSqlitePetRepository } from '../../src/infrastructure/sqlite-pet-repository'

const pet: Pet = {
  id: 'pet-1',
  name: 'Mochi',
  hunger: 15,
  happiness: 91,
  lastTickAt: new Date('2026-01-01T03:00:00.123Z'),
}

const createRepository = () => createSqlitePetRepository(new Database(':memory:'))

test('returns a saved pet unchanged', async () => {
  const pets = createRepository()
  await pets.save(pet)
  expect(await pets.findById(pet.id)).toEqual(pet)
})

test('saving an existing pet overwrites it', async () => {
  const pets = createRepository()
  await pets.save(pet)
  const updated = { ...pet, hunger: 40, lastTickAt: new Date('2026-01-01T05:00:00.123Z') }
  await pets.save(updated)
  expect(await pets.findById(pet.id)).toEqual(updated)
})

test('returns undefined for an unknown id', async () => {
  expect(await createRepository().findById('missing')).toBeUndefined()
})
