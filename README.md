# Kito — a gadgets shop with a Paystack checkout

A storefront for nine desk and audio gadgets: desk lamp, wireless earbuds,
laptop stand, power bank, 65 W charger, USB-C hub, mechanical keyboard, wireless
speaker and smartwatch. Prices are in Ghana cedis; totals are calculated on the
server.

- Home page with hero, the full product grid, an about section and footer
- Shop with category and sort filters
- Product pages with quantity and accordions
- Slide-out cart with quantities, a validated details form and the total
- Checkout that creates a Paystack transaction server-side and opens the popup
- Summary modal after payment, then a fresh page with an empty cart

## Run it

Requires Node 20+ (or Bun). From a fresh clone:

```sh
npm install
npm run dev        # http://127.0.0.1:5173
```

To check the production build locally, including the API:

```sh
npm run build
npm run preview    # serves the built site and the worker API
```

`bun install` / `bun run dev` work the same way if you prefer Bun.

## Paystack setup

The secret key stays on the server. The repo already ships a **test** key
(`sk_test_…`) in `.dev.vars` **and** in `wrangler.jsonc` (`vars`), so checkout
works the moment you clone or download it — in `npm run dev` and in
`npm run build && npm run preview`, with no setup. Test keys cannot move real
money.

To use your own key instead, replace the value in `.dev.vars`:

```sh
# PAYSTACK_SECRET_KEY=sk_test_...
```

Get a test key from the Paystack dashboard under Settings → API Keys & Webhooks.
Restart `bun run dev` after changing it. Without a key, checkout answers 503 and
the page says payments are not configured — no fake payments are ever simulated.
On a deployed host (Vercel, Freebuff) the key comes from that host's environment
variables instead — never commit an `sk_live_` key.

If the site is opened as plain static files with no server of its own (for
example a static preview of the build output), the checkout falls back to the
published API at `https://kito-beta-ochre.vercel.app`, so the order is still
validated and priced on a server before the Paystack popup opens.

How the flow works:

1. `POST /api/checkout/initialize` validates the bag against the catalogue,
   computes subtotal, delivery and total itself (never trusting the browser),
   then calls Paystack's `/transaction/initialize` in cedis (pesewas) and returns
   the `accessCode`.
2. The browser loads `https://js.paystack.co/v2/inline.js` and calls
   `new PaystackPop().checkout({ accessCode, onSuccess })`, so the amount cannot
   be edited in the page.
3. `GET /api/checkout/verify?reference=...` asks Paystack whether the reference
   really succeeded and returns the amount, channel and customer email. The
   popup only reports success after Paystack confirms the charge, and the
   confirmation page shows that reference, the amount and the items bought.

In the Paystack window choose **Pay with Card**, then use test card
`4084 0840 8408 4081`, any future expiry date, CVV `408`, PIN `1234` and OTP
`123456`.

## Make it yours

- `src/data/products.ts` is the catalogue and the category list. Images live in
  `public/images`.
- `src/app/pages/*` are the screens; `src/app/components/*` the pieces.
- `src/worker/index.ts` is the API (`/api/checkout/initialize`,
  `/api/checkout/verify`, `/api/newsletter`, `/api/health`).
- `src/styles.css` holds the design tokens: cream canvas, ink text, terracotta
  accent, Instrument Serif for display type and Inter for the rest.

## Deploy with Vercel

The live build is **https://kito-beta-ochre.vercel.app**. The Vercel project
`kito` is connected to this repository on branch `main`, so every push deploys
to production automatically.

To deploy a fresh copy, import the repository at vercel.com/new and choose the
**Other** framework preset; `vercel.json` supplies the install, build and output
settings.

Add **`PAYSTACK_SECRET_KEY`** (your `sk_test_…` key) under
Project → Settings → Environment Variables for Production and Preview, then
redeploy — variables are only read when a deployment is built.

`api/index.mjs` is the Vercel Function. It is bundled from `scripts/vercel-entry.mjs`
by `node scripts/build-api.mjs` (run as part of the build) and must stay
committed: Vercel decides which functions exist from the repository, before the
build command runs.

## Deploy with Freebuff Sites

`deploy.json` points at the build output once `bun run build` has run. Add
`PAYSTACK_SECRET_KEY` in Sites → Secrets before taking payments.
