import { GlobalRegistrator } from '@happy-dom/global-registrator'

GlobalRegistrator.register({ url: 'http://localhost/' })

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}
// ui-sdk development warnings fail the test.
globalThis.__UI_SDK_STRICT__ = true
