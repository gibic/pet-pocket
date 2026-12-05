import { plugin } from 'bun'
import { compileModule } from 'svelte/compiler'

// Lets `bun test` import *.svelte.ts rune modules: strip TypeScript, then let Svelte compile the runes.
const transpiler = new Bun.Transpiler({ loader: 'ts' })

plugin({
  name: 'svelte-runes',
  setup(build) {
    build.onLoad({ filter: /\.svelte\.ts$/ }, async ({ path }) => {
      const js = transpiler.transformSync(await Bun.file(path).text())
      return { contents: compileModule(js, { filename: path, generate: 'client' }).js.code, loader: 'js' }
    })
  },
})
