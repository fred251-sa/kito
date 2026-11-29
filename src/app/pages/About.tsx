import { ArrowRight, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router'

import { categories, products } from '../../data/products'
import { ButtonLink, Container, Reveal } from '../components/ui'

const promises = [
  { icon: Truck, title: 'Delivered in 2 to 5 days', body: 'Free and tracked, door to door.' },
  { icon: ShieldCheck, title: 'Tested for a month first', body: 'Before anything reaches this page.' },
]

export function About() {
  return (
    <Container className="pt-12 sm:pt-20">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
        <div>
          <p className="text-[14px] text-muted">About</p>
          <h1 className="font-display mt-3 text-balance text-[52px] leading-[0.98] sm:text-[72px]">
            Fewer things, better gadgets
          </h1>
          <p className="mt-6 max-w-lg text-pretty text-[17px] leading-relaxed text-muted">
            Kito is a small shop for the things a desk actually needs: light, sound, power and a keyboard worth typing on. We started in 2024 because good gear was hard to
            find here or priced too high, and the cheap versions broke within a year.
          </p>
        </div>
        <Reveal className="image-frame aspect-[4/3] rounded-image">
          <img src="/images/hero.jpg" alt="A desk set up with a laptop, a watch and earbuds" className="size-full object-cover" />
        </Reveal>
      </div>

      <div className="mt-16 grid gap-10 border-t border-line pt-12 md:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-display text-[32px] leading-tight">What we look for</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-muted">
            It has to survive a Ghanaian week. Screens that stay bright in the sun. Batteries that still hold a charge after a year. Keys that do not give up after six
            months. We buy small batches, use them ourselves, and only reorder what we would recommend to a friend.
          </p>
        </div>
        <div>
          <h2 className="font-display text-[32px] leading-tight">How paying works</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-muted">
            Checkout runs through Paystack, so you can pay with any debit card, a bank transfer or USSD. Your card details go straight to Paystack. We only ever receive a
            confirmation and a reference number.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-muted">
            Delivery is free across Ghana and takes 2 to 5 working days. Every order carries a one year warranty; if something fails, we replace it.
          </p>
        </div>
      </div>

      <ul className="mt-16 grid gap-4 border-y border-line py-10 sm:grid-cols-2">
        {promises.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-surface-2">
              <Icon className="size-4.5" />
            </span>
            <div>
              <p className="text-[15px] font-medium">{title}</p>
              <p className="mt-0.5 text-[14px] text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ul>

      <section className="pt-20">
        <h2 className="font-display text-[36px] sm:text-[44px]">Shop by category</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => {
            const count = products.filter((p) => p.category === c.key).length
            return (
              <Link key={c.key} to={`/shop?category=${c.key}`} className="group flex items-center justify-between rounded-card border border-line bg-surface p-6 transition-colors hover:border-fg">
                <span>
                  <span className="font-display block text-[28px] leading-none">{c.label}</span>
                  <span className="mt-1.5 block text-[13px] text-muted">
                    {count} {count === 1 ? 'product' : 'products'}
                  </span>
                </span>
                <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mt-20 rounded-[32px] bg-surface-2/60 p-8 text-center sm:p-14">
        <h2 className="font-display text-balance text-[36px] leading-tight sm:text-[48px]">Need help choosing?</h2>
        <p className="mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-muted">
          Write to us at hello@kito.shop and a person replies, usually within a day. Tell us what you are working with and we will tell you what fits.
        </p>
        <ButtonLink to="/shop" size="lg" className="mt-8">
          Browse the shop
        </ButtonLink>
      </section>
    </Container>
  )
}
