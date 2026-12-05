export type PetNotFoundError = Error & { readonly name: 'PetNotFoundError' }

export const petNotFoundError = (petId: string): PetNotFoundError =>
  Object.assign(new Error(`Pet ${petId} not found`), { name: 'PetNotFoundError' as const })
