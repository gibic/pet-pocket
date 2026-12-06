import { within } from '@testing-library/dom'
import { flushSync, mount, unmount, type Component } from 'svelte'

const mounted: Record<string, unknown>[] = []

/** Mounts a component into the page and returns queries scoped to it. Pair with `afterEach(cleanup)`. */
export function render<Props extends Record<string, unknown>>(component: Component<Props>, props: Props) {
  const target = document.body.appendChild(document.createElement('div'))
  mounted.push(mount(component, { target, props }))
  flushSync()
  return within(target)
}

export function cleanup() {
  for (const instance of mounted.splice(0)) unmount(instance)
  document.body.innerHTML = ''
}
