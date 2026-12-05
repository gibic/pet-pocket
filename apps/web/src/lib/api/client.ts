import { hc } from 'hono/client'
import type { AppType } from '../../../../api/src/app'

// Same-origin base: Vite proxies /pets to the API in dev.
export const api = hc<AppType>('/')
