import { describe, expect, test } from 'bun:test'
import { hc } from 'hono/client'
import type { AppType } from '../../../../api/src/app'
import { createPetApi } from '../../../src/lib/api/pets'

const rex = { id: 'pet-1', name: 'Rex', hunger: 0, happiness: 100, ranAway: false }

function clientAnswering(status: number, body: unknown) {
  const requests: Request[] = []
  const client = hc<AppType>('http://test', {
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
      requests.push(new Request(input, init))
      return Response.json(body, { status })
    },
  })
  return { petApi: createPetApi(client), requests }
}

describe('pet API', () => {
  test('create posts the name and returns the pet', async () => {
    const { petApi, requests } = clientAnswering(201, rex)
    expect(await petApi.create('Rex')).toEqual(rex)
    expect(requests[0]?.method).toBe('POST')
    expect(new URL(requests[0]!.url).pathname).toBe('/pets')
    expect(await requests[0]?.json()).toEqual({ name: 'Rex' })
  })

  test.each<[action: 'get' | 'feed' | 'play', method: string, path: string]>([
    ['get', 'GET', '/pets/pet-1'],
    ['feed', 'POST', '/pets/pet-1/feed'],
    ['play', 'POST', '/pets/pet-1/play'],
  ])('%s calls %s %s', async (action, method, path) => {
    const { petApi, requests } = clientAnswering(200, rex)
    expect(await petApi[action]('pet-1')).toEqual(rex)
    expect(requests[0]?.method).toBe(method)
    expect(new URL(requests[0]!.url).pathname).toBe(path)
  })

  test('an error response throws with the API message', async () => {
    const { petApi } = clientAnswering(409, { error: 'PetRanAwayError', message: 'Pet pet-1 ran away' })
    expect(petApi.feed('pet-1')).rejects.toThrow('Pet pet-1 ran away')
  })

  test('an error response without a message still throws', async () => {
    const { petApi } = clientAnswering(502, 'Bad Gateway')
    expect(petApi.get('pet-1')).rejects.toThrow('Request failed with status 502')
  })
})
