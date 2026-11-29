// Bundles the storefront API into api/index.mjs, a single self-contained ES
// module. Vercel runs this after the static build (see "buildCommand" in
// vercel.json) and deploys api/index.mjs as the function that every /api/*
// request is rewritten to.
import { build } from 'esbuild'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

await mkdir(join(root, 'api'), { recursive: true })

await build({
  entryPoints: [join(root, 'scripts/vercel-entry.mjs')],
  outfile: join(root, 'api/index.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  legalComments: 'none',
  logLevel: 'info',
})
