import { motion } from 'motion/react'
import { ArrowRight, CreditCard, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router'

import { bySlug, products } from '../../data/products'
import { ProductCard } from '../components/ProductCard'
import { ButtonLink, Container, Reveal, SectionTitle } from '../components/ui'
import { money } from '../lib/cart'

const ease = [0.22, 1, 0.36, 1] as const

export function Home() {
  return (
    <>
      {/* Hero */}
      <section className="pt-10 sm:pt-16">
        <Container>
          <div className="grid items-end gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div className="pb-4">
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="text-[14px] text-muted">
                Gadgets for Accra, Kumasi and Takoradi
              </motion.p>
              <h1 className="font-display mt-4 text-[56px] leading-[0.98] sm:text-[80px] lg:text-[92px]">
                {['Tech that', 'holds up'].map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-[0.18em] -mb-[0.18em]">
                    <motion.span className="block" initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease }}>
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45, ease }}
                className="mt-6 max-w-md text-[17px] leading-relaxed text-muted"
              >
                Lamps, speakers, keyboards and chargers, picked one at a time. Pay in cedis with Paystack, and we deliver anywhere in Ghana in 2 to 5 days.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.55, ease }} className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/shop" size="lg" className="w-full sm:w-auto">
                  Shop all gadgets
                  <ArrowRight />
                </ButtonLink>
                <ButtonLink to="/about" size="lg" variant="secondary" className="w-full sm:w-auto">
                  Why Kito
                </ButtonLink>
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.2, ease }}
              className="image-frame relative aspect-[4/3] rounded-[32px] lg:aspect-[5/4]"
            >
              <img src="/images/hero.jpg" alt="A sunlit desk with a laptop, a watch and a pair of earbuds" className="size-full object-cover" fetchPriority="high" />
              <Link
                to="/product/desk-lamp"
                className="absolute bottom-4 left-4 flex items-center gap-3 rounded-[16px] bg-surface py-2 pl-2 pr-4 text-[13px] shadow-soft transition-colors hover:bg-bg"
              >
                <span className="image-frame size-10 rounded-[12px]">
                  <img src="/images/lamp.jpg" alt="" className="size-full object-cover" />
                </span>
                <span>
                  <span className="block font-medium">Desk Lamp</span>
                  <span className="text-muted">{money(bySlug('desk-lamp')!.price)}</span>
                </span>
                <ArrowRight className="size-4 text-muted" />
              </Link>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* Shop */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle
              eyebrow="Shop"
              title="Everything in the store"
              action={
                <Link to="/shop" className="hidden items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg sm:inline-flex">
                  View all
                  <ArrowRight className="size-4" />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
            {products.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} priority={i < 3} />
            ))}
          </div>
        </Container>
      </section>

      {/* Editorial */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <div className="grid items-center gap-10 rounded-[32px] bg-surface-2/60 p-5 sm:p-8 lg:grid-cols-2 lg:gap-16 lg:p-12">
            <Reveal className="image-frame aspect-[4/5] rounded-image">
              <img src="/images/keyboard.jpg" alt="A mechanical keyboard on a desk" className="size-full object-cover" loading="lazy" />
            </Reveal>
            <Reveal delay={0.1} className="lg:pr-8">
              <p className="text-[14px] text-muted">Why Kito</p>
              <h2 className="font-display mt-3 text-balance text-[40px] leading-[1.02] sm:text-[52px]">Checked before it ships</h2>
              <p className="mt-5 text-pretty text-[16px] leading-relaxed text-muted">
                Every unit is opened, set up and used before it leaves the shop: a month on the keyboard, a week on the speaker, a full charge cycle on the watch. If it does
                not hold up in Accra, we do not sell it.
              </p>
              <ButtonLink to="/about" variant="secondary" className="mt-8">
                How we choose
              </ButtonLink>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Promises */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <ul className="grid gap-4 border-y border-line py-10 sm:grid-cols-3">
            {[
              { icon: Truck, title: 'Free delivery in Ghana', body: '2 to 5 working days, tracked.' },
              { icon: CreditCard, title: 'Pay with Paystack', body: 'Card, bank transfer or USSD.' },
              { icon: ShieldCheck, title: '1 year warranty', body: 'Swap or repair, no arguing.' },
            ].map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <li className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-surface-2 text-fg">
                    <Icon className="size-4.5" />
                  </span>
                  <div>
                    <p className="text-[15px] font-medium">{title}</p>
                    <p className="mt-0.5 text-[14px] text-muted">{body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
    </>
  )
}
