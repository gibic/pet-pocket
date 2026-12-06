import { afterEach, describe, expect, mock, test } from 'bun:test'
import { fireEvent, waitFor } from '@testing-library/dom'
import PetActions from '../../../src/lib/components/PetActions.svelte'
import { deferred } from './fixtures'
import { cleanup, render } from './render'

afterEach(cleanup)

describe('PetActions', () => {
  test.each(['Feed', 'Play'] as const)('%s runs its action', (label) => {
    const onfeed = mock(async () => {})
    const onplay = mock(async () => {})
    const view = render(PetActions, { onfeed, onplay })

    fireEvent.click(view.getByRole('button', { name: label }))

    expect(onfeed).toHaveBeenCalledTimes(label === 'Feed' ? 1 : 0)
    expect(onplay).toHaveBeenCalledTimes(label === 'Play' ? 1 : 0)
  })

  test('a button is busy until its action finishes', async () => {
    const pending = deferred()
    const view = render(PetActions, { onfeed: () => pending.promise, onplay: async () => {} })
    const feed = view.getByRole('button', { name: 'Feed' })

    fireEvent.click(feed)
    await waitFor(() => expect(feed.getAttribute('aria-busy')).toBe('true'))
    pending.resolve()
    await waitFor(() => expect(feed.getAttribute('aria-busy')).toBeNull())
  })
})
