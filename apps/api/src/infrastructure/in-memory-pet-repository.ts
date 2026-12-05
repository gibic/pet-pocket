import type { PetRepository } from '../application/ports'
import type { Pet } from '../domain/pet'

export function createInMemoryPetRepository(): PetRepository {
  const pets = new Map<string, Pet>()
  return {
    findById: async (id) => pets.get(id),
    save: async (pet) => {
      pets.set(pet.id, pet)
    },
  }
}
