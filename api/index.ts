import app from '../src/worker/index'
import type { Env } from '../src/worker/index'

// The Vercel Function. /api/:path* is rewritten here by vercel.json, and the
// same Hono app that runs as a Cloudflare Worker handles the request, so there
// is one copy of the checkout logic. Vercel runs this on Node, where the
// variables from Project → Settings → Environment Variables (such as
// PAYSTACK_SECRET_KEY) arrive through process.env.
export default {
  async fetch(request: Request): Promise<Response> {
    try {
      return await app.fetch(request, process.env as unknown as Env)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.error('[kito] function failed:', error)
      return Response.json({ error: 'The checkout server failed.', detail: message }, { status: 500 })
    }
  },
}
