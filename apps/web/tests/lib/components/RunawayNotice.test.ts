import { afterEach, expect, test } from 'bun:test'
import RunawayNotice from '../../../src/lib/components/RunawayNotice.svelte'
import { cleanup, render } from './render'

afterEach(cleanup)

test('RunawayNotice says the pet ran away and cannot be cared for', () => {
  const view = render(RunawayNotice, { name: 'Rex' })
  expect(view.getByRole('heading', { name: 'Rex ran away' })).toBeTruthy()
  expect(view.getByText(/can’t be fed or played with/)).toBeTruthy()
})
