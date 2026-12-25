// Builds the website into dist/. Every page is plain HTML, so it shows up before the scripts load.
// It uses what the owner has saved on the Front desk page, or the start content if that cannot be read.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { build, context } from 'esbuild'
import { fill } from './src/content.js'
import { CONTENT } from './src/js/address.js'
import * as pages from './src/pages.mjs'

const OUT = 'dist'

async function saved() {
  try {
    const answer = await fetch(CONTENT, { signal: AbortSignal.timeout(8000) })
    return answer.ok ? await answer.json() : null
  } catch { return null }
}

async function make() {
  const site = await saved()
  await rm(OUT, { recursive: true, force: true })
  await mkdir(OUT, { recursive: true })
  await cp('public', OUT, { recursive: true })
  for (const [path, html] of Object.entries(pages.all(fill(site)))) {
    const file = `${OUT}/${path}`
    await mkdir(file.split('/').slice(0, -1).join('/'), { recursive: true })
    await writeFile(file, html)
  }
  options.define['process.env.BUILT_WITH'] = JSON.stringify(JSON.stringify(site))
  await writeFile(`${OUT}/style.css`, await readFile('src/style.css'))
}

const options = {
  entryPoints: ['src/js/site.js', 'src/js/account.js', 'src/js/desk.js'],
  outdir: `${OUT}/js`, bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022',
  define: { 'process.env.EMULATOR': JSON.stringify(process.env.EMULATOR ?? '') },
}

await make()
if (process.argv.includes('--serve')) {
  const { port } = await (await context(options)).serve({ servedir: OUT, port: 5173 })
  console.log(`http://localhost:${port}`)
} else {
  await build(options)
  console.log('Built into dist/')
}
