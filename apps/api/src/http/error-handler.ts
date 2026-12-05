import type { ErrorHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { z } from 'zod'
import type { PetNotFoundError } from '../application/errors'
import type { InvalidPetNameError, PetRanAwayError } from '../domain/errors'

type KnownErrorName = (InvalidPetNameError | PetRanAwayError | PetNotFoundError)['name']

// Map (not a plain object) so a name like "toString" can't hit a prototype key.
const STATUS_BY_ERROR_NAME = new Map<string, ContentfulStatusCode>(
  Object.entries({
    InvalidPetNameError: 400,
    PetNotFoundError: 404,
    PetRanAwayError: 409,
  } satisfies Record<KnownErrorName, ContentfulStatusCode>),
)

export const handleError: ErrorHandler = (err, c) => {
  if (err instanceof z.ZodError) {
    return c.json({ error: 'ValidationError', message: z.prettifyError(err) }, 400)
  }
  // Hono's json validator throws this for a malformed body.
  if (err instanceof HTTPException && err.status === 400) {
    return c.json({ error: 'ValidationError', message: err.message }, 400)
  }
  const status = STATUS_BY_ERROR_NAME.get(err.name)
  if (status) return c.json({ error: err.name, message: err.message }, status)
  console.error(err)
  return c.json({ error: 'InternalError', message: 'Internal server error' }, 500)
}
