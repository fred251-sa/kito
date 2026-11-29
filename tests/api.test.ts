import { expect, test } from 'bun:test'
import app from '../src/worker/index'

const env = { PAYSTACK_SECRET_KEY: 'sk_test_dummy' } as never

function post(path: string, body: unknown, bindings: unknown = env) {
  return app.request(
    `https://example.test${path}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) },
    bindings as never,
  )
}

test('malformed checkout and newsletter input is rejected with JSON rather than a server error', async () => {
  for (const path of ['/api/checkout/initialize', '/api/newsletter']) {
    for (const body of ['null', '[]', '{}', '{', '{"email": {}}']) {
      const response = await post(path, body)
      expect(response.status).toBe(400)
      expect((await response.json()).error).toBeString()
    }
  }
})

test('checkout only accepts catalogue products, valid options and sane quantities', async () => {
  const email = 'amara@example.com'
  for (const items of [
    [],
    [{ slug: 'not-a-product', quantity: 1 }],
    [{ slug: 'mechanical-keyboard', quantity: 0 }],
    [{ slug: 'mechanical-keyboard', quantity: 1.5 }],
    [{ slug: 'mechanical-keyboard', quantity: 500 }],
    [{ slug: 'mechanical-keyboard', quantity: '2' }],
  ]) {
    const response = await post('/api/checkout/initialize', { email, items })
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBeString()
  }
})

test('checkout refuses to run without a Paystack secret key', async () => {
  const response = await post('/api/checkout/initialize', { email: 'amara@example.com', items: [{ slug: 'mechanical-keyboard', quantity: 1 }] }, {})
  expect(response.status).toBe(503)
  expect((await response.json()).error).toContain('PAYSTACK_SECRET_KEY')
})

test('verification requires a plausible reference and a configured key', async () => {
  const missing = await app.request('https://example.test/api/checkout/verify', undefined, env)
  expect(missing.status).toBe(400)
  const bad = await app.request('https://example.test/api/checkout/verify?reference=../etc', undefined, env)
  expect(bad.status).toBe(400)
  const unconfigured = await app.request('https://example.test/api/checkout/verify?reference=KITO-ABC123', undefined, {} as never)
  expect(unconfigured.status).toBe(503)
})

test('oversized requests and unknown API routes never fall through to HTML', async () => {
  const oversized = await post('/api/checkout/initialize', 'x'.repeat(20_000))
  expect(oversized.status).toBe(413)
  const missing = await app.request('https://example.test/api/missing')
  expect(missing.status).toBe(404)
  expect((await missing.json()).error).toBeString()
})
