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

/** Creates the Paystack transaction on the server. The amount is fixed there. */
export async function initializePayment(input: InitializeInput): Promise<{ accessCode: string; reference: string; total: number }> {
  const response = await fetch('/api/checkout/initialize', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
  const body = (await response.json().catch(() => ({}))) as { accessCode?: string; reference?: string; total?: number; error?: string }
  if (!response.ok || !body.accessCode) throw new Error(body.error ?? 'We could not start the payment.')
  return { accessCode: body.accessCode, reference: body.reference ?? '', total: body.total ?? 0 }
}
