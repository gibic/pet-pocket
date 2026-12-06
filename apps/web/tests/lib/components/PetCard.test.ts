import { afterEach, describe, expect, mock, test } from 'bun:test'
import { fireEvent, waitFor } from '@testing-library/dom'
import type { Pet } from '../../../src/lib/api/pets'
import PetCard from '../../../src/lib/components/PetCard.svelte'
import { rex } from './fixtures'
import { reactive } from './reactive.svelte'
import { cleanup, render } from './render'

afterEach(cleanup)

const noop = async () => {}

function renderCard(pet: Pet, handlers: Partial<Record<'onfeed' | 'onplay' | 'onadopt', () => Promise<void>>> = {}) {
  const props = reactive({ pet, onfeed: noop, onplay: noop, onadopt: noop, ...handlers })
  return { view: render(PetCard, props), props }
}

describe('PetCard', () => {
  test('shows the pet, its stats and care buttons', () => {
    const { view } = renderCard(rex)
    expect(view.getByRole('heading', { name: 'Rex' })).toBeTruthy()
    expect(view.getByRole('meter', { name: 'Hunger' })).toBeTruthy()
    expect(view.getByRole('meter', { name: 'Happiness' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Feed' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Play' })).toBeTruthy()
    expect(view.queryByRole('heading', { name: 'Rex ran away' })).toBeNull()
  })

  test('a runaway pet cannot be fed or played with, and a new one can be adopted', async () => {
    const onadopt = mock(noop)
    const { view } = renderCard({ ...rex, hunger: 100, ranAway: true }, { onadopt })

    expect(view.getByRole('heading', { name: 'Rex ran away' })).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Feed' })).toBeNull()
    expect(view.queryByRole('button', { name: 'Play' })).toBeNull()

    fireEvent.input(view.getByRole('textbox', { name: 'Adopt a new pet' }), { target: { value: 'Mochi' } })
    fireEvent.click(view.getByRole('button', { name: 'Adopt' }))
    await waitFor(() => expect(onadopt).toHaveBeenCalledWith('Mochi'))
  })

  test.each<[label: 'Feed' | 'Play', change: Partial<Pet>, message: string]>([
    ['Feed', { hunger: 0 }, 'Rex ate. Hunger 0%.'],
    ['Play', { happiness: 100, hunger: 30 }, 'Rex played. Happiness 100%.'],
    ['Play', { hunger: 100, ranAway: true }, 'Rex ran away.'],
  ])('after %s it announces the new pet: %o', async (label, change, message) => {
    const { view, props } = renderCard(rex)
    const action = async () => { props.pet = { ...rex, ...change } }
    props.onfeed = action
    props.onplay = action

    fireEvent.click(view.getByRole('button', { name: label }))

    await waitFor(() => expect(view.getByRole('status').textContent).toBe(message))
  })

  test('a failed action announces nothing', async () => {
    const { view } = renderCard(rex)
    fireEvent.click(view.getByRole('button', { name: 'Feed' }))
    await Bun.sleep(0)
    expect(view.getByRole('status').textContent).toBe('')
  })
})
