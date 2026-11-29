// Entry for the Vercel Function. scripts/build-api.mjs bundles this file (and
// everything it imports, including Hono) into the single file api/index.mjs,
// because Vercel ships only the files a function imports from inside api/ — it
// does not copy src/ or node_modules into the function.
import app from '../src/worker/index.ts'

export default {
  fetch(request) {
    return app.fetch(request, process.env)
  },
}
