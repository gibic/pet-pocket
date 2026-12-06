import { afterEach, describe, expect, test } from 'bun:test'
import PetStats from '../../../src/lib/components/PetStats.svelte'
import { cleanup, render } from './render'

afterEach(cleanup)

describe('PetStats', () => {
  test('shows hunger and happiness as named meters', () => {
    const view = render(PetStats, { hunger: 35, happiness: 60 })
    expect(view.getByRole('meter', { name: 'Hunger' }).getAttribute('aria-valuenow')).toBe('35')
    expect(view.getByRole('meter', { name: 'Happiness' }).getAttribute('aria-valuenow')).toBe('60')
  })

  test.each([
    [0, 100, 'good', 'good'],
    [45, 55, 'warn', 'warn'],
    [80, 20, 'bad', 'bad'],
  ])('hunger %i and happiness %i read as %s and %s', (hunger, happiness, hungerTone, happinessTone) => {
    const view = render(PetStats, { hunger, happiness })
    expect(view.getByRole('meter', { name: 'Hunger' }).dataset.tone).toBe(hungerTone)
    expect(view.getByRole('meter', { name: 'Happiness' }).dataset.tone).toBe(happinessTone)
  })
})
