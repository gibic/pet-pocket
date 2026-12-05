import { Database } from 'bun:sqlite'
import { createApp } from './app'
import { createCryptoIdGenerator } from './infrastructure/crypto-id-generator'
import { createSqlitePetRepository } from './infrastructure/sqlite-pet-repository'
import { createSystemClock } from './infrastructure/system-clock'

export default createApp({
  pets: createSqlitePetRepository(new Database(process.env.DB_PATH ?? 'pets.db')),
  clock: createSystemClock(),
  ids: createCryptoIdGenerator(),
})
