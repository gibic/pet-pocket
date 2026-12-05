import { expect, test } from 'bun:test'
import { createCryptoIdGenerator } from '../../src/infrastructure/crypto-id-generator'
import { createSystemClock } from '../../src/infrastructure/system-clock'

test('system clock returns the current time', () => {
  const before = Date.now()
  const now = createSystemClock().now().getTime()
  expect(now).toBeGreaterThanOrEqual(before)
  expect(now).toBeLessThanOrEqual(Date.now())
})

test('crypto id generator returns distinct UUIDs', () => {
  const ids = createCryptoIdGenerator()
  const first = ids.next()
  expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  expect(ids.next()).not.toBe(first)
})
