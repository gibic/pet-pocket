export type InvalidPetNameError = Error & { readonly name: 'InvalidPetNameError' }
export type PetRanAwayError = Error & { readonly name: 'PetRanAwayError' }

// Still a real Error, so throw keeps the stack trace; `name` is the discriminant for HTTP mapping.
export const invalidPetNameError = (): InvalidPetNameError =>
  Object.assign(new Error('Pet name must be 1-20 characters'), { name: 'InvalidPetNameError' as const })

export const petRanAwayError = (petId: string): PetRanAwayError =>
  Object.assign(new Error(`Pet ${petId} ran away`), { name: 'PetRanAwayError' as const })
