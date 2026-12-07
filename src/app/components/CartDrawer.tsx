import { AnimatePresence, motion } from 'motion/react'
import { Check, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'

import { money, useCart } from '../lib/cart'
import { cx } from '../lib/cx'
import { initializePayment, loadPaystack } from '../lib/paystack'
import { Button, inputClass } from './ui'

type Details = { name: string; email: string; phone: string }
type Errors = Partial<Record<keyof Details, string>>

interface PaidItem {
  name: string
  option?: string
  quantity: number
  price: number
  image: string
}

interface PaidOrder {
  name: string
  reference: string
  total: number
  items: PaidItem[]
}

const EMPTY: Details = { name: '', email: '', phone: '' }

/** Checks one field at a time so it can run on blur as well as on submit. */
function check(values: Details, field: keyof Details): string | undefined {
  if (field === 'name') {
    if (values.name.trim().length < 2) return 'Enter your full name.'
    return undefined
  }
  if (field === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) return 'Enter a valid email address.'
    return undefined
  }
  const digits = values.phone.replace(/[^\d]/g, '')
  const local = digits.startsWith('233') ? `0${digits.slice(3)}` : digits
  if (!/^0\d{9}$/.test(local)) return 'Enter a phone number like 024 123 4567.'
  return undefined
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[12.5px] text-accent">{error}</span>}
    </label>
  )
}

