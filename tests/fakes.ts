import type { Clock, IdGenerator } from '../src/application/ports'

const HOUR_MS = 60 * 60 * 1000

export type FakeClock = Clock & { advanceHours(hours: number): void }

export function createFakeClock(start: Date): FakeClock {
  let current = start
  return {
    now: () => current,
    advanceHours: (hours) => {
      current = new Date(current.getTime() + hours * HOUR_MS)
    },
  }
}

/** Returns pet-1, pet-2, ... */
export function createSequentialIdGenerator(): IdGenerator {
  let count = 0
  return {
    next: () => {
      count += 1
      return `pet-${count}`
    },
  }
}
