import type { Pet } from '../../../src/lib/api/pets'

export const rex: Pet = { id: 'pet-1', name: 'Rex', hunger: 20, happiness: 80, ranAway: false }

/** A promise the test settles by hand, to observe the pending state. */
export function deferred() {
  let resolve!: () => void
  const promise = new Promise<void>((r) => (resolve = r))
  return { promise, resolve }
}
