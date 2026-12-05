import { invalidPetNameError, petRanAwayError } from './errors'

export type Pet = {
  readonly id: string
  readonly name: string
  readonly hunger: number
  readonly happiness: number
  /** Time up to which hourly changes are applied; the partial hour after it carries over. */
  readonly lastTickAt: Date
}

const HOUR_MS = 60 * 60 * 1000
const MIN_STAT = 0
const MAX_STAT = 100
const MAX_NAME_LENGTH = 20

const HUNGER_PER_HOUR = 5
const HAPPINESS_PER_HOUR = -3
const FEED_HUNGER = -30
const PLAY_HAPPINESS = 20
const PLAY_HUNGER = 10

const clampStat = (value: number): number => Math.min(MAX_STAT, Math.max(MIN_STAT, value))

export function createPet(id: string, name: string, now: Date): Pet {
  const trimmed = name.trim()
  // Spread counts code points, so an emoji is one character.
  const length = [...trimmed].length
  if (length < 1 || length > MAX_NAME_LENGTH) throw invalidPetNameError()
  return { id, name: trimmed, hunger: MIN_STAT, happiness: MAX_STAT, lastTickAt: now }
}

export function hasRunAway(pet: Pet): boolean {
  return pet.hunger >= MAX_STAT
}

export function advanceTime(pet: Pet, now: Date): Pet {
  const fullHours = Math.floor((now.getTime() - pet.lastTickAt.getTime()) / HOUR_MS)
  if (fullHours <= 0) return pet
  return {
    ...pet,
    hunger: clampStat(pet.hunger + fullHours * HUNGER_PER_HOUR),
    happiness: clampStat(pet.happiness + fullHours * HAPPINESS_PER_HOUR),
    lastTickAt: new Date(pet.lastTickAt.getTime() + fullHours * HOUR_MS),
  }
}

function presentPet(pet: Pet, now: Date): Pet {
  const current = advanceTime(pet, now)
  if (hasRunAway(current)) throw petRanAwayError(current.id)
  return current
}

export function feed(pet: Pet, now: Date): Pet {
  const current = presentPet(pet, now)
  return { ...current, hunger: clampStat(current.hunger + FEED_HUNGER) }
}

export function play(pet: Pet, now: Date): Pet {
  const current = presentPet(pet, now)
  return {
    ...current,
    happiness: clampStat(current.happiness + PLAY_HAPPINESS),
    hunger: clampStat(current.hunger + PLAY_HUNGER),
  }
}
