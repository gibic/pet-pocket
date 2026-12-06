import { plugin } from 'bun'
import { compile, compileModule } from 'svelte/compiler'

// Lets `bun test` import Svelte: *.svelte.ts/js rune modules (strip TypeScript first) and *.svelte components.
const transpiler = new Bun.Transpiler({ loader: 'ts' })

plugin({
  name: 'svelte',
  setup(build) {
    build.onLoad({ filter: /\.svelte\.[jt]s$/ }, async ({ path }) => {
      const source = await Bun.file(path).text()
      // Plain .svelte.js (ui-sdk) skips Bun's transpiler: it breaks their runes and the DOM stops updating.
      const js = path.endsWith('.ts') ? transpiler.transformSync(source) : source
      return { contents: compileModule(js, { filename: path, generate: 'client' }).js.code, loader: 'js' }
    })
    build.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
      const source = await Bun.file(path).text()
      return { contents: compile(source, { filename: path, generate: 'client' }).js.code, loader: 'js' }
    })
  },
})
