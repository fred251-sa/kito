import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { bySlug } from '../data/products'

// The Worker in front of the storefront. The catalogue is static data shipped
// with the app; this handles the parts a storefront needs a server for: creating
// a Paystack transaction and verifying it afterwards. The secret key never
// leaves the server, and the amount is always calculated here from the catalogue.
export type Env = { ASSETS?: Fetcher; PAYSTACK_SECRET_KEY?: string }

interface OrderLine {
  slug: string
  option?: string
  quantity: number
}

interface PaystackInit {
  status: boolean
  message?: string
  data?: { access_code: string; reference: string; authorization_url: string }
}

interface PaystackVerify {
  status: boolean
  message?: string
  data?: {
    status: string
    reference: string
    amount: number
    currency: string
    channel?: string
    paid_at?: string | null
    customer?: { email?: string }
  }
}

const PAYSTACK_API = 'https://api.paystack.co'
const CURRENCY = 'GHS'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }))
app.use('/api/*', async (c, next) => {
  // The same API is reachable from a static copy of the shop (GitHub Pages,
  // a plain file preview, etc.), so allow checkout calls from any origin.
  c.header('Access-Control-Allow-Origin', '*')
  c.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  c.header('Access-Control-Allow-Headers', 'content-type')
  if (c.req.method === 'OPTIONS') return c.body(null, 204)
  await next()
  c.header('Cache-Control', 'no-store')
})

app.get('/api/health', (c) => c.json({ ok: true }))

/** Accepts only lines that exist in the catalogue, with a valid option and quantity. */
function readLines(input: unknown): OrderLine[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 50) return null
  const lines: OrderLine[] = []
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') return null
    const line = raw as { slug?: unknown; option?: unknown; quantity?: unknown }
    const product = typeof line.slug === 'string' ? bySlug(line.slug) : undefined
    if (!product) return null
    if (typeof line.quantity !== 'number' || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) return null
    const option = typeof line.option === 'string' ? line.option : undefined
    if (product.options && !product.options.values.includes(option ?? '')) return null
    lines.push({ slug: product.slug, option: product.options ? option : undefined, quantity: line.quantity })
  }
  return lines
}

function shortText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : ''
}

// Create the transaction on Paystack and hand the browser an access code. The
// popup then opens with the amount and currency already fixed by this server.
app.post('/api/checkout/initialize', async (c) => {
  const secret = c.env.PAYSTACK_SECRET_KEY?.trim()
  if (!secret) {
    return c.json({ error: 'Payments are not configured yet. Add PAYSTACK_SECRET_KEY to .dev.vars locally, or to the host\u2019s environment variables (Vercel → Settings → Environment Variables, or Sites → Secrets), then redeploy.' }, 503)
  }

  const order = await c.req.json<{ email?: unknown; name?: unknown; phone?: unknown; address?: unknown; city?: unknown; items?: unknown }>().catch(() => null)
  if (!order || typeof order !== 'object') return c.json({ error: 'We could not read that order.' }, 400)

  const email = typeof order.email === 'string' ? order.email.trim() : ''
  if (!EMAIL.test(email) || email.length > 254) return c.json({ error: 'Enter a valid email address.' }, 400)

  const lines = readLines(order.items)
  if (!lines) return c.json({ error: 'Check the items in your bag.' }, 400)

  const subtotal = lines.reduce((total, line) => total + bySlug(line.slug)!.price * line.quantity, 0)
  const total = subtotal
  const reference = `KITO-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`

  const response = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      amount: Math.round(total * 100), // Paystack takes cedis in pesewas (100 to the cedi).
      currency: CURRENCY,
      reference,
      // Open straight on the card form. In test mode that is the card with the
      // published test number, so checking out never needs a channel switch.
      channels: ['card'],
      metadata: {
        customer_name: shortText(order.name, 120),
        phone: shortText(order.phone, 32),
        delivery_address: shortText(order.address, 300),
        city: shortText(order.city, 80),
        items: lines.map((line) => ({ ...line })),
      },
    }),
  }).catch(() => null)

  const result = (await response?.json().catch(() => null)) as PaystackInit | null
  if (!response?.ok || !result?.status || !result.data?.access_code) {
    return c.json({ error: result?.message || 'Paystack could not start this payment. Try again in a moment.' }, 502)
  }

  return c.json({ reference: result.data.reference, accessCode: result.data.access_code, total, currency: CURRENCY })
})

// Confirm with Paystack that the reference really was paid, and for how much.
app.get('/api/checkout/verify', async (c) => {
  const secret = c.env.PAYSTACK_SECRET_KEY?.trim()
  if (!secret) return c.json({ error: 'Payments are not configured yet.' }, 503)

  const reference = c.req.query('reference') ?? ''
  if (!/^[A-Za-z0-9._-]{6,64}$/.test(reference)) return c.json({ error: 'That payment reference is not valid.' }, 400)

  const response = await fetch(`${PAYSTACK_API}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  }).catch(() => null)
  const result = (await response?.json().catch(() => null)) as PaystackVerify | null

  if (!response?.ok || !result?.status || !result.data) {
    return c.json({ error: result?.message || 'We could not verify this payment yet.' }, 502)
  }

  return c.json({
    verified: result.data.status === 'success',
    status: result.data.status,
    reference: result.data.reference,
    amount: result.data.amount / 100,
    currency: result.data.currency,
    channel: result.data.channel ?? null,
    paidAt: result.data.paid_at ?? null,
    email: result.data.customer?.email ?? null,
  })
})

app.post('/api/newsletter', async (c) => {
  const body = await c.req.json<{ email?: unknown }>().catch(() => null)
  if (typeof body?.email !== 'string' || !EMAIL.test(body.email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  return c.json({ ok: true, demo: true })
})

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

// Cloudflare serves the built frontend through the ASSETS binding. On Vercel
// there is no binding (the CDN serves the pages and vercel.json rewrites to
// /index.html), so anything that reaches here is genuinely missing.
app.all('*', (c) => {
  const assets = c.env.ASSETS
  return assets ? assets.fetch(c.req.raw) : c.text('Not found.', 404)
})

export default app
