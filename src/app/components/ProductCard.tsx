import { motion } from 'motion/react'
import { Link } from 'react-router'

import { money, useCart } from '../lib/cart'
import { cx } from '../lib/cx'
import type { Product } from '../../data/products'

export function ProductCard({ product, index = 0, priority }: { product: Product; index?: number; priority?: boolean }) {
  const cart = useCart()
  const inCart = cart.inCart(product.slug)

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.7, delay: (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Link to={`/product/${product.slug}`} className="block">
        <div className="image-frame relative aspect-[3/4] rounded-image">
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
          {product.badge && (
            <span
              className={cx(
                'absolute left-3 top-3 rounded-[10px] px-2.5 py-1 text-[12px] font-medium',
                product.badge === 'Low stock' ? 'bg-accent-soft text-accent' : 'bg-surface text-fg',
              )}
            >
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault()
              cart.toggle(product, product.options?.values[0])
            }}
            aria-pressed={inCart}
            className={cx(
              'absolute inset-x-3 bottom-3 h-11 rounded-[12px] text-[14px] font-medium transition-[background-color,opacity,transform] duration-300',
              'translate-y-0 opacity-100 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100',
              inCart ? 'bg-surface text-fg hover:bg-bg' : 'bg-fg text-bg hover:bg-[#33302b]',
            )}
          >
            {inCart ? 'Remove from Cart' : 'Add to Cart'}
          </button>
        </div>
        <div className="mt-3.5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-medium">{product.name}</h3>
            <p className="mt-0.5 truncate text-[13px] text-muted">{product.short}</p>
          </div>
          <p className="shrink-0 text-[15px] tabular-nums">
            {product.compareAt && <span className="mr-2 text-faint line-through">{money(product.compareAt)}</span>}
            {money(product.price)}
          </p>
        </div>
      </Link>
    </motion.article>
  )
}
