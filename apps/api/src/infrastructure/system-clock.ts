import type { Clock } from '../application/ports'

export function createSystemClock(): Clock {
  return { now: () => new Date() }
}
