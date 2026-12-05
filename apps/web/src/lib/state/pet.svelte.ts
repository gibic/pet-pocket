import type { Pet, PetApi } from '../api/pets'

export function createPetState(petApi: PetApi) {
  let pet = $state<Pet | null>(null)
  let loading = $state(false)
  let error = $state<string | null>(null)
  let latestRequest = 0

  async function run(request: () => Promise<Pet>) {
    const id = ++latestRequest
    loading = true
    error = null
    try {
      const result = await request()
      if (id === latestRequest) pet = result
    } catch (e) {
      if (id === latestRequest) error = e instanceof Error ? e.message : String(e)
    } finally {
      if (id === latestRequest) loading = false
    }
  }

  return {
    get pet() { return pet },
    get loading() { return loading },
    get error() { return error },
    create: (name: string) => run(() => petApi.create(name)),
    load: (id: string) => run(() => petApi.get(id)),
    feed: async () => { if (pet) await run(() => petApi.feed(pet!.id)) },
    play: async () => { if (pet) await run(() => petApi.play(pet!.id)) },
  }
}
