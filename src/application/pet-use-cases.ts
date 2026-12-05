import * as domain from '../domain/pet'
import type { Pet } from '../domain/pet'
import { petNotFoundError } from './errors'
import type { Clock, IdGenerator, PetRepository } from './ports'

export type PetDeps = {
  pets: PetRepository
  clock: Clock
  ids: IdGenerator
}

async function loadPet(pets: PetRepository, id: string): Promise<Pet> {
  const pet = await pets.findById(id)
  if (!pet) throw petNotFoundError(id)
  return pet
}

export async function createPet(deps: PetDeps, name: string): Promise<Pet> {
  const pet = domain.createPet(deps.ids.next(), name, deps.clock.now())
  await deps.pets.save(pet)
  return pet
}

/** Read-only: shows current stats without saving, since lastTickAt keeps the partial hour either way. */
export async function getPet(deps: PetDeps, id: string): Promise<Pet> {
  const pet = await loadPet(deps.pets, id)
  return domain.advanceTime(pet, deps.clock.now())
}

export async function feedPet(deps: PetDeps, id: string): Promise<Pet> {
  const pet = domain.feed(await loadPet(deps.pets, id), deps.clock.now())
  await deps.pets.save(pet)
  return pet
}

export async function playWithPet(deps: PetDeps, id: string): Promise<Pet> {
  const pet = domain.play(await loadPet(deps.pets, id), deps.clock.now())
  await deps.pets.save(pet)
  return pet
}
