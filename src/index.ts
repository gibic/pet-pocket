import { createApp } from './app'
import { createCryptoIdGenerator } from './infrastructure/crypto-id-generator'
import { createInMemoryPetRepository } from './infrastructure/in-memory-pet-repository'
import { createSystemClock } from './infrastructure/system-clock'

export default createApp({
  pets: createInMemoryPetRepository(),
  clock: createSystemClock(),
  ids: createCryptoIdGenerator(),
})
