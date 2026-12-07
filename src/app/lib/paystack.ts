// Paystack Popup v2. Loaded on demand so the shop stays fast until someone pays.

export type PaystackPopup = {
  checkout: (options: {
    accessCode: string
    onSuccess: (transaction: { reference?: string }) => void
    onCancel?: () => void
    onError?: (error: { message?: string }) => void
  }) => void
}

declare global {
  interface Window {
    PaystackPop?: new () => PaystackPopup
  }
}

let script: Promise<new () => PaystackPopup> | null = null

export function loadPaystack(): Promise<new () => PaystackPopup> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Paystack runs in the browser only.'))
  if (window.PaystackPop) return Promise.resolve(window.PaystackPop)
  script ??= new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = 'https://js.paystack.co/v2/inline.js'
    el.async = true
    el.onload = () => (window.PaystackPop ? resolve(window.PaystackPop) : reject(new Error('Paystack did not load.')))
    el.onerror = () => reject(new Error('Could not reach Paystack. Check your connection and try again.'))
    document.head.appendChild(el)
  })
  return script
}

export interface InitializeInput {
  name: string
  email: string
  phone: string
  items: { slug: string; option?: string; quantity: number }[]
}

interface Payment {
  accessCode: string
  reference: string
  total: number
}

/** The same API, published. Used when the shop is opened as plain static files. */
const HOSTED_API = 'https://kito-beta-ochre.vercel.app'

function postOrder(url: string, input: InitializeInput) {
  return fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
}

function readPayment(body: unknown): Payment | null {
  const value = body as { accessCode?: string; reference?: string; total?: number } | null
  if (!value?.accessCode) return null
  return { accessCode: value.accessCode, reference: value.reference ?? '', total: value.total ?? 0 }
}

/** Creates the Paystack transaction on the server. The amount is fixed there. */
export async function initializePayment(input: InitializeInput): Promise<Payment> {
  // First choice: the API that ships with this copy (the worker on Vercel or
  // Cloudflare, or Vite's dev/preview server).
  let response: Response | null = null
  let body: unknown = null
  try {
    response = await postOrder('/api/checkout/initialize', input)
    body = await response.json().catch(() => null)
    const payment = readPayment(body)
    if (response.ok && payment) return payment
  } catch {
    response = null
  }

  const localError = (body as { error?: string } | null)?.error
  const status = response?.status ?? 0
  // A real validation answer from our own API is final. A missing route (404,
  // 405, 501, 503) or an HTML page means this copy has no backend of its own.
  const noBackend = !response || !body || [404, 405, 501, 503].includes(status)
  if (!noBackend) throw new Error(localError ?? 'We could not start the payment.')

  // Static copies (GitHub Pages, opening the built files directly) fall back to
  // the published API, so the same server still validates and prices the order.
  const hosted = await postOrder(`${HOSTED_API}/api/checkout/initialize`, input).catch(() => null)
  const hostedBody = (await hosted?.json().catch(() => null)) as { error?: string } | null
  const payment = readPayment(hostedBody)
  if (hosted?.ok && payment) return payment
  throw new Error(hostedBody?.error ?? 'We could not start the payment.')
}
