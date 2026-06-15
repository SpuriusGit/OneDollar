# Pay $1 To See What Happens

> Pay $1 to see what happens. Seriously. That's it.

A one-joke web app. The homepage asks you to pay $1. After you pay, you're told:
**"Thank you. Now you know what happened."** That's the whole product.

The joke is never explained before payment. The entire value proposition is
curiosity.

## Features

- ⚡ **Next.js 15** (App Router) + **TypeScript** + **Tailwind CSS**
- 💳 **Stripe Checkout** — a single $1.00 USD payment
- 🪝 **Webhook** that records every successful payment idempotently
- 🗄️ **SQLite + Prisma** `Payment` table
- 📊 **Live stats** — "People who know what happened: X"
- 🌍 **Public feed** — "Someone from Germany just found out." (country from IP)
- 🏆 **Leaderboard** — celebrates the very first payer + shows your rank
- 🎉 **Confetti** for 3 seconds on the success page
- 🎖️ **Achievements** — randomly assigned badge (Curious / Very Curious / Extremely Curious)
- 🔗 **Share buttons** — X/Twitter, Facebook, Reddit
- 🍏 Clean, Apple-style minimalist design. Black on white. Huge type. Mobile-first.

## Tech stack

| Layer    | Choice                          |
| -------- | ------------------------------- |
| Frontend | Next.js 15 App Router, React 19 |
| Styling  | Tailwind CSS                    |
| Payments | Stripe Checkout + Webhooks      |
| Database | SQLite via Prisma ORM           |
| Hosting  | Vercel-ready                    |

## Project structure

```
.
├── prisma/
│   └── schema.prisma          # Payment model (SQLite)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── checkout/route.ts   # POST: create Stripe Checkout session
│   │   │   ├── webhook/route.ts    # POST: Stripe webhook -> record payment
│   │   │   ├── stats/route.ts      # GET: totals + per-session rank
│   │   │   └── feed/route.ts       # GET: anonymous live activity feed
│   │   ├── success/page.tsx        # "Thank you." + confetti + share + badge
│   │   ├── cancel/page.tsx         # "Maybe next time."
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── page.tsx                # Homepage
│   ├── components/
│   │   ├── PayButton.tsx
│   │   ├── Confetti.tsx
│   │   ├── ShareButtons.tsx
│   │   └── Feed.tsx
│   └── lib/
│       ├── prisma.ts
│       ├── stripe.ts
│       ├── geo.ts
│       └── achievements.ts
├── .env.example
└── README.md
```

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env`:

- `STRIPE_SECRET_KEY` — from <https://dashboard.stripe.com/test/apikeys>
- `STRIPE_WEBHOOK_SECRET` — printed by `stripe listen` (see step 4)
- `DATABASE_URL` — leave as `file:./dev.db` for local SQLite
- `NEXT_PUBLIC_BASE_URL` — `http://localhost:3000`

### 3. Create the database

```bash
npx prisma migrate dev --name init
```

This creates `prisma/dev.db` and generates the Prisma client.

### 4. Forward Stripe webhooks (separate terminal)

Install the [Stripe CLI](https://stripe.com/docs/stripe-cli), log in, then:

```bash
stripe listen --forward-to localhost:3000/api/webhook
```

Copy the `whsec_...` secret it prints into `STRIPE_WEBHOOK_SECRET` in `.env`.

> Tip: `npm run stripe:listen` runs the same command.

### 5. Run the app

```bash
npm run dev
```

Open <http://localhost:3000>. Pay with Stripe's test card:

```
4242 4242 4242 4242   |   any future expiry   |   any CVC   |   any ZIP
```

You'll be redirected to `/success`, the webhook will record the payment, and
the count will tick up.

## How the payment flow works

1. User clicks **Pay $1** → `POST /api/checkout` creates a Stripe Checkout
   Session (country + a random achievement are stashed in session metadata).
2. Browser redirects to Stripe's hosted checkout page.
3. On success, Stripe redirects to `/success?session_id=...`; on cancel, to
   `/cancel`.
4. Stripe sends a `checkout.session.completed` event to `POST /api/webhook`,
   which verifies the signature and writes one `Payment` row (idempotent upsert
   keyed on the session id).
5. The success page polls `/api/stats?session_id=...` until the row appears,
   then shows the rank, badge, total, and share buttons.

> The success page is the **source of truth for "you paid"** only via the
> session id; payments are only ever recorded by the verified webhook, never by
> the client.

## Deploying to Vercel

1. **Push to GitHub** and import the repo at <https://vercel.com/new>.

2. **Database.** SQLite's local file does not persist on Vercel's ephemeral
   filesystem. For production use a hosted database:
   - In `prisma/schema.prisma` change `provider = "sqlite"` to
     `provider = "postgresql"`.
   - Provision a Postgres database (e.g. [Vercel Postgres](https://vercel.com/storage/postgres),
     Neon, or Supabase) and set `DATABASE_URL` to its connection string.

3. **Environment variables** (Project → Settings → Environment Variables):

   | Variable                | Value                                  |
   | ----------------------- | -------------------------------------- |
   | `DATABASE_URL`          | your hosted database connection string |
   | `STRIPE_SECRET_KEY`     | your **live** Stripe secret key        |
   | `STRIPE_WEBHOOK_SECRET` | from the Stripe Dashboard webhook (below) |
   | `NEXT_PUBLIC_BASE_URL`  | `https://your-domain.vercel.app`       |

4. **Build command.** The `build` script already runs
   `prisma generate && prisma migrate deploy && next build`, so migrations are
   applied on deploy. Make sure your migrations are committed (run
   `npx prisma migrate dev` locally first).

5. **Register the production webhook.** In the Stripe Dashboard →
   Developers → Webhooks → *Add endpoint*:
   - URL: `https://your-domain.vercel.app/api/webhook`
   - Event: `checkout.session.completed`
   - Copy the signing secret into `STRIPE_WEBHOOK_SECRET` and redeploy.

6. **Country detection** works automatically on Vercel via the
   `x-vercel-ip-country` header — no extra setup needed.

## Notes

- All amounts are server-defined ($1.00 USD); the client cannot change the price.
- The webhook is idempotent, so Stripe's retries never create duplicate rows.
- `prefers-reduced-motion` is respected (confetti and transitions are disabled).

---

Built as an MVP. The joke remains unexplained until you pay. 🙂
