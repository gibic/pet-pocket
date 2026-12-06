/** Props a test can change after mounting, like a parent passing new values. */
export function reactive<T extends Record<string, unknown>>(initial: T): T {
  const props = $state(initial)
  return props
}
