import type { Pet } from '../domain/pet'

export interface PetRepository {
  findById(id: string): Promise<Pet | undefined>
  save(pet: Pet): Promise<void>
}

export interface Clock {
  now(): Date
}

export interface IdGenerator {
  next(): string
}
