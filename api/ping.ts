// Deployment diagnostic: reports what the function's filesystem contains so a
// module that failed to ship can be identified. Temporary.
import { existsSync, readdirSync } from 'node:fs'

const check = (path: string) => ({ path, exists: existsSync(path) })
const list = (path: string) => {
  try {
    return readdirSync(path, { recursive: true }).slice(0, 60)
  } catch (error) {
    return String(error)
  }
}

export function GET(): Response {
  return Response.json({
    node: process.version,
    cwd: process.cwd(),
    checks: [
      check('/var/task/api/index.js'),
      check('/var/task/src/worker/index.js'),
      check('/var/task/src/worker/index.ts'),
      check('/var/task/src/data/products.js'),
      check('/var/task/node_modules/hono/package.json'),
    ],
    taskRoot: list('/var/task'),
  })
}
