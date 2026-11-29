import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { products, type Category } from '../../data/products'
import { ProductCard } from '../components/ProductCard'
import { Button, Container } from '../components/ui'
import { cx } from '../lib/cx'

const categoryOptions: { key: Category; label: string }[] = [
  { key: 'desk', label: 'Desk' },
  { key: 'audio', label: 'Audio' },
  { key: 'power', label: 'Power' },
  { key: 'wearables', label: 'Wearables' },
]
const sortOptions = [
  { key: 'featured', label: 'Featured' },
  { key: 'new', label: 'Newest' },
  { key: 'price-asc', label: 'Price, low to high' },
  { key: 'price-desc', label: 'Price, high to low' },
]

export function Shop() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const sort = params.get('sort') ?? 'featured'

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) v ? merged.set(k, v) : merged.delete(k)
    setParams(merged, { replace: true })
  }

  const list = useMemo(() => {
    const items = products.filter((p) => !category || p.category === category)
    if (sort === 'price-asc') return [...items].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...items].sort((a, b) => b.price - a.price)
    if (sort === 'new') return [...items].sort((a, b) => (b.badge === 'New' ? 1 : 0) - (a.badge === 'New' ? 1 : 0))
    return [...items].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
  }, [category, sort])

  const title = categoryOptions.find((c) => c.key === category)?.label ?? 'All products'

  return (
    <Container className="pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[14px] text-muted">Shop</p>
          <h1 className="font-display mt-2 text-[44px] sm:text-[56px]">
            {title} <span className="text-[24px] text-faint">{list.length}</span>
          </h1>
        </div>
        <SortMenu value={sort} onChange={(next) => update({ sort: next })} />
      </div>

      <motion.div layout className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <ProductCard product={p} index={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && (
        <div className="py-24 text-center">
          <p className="font-display text-[32px]">Nothing here yet</p>
          <Button variant="secondary" className="mt-6" onClick={() => update({ category: '' })}>
            Show all products
          </Button>
        </div>
      )}
    </Container>
  )
}

function SortMenu({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const current = sortOptions.find((o) => o.key === value) ?? sortOptions[0]

  useEffect(() => {
    if (!open) return
    setActive(Math.max(0, sortOptions.findIndex((o) => o.key === value)))
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, value])

  function choose(key: string) {
    onChange(key)
    setOpen(false)
    trigger.current?.focus()
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') return setOpen(false)
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return setOpen(true)
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i + step + sortOptions.length) % sortOptions.length)
      return
    }
    if (open && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      choose(sortOptions[active].key)
    }
  }

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Sort by ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'group flex h-10 items-center gap-2 rounded-[12px] border bg-transparent pl-4 pr-3 text-[14px] transition-colors focus-visible:border-fg focus-visible:outline-none',
          open ? 'border-fg' : 'border-line-strong hover:border-fg',
        )}
      >
        {current.label}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} className="grid place-items-center">
          <svg className="size-4 text-muted transition-colors group-hover:text-fg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="Sort by"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-[calc(100%+8px)] z-30 w-[212px] origin-top rounded-[14px] border border-line bg-surface p-1.5 shadow-soft"
          >
            {sortOptions.map((option, i) => (
              <motion.li
                key={option.key}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, delay: 0.02 * i, ease: 'easeOut' }}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={option.key === value}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(option.key)}
                  className={cx(
                    'flex h-9 w-full items-center justify-between gap-2 rounded-[10px] px-3 text-left text-[14px] transition-colors duration-150',
                    i === active ? 'bg-surface-2 text-fg' : 'text-muted',
                  )}
                >
                  {option.label}
                  {option.key === value && <motion.span layoutId="sort-check"><Check className="size-3.5" /></motion.span>}
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
