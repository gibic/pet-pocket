import { afterEach, describe, expect, mock, test } from 'bun:test'
import { fireEvent, waitFor } from '@testing-library/dom'
import { flushSync } from 'svelte'
import PetAdoptForm from '../../../src/lib/components/PetAdoptForm.svelte'
import { deferred } from './fixtures'
import { cleanup, render } from './render'

afterEach(cleanup)

function setup(onadopt = mock(async (_name: string) => {})) {
  const view = render(PetAdoptForm, { onadopt })
  const input = view.getByRole('textbox', { name: 'Name your pet' }) as HTMLInputElement
  const adopt = view.getByRole('button', { name: 'Adopt' })
  const type = (value: string) => {
    fireEvent.input(input, { target: { value } })
    flushSync()
  }
  return { view, input, adopt, type, onadopt }
}

describe('PetAdoptForm', () => {
  test('adopts a pet with the typed name', async () => {
    const { adopt, type, onadopt } = setup()
    type('Mochi')
    fireEvent.click(adopt)
    await waitFor(() => expect(onadopt).toHaveBeenCalledWith('Mochi'))
  })

  test('limits the name to 20 characters and counts them', () => {
    const { view, input, type } = setup()
    expect(input.maxLength).toBe(20)
    expect(input.required).toBe(true)
    type('Mochi')
    expect(view.getByText('5 / 20')).toBeTruthy()
  })

  test('an empty name asks for one and does not adopt', async () => {
    const { view, adopt, onadopt } = setup()
    fireEvent.click(adopt)
    expect(await view.findByText('Every pet needs a name.')).toBeTruthy()
    expect(onadopt).not.toHaveBeenCalled()
  })

  test('a name of only spaces is rejected', async () => {
    const { view, adopt, type, onadopt } = setup()
    type('   ')
    fireEvent.click(adopt)
    expect(await view.findByText('A name needs more than spaces.')).toBeTruthy()
    expect(onadopt).not.toHaveBeenCalled()
  })

  test('the button is unavailable while adopting', async () => {
    const pending = deferred()
    const { adopt, type } = setup(mock(() => pending.promise))
    expect(adopt.getAttribute('aria-disabled')).toBeNull()

    type('Mochi')
    fireEvent.click(adopt)
    await waitFor(() => expect(adopt.getAttribute('aria-disabled')).toBe('true'))

    pending.resolve()
    await waitFor(() => expect(adopt.getAttribute('aria-disabled')).toBeNull())
  })

  test('takes a custom label', () => {
    const view = render(PetAdoptForm, { onadopt: async () => {}, label: 'Adopt a new pet' })
    expect(view.getByRole('textbox', { name: 'Adopt a new pet' })).toBeTruthy()
  })
})
