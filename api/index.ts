import app from '../src/worker/index'
import type { Env } from '../src/worker/index'

// The Vercel Function. /api/:path* is rewritten here by vercel.json, and the
// same Hono app that runs as a Cloudflare Worker handles the request, so there
// is one copy of the checkout logic. Vercel runs this on Node, where the
// variables from Project → Settings → Environment Variables (such as
// PAYSTACK_SECRET_KEY) arrive through process.env.
export default {
  fetch: (request: Request) => app.fetch(request, process.env as unknown as Env),
}
