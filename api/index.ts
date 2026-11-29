// The Vercel Function. /api/:path* is rewritten here by vercel.json, and the
// same Hono app that runs as a Cloudflare Worker handles the request, so there
// is one copy of the checkout logic. Vercel runs this on Node, where the
// variables from Project → Settings → Environment Variables (such as
// PAYSTACK_SECRET_KEY) arrive through process.env.
//
// The app is imported lazily so a failure while loading it (a missing module,
// say) is reported as JSON instead of crashing the invocation.
type HonoApp = { fetch: (request: Request, env: unknown) => Promise<Response> | Response }

let loading: Promise<HonoApp> | null = null

function loadApp(): Promise<HonoApp> {
  loading ??= import('../src/worker/index').then((module) => module.default as HonoApp)
  return loading
}

export default {
  async fetch(request: Request): Promise<Response> {
    try {
      const app = await loadApp()
      return await app.fetch(request, process.env)
    } catch (error) {
      const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
      console.error('[kito] function failed:', error)
      return Response.json({ error: 'The checkout server failed.', detail: message }, { status: 500 })
    }
  },
}
