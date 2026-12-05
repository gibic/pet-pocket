import type { IdGenerator } from '../application/ports'

export function createCryptoIdGenerator(): IdGenerator {
  return { next: () => crypto.randomUUID() }
}
