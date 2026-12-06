import { afterEach, describe, expect, test } from 'bun:test'
import type { Pet } from '../../../src/lib/api/pets'
import PetAvatar from '../../../src/lib/components/PetAvatar.svelte'
import { rex } from './fixtures'
import { cleanup, render } from './render'

afterEach(cleanup)

describe('PetAvatar', () => {
  test.each<[stats: Partial<Pet>, label: string]>([
    [{ hunger: 10, happiness: 90 }, 'Rex looks happy'],
    [{ hunger: 40, happiness: 50 }, 'Rex looks okay'],
    [{ hunger: 20, happiness: 30 }, 'Rex looks sad'],
    [{ hunger: 75, happiness: 90 }, 'Rex looks hungry'],
    [{ hunger: 100, happiness: 0, ranAway: true }, 'Rex’s empty bed'],
  ])('%o is drawn as “%s”', (stats, label) => {
    const view = render(PetAvatar, { pet: { ...rex, ...stats } })
    expect(view.getByRole('img', { name: label })).toBeTruthy()
  })
})