export function CartDrawer() {
  const cart = useCart()
  const [details, setDetails] = useState<Details>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'starting' | 'paying'>('idle')
  const [error, setError] = useState('')
  const [paid, setPaid] = useState<PaidOrder | null>(null)

  const active = cart.open || paid !== null

  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (paid) setPaid(null)
      else cart.setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [active, paid, cart])

  function set(key: keyof Details, value: string) {
    setDetails((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: check({ ...details, [key]: value }, key) }))
  }

  function blur(key: keyof Details) {
    setErrors((prev) => ({ ...prev, [key]: check(details, key) }))
  }

  async function checkout(event: FormEvent) {
    event.preventDefault()
    const next: Errors = {
      name: check(details, 'name'),
      email: check(details, 'email'),
      phone: check(details, 'phone'),
    }
    setErrors(next)
    if (Object.values(next).some(Boolean) || cart.items.length === 0) return

    setStatus('starting')
    setError('')
    const bought: PaidItem[] = cart.items.map((line) => ({
      name: line.product.name,
      option: line.option,
      quantity: line.quantity,
      price: line.product.price,
      image: line.product.image,
    }))

    try {
      // The amount is calculated on the server from the catalogue, not here.
      const payment = await initializePayment({
        name: details.name.trim(),
        email: details.email.trim(),
        phone: details.phone.trim(),
        items: cart.lines.map((line) => ({ slug: line.slug, option: line.option, quantity: line.quantity })),
      })

      const PaystackPop = await loadPaystack()
      setStatus('paying')
      new PaystackPop().checkout({
        accessCode: payment.accessCode,
        onSuccess: (transaction) => {
          cart.clear()
          cart.setOpen(false)
          setStatus('idle')
          setDetails(EMPTY)
          setErrors({})
          setPaid({ name: details.name.trim(), reference: transaction.reference ?? payment.reference, total: payment.total, items: bought })
        },
        onCancel: () => setStatus('idle'),
        onError: (err) => {
          setStatus('idle')
          setError(err?.message || 'Paystack could not complete this payment.')
        },
      })
    } catch (err) {
      setStatus('idle')
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  return (
    <>
      <AnimatePresence>
        {cart.open && (
          <motion.div
            className="fixed inset-0 z-50 bg-fg/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(event) => event.target === event.currentTarget && cart.setOpen(false)}
          >
            <motion.aside
              role="dialog"
              aria-label="Your cart"
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 40, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-2 right-2 flex w-[calc(100%-16px)] max-w-[460px] flex-col overflow-hidden rounded-dialog bg-bg shadow-drawer"
            >
              <header className="flex h-16 shrink-0 items-center justify-between border-b border-line px-6">
                <h2 className="font-display text-[26px]">
                  Your cart {cart.count > 0 && <span className="ml-1.5 font-sans text-[14px] text-muted">{cart.count}</span>}
                </h2>
                <button type="button" aria-label="Close" onClick={() => cart.setOpen(false)} className="grid size-10 place-items-center rounded-control transition-colors hover:bg-surface-2">
                  <X className="size-5" />
                </button>
              </header>

              {cart.items.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                  <ShoppingBag className="size-6 text-faint" />
                  <p className="mt-4 font-display text-[28px]">Your cart is empty</p>
                  <p className="mt-1 text-[14px] text-muted">Browse the shop and add something.</p>
                  <Button variant="secondary" className="mt-6" onClick={() => cart.setOpen(false)}>
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <form onSubmit={checkout} className="flex min-h-0 flex-1 flex-col">
                  <div className="flex-1 overflow-y-auto px-6">
                    <ul className="divide-y divide-line">
                      <AnimatePresence initial={false}>
                        {cart.items.map((item) => (
                          <motion.li
                            key={`${item.slug}-${item.option ?? ''}`}
                            layout
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="flex gap-4 py-4">
                              <Link to={`/product/${item.slug}`} onClick={() => cart.setOpen(false)} className="image-frame size-[76px] shrink-0 rounded-[14px]">
                                <img src={item.product.image} alt="" className="size-full object-cover" />
                              </Link>
                              <div className="flex min-w-0 flex-1 flex-col">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="truncate text-[15px] font-medium">{item.product.name}</p>
                                    {item.option && <p className="text-[13px] text-muted">{item.option}</p>}
                                    <p className="mt-0.5 text-[13px] text-muted">{money(item.product.price)} each</p>
                                  </div>
                                  <p className="shrink-0 tabular-nums">{money(item.product.price * item.quantity)}</p>
                                </div>
                                <div className="mt-auto flex items-center justify-between">
                                  <div className="grid h-9 grid-cols-[36px_32px_36px] items-center rounded-[11px] border border-line-strong text-[14px]">
                                    <button
                                      type="button"
                                      aria-label={`Decrease ${item.product.name} quantity`}
                                      onClick={() => cart.setQuantity(item.slug, item.option, item.quantity - 1)}
                                      className="h-full text-muted hover:text-fg"
                                    >
                                      −
                                    </button>
                                    <span className="text-center tabular-nums">{item.quantity}</span>
                                    <button
                                      type="button"
                                      aria-label={`Increase ${item.product.name} quantity`}
                                      onClick={() => cart.setQuantity(item.slug, item.option, item.quantity + 1)}
                                      className="h-full text-muted hover:text-fg"
                                    >
                                      +
                                    </button>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => cart.remove(item.slug, item.option)}
                                    className="text-[13px] text-muted underline-offset-4 hover:text-fg hover:underline"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>

                    <div className="mt-2 border-t border-line pt-5">
                      <h3 className="text-[16px] font-medium">Your details</h3>
                      <div className="mt-4 flex flex-col gap-4">
                        <Field label="Full name" error={errors.name}>
                          <input
                            autoComplete="name"
                            placeholder="Ama Mensah"
                            className={cx(inputClass, errors.name && 'border-accent')}
                            value={details.name}
                            onChange={(event) => set('name', event.target.value)}
                            onBlur={() => blur('name')}
                          />
                        </Field>
                        <Field label="Email" error={errors.email}>
                          <input
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            className={cx(inputClass, errors.email && 'border-accent')}
                            value={details.email}
                            onChange={(event) => set('email', event.target.value)}
                            onBlur={() => blur('email')}
                          />
                        </Field>
                        <Field label="Phone" error={errors.phone}>
                          <input
                            type="tel"
                            autoComplete="tel"
                            placeholder="024 123 4567"
                            className={cx(inputClass, errors.phone && 'border-accent')}
                            value={details.phone}
                            onChange={(event) => set('phone', event.target.value)}
                            onBlur={() => blur('phone')}
                          />
                        </Field>
                      </div>
                    </div>
                  </div>

                  <footer className="shrink-0 border-t border-line px-6 py-5">
                    <div className="flex items-center justify-between text-[16px]">
                      <span className="text-muted">Total</span>
                      <span className="font-medium tabular-nums">{money(cart.subtotal)}</span>
                    </div>
                    {error && <p className="mt-2 text-[13px] text-accent">{error}</p>}
                    <p className="mt-3 rounded-[12px] bg-surface px-3 py-2.5 text-[12.5px] leading-relaxed text-muted">
                      <span className="font-medium text-fg">Test Mode.</span> In the Paystack window choose <span className="font-medium text-fg">Pay with Card</span>, then use card 4084 0840 8408 4081, any future expiry date, CVV 408, PIN 1234 and OTP 123456.
                    </p>
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row-reverse">
                      <Button type="submit" size="lg" loading={status === 'starting'} className="w-full sm:flex-1">
                        {status === 'paying' ? 'Waiting for Paystack…' : 'Checkout'}
                      </Button>
                      <Button type="button" size="lg" variant="secondary" onClick={() => cart.setOpen(false)} className="w-full sm:flex-1">
                        Continue Shopping
                      </Button>
                    </div>
                  </footer>
                </form>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {paid && (
          <motion.div
            className="fixed inset-0 z-[60] grid place-items-center bg-fg/40 px-4 py-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Order confirmed"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex max-h-full w-full max-w-[460px] flex-col overflow-hidden rounded-dialog bg-bg shadow-drawer"
            >
              <div className="overflow-y-auto px-6 py-8 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-fg text-bg">
                  <Check className="size-5" />
                </span>
                <h2 className="font-display mt-5 text-[32px] leading-tight">Thank you, {paid.name}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">
                  Your payment of <span className="font-medium text-fg">{money(paid.total)}</span> was successful. Here is what you bought.
                </p>
                <dl className="mt-3 text-[13px] text-faint">
                  <dt className="sr-only">Reference</dt>
                  <dd>Reference {paid.reference}</dd>
                </dl>

                <ul className="mt-6 divide-y divide-line rounded-card border border-line bg-surface px-4 text-left">
                  {paid.items.map((item) => (
                    <li key={`${item.name}-${item.option ?? ''}`} className="flex items-center gap-3 py-3">
                      <img src={item.image} alt="" className="size-12 shrink-0 rounded-[10px] object-cover" />
                      <span className="min-w-0 flex-1 text-[14px]">
                        <span className="block truncate font-medium">{item.name}</span>
                        <span className="text-[13px] text-muted">{item.option ? `${item.option}, ` : ''}Quantity {item.quantity}</span>
                      </span>
                      <span className="text-[14px] tabular-nums">{money(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="shrink-0 border-t border-line px-6 py-5">
                <Button size="lg" className="w-full" onClick={() => window.location.assign('/')}>
                  Ok
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
