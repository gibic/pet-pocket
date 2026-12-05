import type { Database } from 'bun:sqlite'
import type { PetRepository } from '../application/ports'
import type { Pet } from '../domain/pet'

type PetRow = {
  id: string
  name: string
  hunger: number
  happiness: number
  last_tick_at: number
}

export function createSqlitePetRepository(db: Database): PetRepository {
  // shortcut: IF NOT EXISTS never alters an existing table, add migrations when the schema changes
  db.run(`CREATE TABLE IF NOT EXISTS pets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    hunger INTEGER NOT NULL,
    happiness INTEGER NOT NULL,
    last_tick_at INTEGER NOT NULL
  )`)

  const findQuery = db.query<PetRow, [string]>('SELECT * FROM pets WHERE id = ?1')
  const saveQuery = db.query<null, [string, string, number, number, number]>(
    `INSERT INTO pets (id, name, hunger, happiness, last_tick_at) VALUES (?1, ?2, ?3, ?4, ?5)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       hunger = excluded.hunger,
       happiness = excluded.happiness,
       last_tick_at = excluded.last_tick_at`,
  )

  return {
    findById: async (id) => {
      const row = findQuery.get(id)
      return row ? toPet(row) : undefined
    },
    save: async (pet) => {
      // Epoch milliseconds keep the carried-over partial hour exact.
      saveQuery.run(pet.id, pet.name, pet.hunger, pet.happiness, pet.lastTickAt.getTime())
    },
  }
}

function toPet(row: PetRow): Pet {
  return {
    id: row.id,
    name: row.name,
    hunger: row.hunger,
    happiness: row.happiness,
    lastTickAt: new Date(row.last_tick_at),
  }
}
