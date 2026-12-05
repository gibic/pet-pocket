import { describe, expect, test } from 'bun:test'
import { advanceTime, createPet, feed, hasRunAway, play, type Pet } from '../../src/domain/pet'

const T0 = new Date('2026-01-01T00:00:00Z')
const HOUR_MS = 60 * 60 * 1000

const hoursAfter = (hours: number, from: Date = T0): Date =>
  new Date(from.getTime() + hours * HOUR_MS)

const newPet = (overrides: Partial<Pet> = {}): Pet => ({
  ...createPet('pet-1', 'Rex', T0),
  ...overrides,
})

describe('createPet', () => {
  test('starts with hunger 0 and happiness 100', () => {
    expect(createPet('pet-1', 'Rex', T0)).toEqual({
      id: 'pet-1',
      name: 'Rex',
      hunger: 0,
      happiness: 100,
      lastTickAt: T0,
    })
  })

  test('trims the name', () => {
    expect(createPet('pet-1', '  Rex  ', T0).name).toBe('Rex')
  })

  test('accepts a 20 character name', () => {
    expect(createPet('pet-1', 'a'.repeat(20), T0).name).toHaveLength(20)
  })

  test('counts an emoji as one character', () => {
    expect(createPet('pet-1', '🐶'.repeat(20), T0).name).toBe('🐶'.repeat(20))
  })

  test.each(['', '   ', 'a'.repeat(21), '🐶'.repeat(21)])('rejects name %p', (name) => {
    expect(() => createPet('pet-1', name, T0)).toThrow(expect.objectContaining({ name: 'InvalidPetNameError' }))
  })
})

describe('advanceTime', () => {
  test('changes nothing before a full hour', () => {
    const pet = newPet()
    expect(advanceTime(pet, hoursAfter(0.99))).toEqual(pet)
  })

  test('applies +5 hunger and -3 happiness per full hour', () => {
    const pet = advanceTime(newPet(), hoursAfter(2))
    expect(pet.hunger).toBe(10)
    expect(pet.happiness).toBe(94)
    expect(pet.lastTickAt).toEqual(hoursAfter(2))
  })

  test('carries the partial hour forward', () => {
    const afterOneAndHalf = advanceTime(newPet(), hoursAfter(1.5))
    expect(afterOneAndHalf.hunger).toBe(5)
    expect(afterOneAndHalf.lastTickAt).toEqual(hoursAfter(1))

    const afterTwo = advanceTime(afterOneAndHalf, hoursAfter(2))
    expect(afterTwo.hunger).toBe(10)
    expect(afterTwo.lastTickAt).toEqual(hoursAfter(2))
  })

  test('clamps hunger at 100 and happiness at 0', () => {
    const pet = advanceTime(newPet(), hoursAfter(40))
    expect(pet.hunger).toBe(100)
    expect(pet.happiness).toBe(0)
  })

  test('ignores a clock that moved backwards', () => {
    const pet = newPet()
    expect(advanceTime(pet, hoursAfter(-3))).toEqual(pet)
  })
})

describe('hasRunAway', () => {
  test('is true only at hunger 100', () => {
    expect(hasRunAway(newPet({ hunger: 99 }))).toBe(false)
    expect(hasRunAway(newPet({ hunger: 100 }))).toBe(true)
  })
})

describe('feed', () => {
  test('lowers hunger by 30', () => {
    expect(feed(newPet({ hunger: 50 }), T0).hunger).toBe(20)
  })

  test('does not lower hunger below 0', () => {
    expect(feed(newPet({ hunger: 10 }), T0).hunger).toBe(0)
  })

  test('applies elapsed time first', () => {
    const pet = feed(newPet(), hoursAfter(10.5))
    expect(pet.hunger).toBe(20)
    expect(pet.happiness).toBe(70)
    expect(pet.lastTickAt).toEqual(hoursAfter(10))
  })

  test('rejects a pet that ran away', () => {
    expect(() => feed(newPet({ hunger: 100 }), T0)).toThrow(expect.objectContaining({ name: 'PetRanAwayError' }))
  })

  test('rejects a pet that ran away while time passed', () => {
    expect(() => feed(newPet(), hoursAfter(20))).toThrow(expect.objectContaining({ name: 'PetRanAwayError' }))
  })
})

describe('play', () => {
  test('raises happiness by 20 and hunger by 10', () => {
    const pet = play(newPet({ happiness: 50 }), T0)
    expect(pet.happiness).toBe(70)
    expect(pet.hunger).toBe(10)
  })

  test('does not raise happiness above 100', () => {
    expect(play(newPet({ happiness: 90 }), T0).happiness).toBe(100)
  })

  test('applies elapsed time first', () => {
    const pet = play(newPet(), hoursAfter(2))
    expect(pet.hunger).toBe(20)
    expect(pet.happiness).toBe(100)
  })

  test('can make the pet run away', () => {
    const pet = play(newPet({ hunger: 95 }), T0)
    expect(pet.hunger).toBe(100)
    expect(hasRunAway(pet)).toBe(true)
  })

  test('rejects a pet that ran away', () => {
    expect(() => play(newPet({ hunger: 100 }), T0)).toThrow(expect.objectContaining({ name: 'PetRanAwayError' }))
  })
})
