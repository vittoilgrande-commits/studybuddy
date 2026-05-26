# StudyBuddy

StudyBuddy is a Next.js 15 App Router study workspace with Supabase auth, material upload, RAG indexing, avatar-first study flows, and subscription-aware AI usage controls.

## Stack

- Next.js 15
- TypeScript strict mode
- Tailwind CSS
- shadcn-style UI components
- Supabase Auth, database, and storage
- Supabase SSR for server-side auth
- OpenAI embeddings and vision extraction
- pgvector similarity search
- Stripe-ready subscriptions with AI usage hard caps
- next-themes for dark/light mode

## Setup

1. Install dependencies:

```bash
npm.cmd install
```

2. Copy `.env.local.example` to `.env.local` and fill in real credentials:

```bash
copy .env.local.example .env.local
```

3. Apply Supabase migrations:

```bash
npx.cmd supabase db push --linked
```

4. Start the app:

```bash
npm.cmd run dev
```

5. Open `http://localhost:3000`.

## Prompt 1 Verification

- Register a user at `/register`.
- Confirm the user reaches `/dashboard`.
- Log out from the avatar menu.
- Log back in at `/login`.
- Visit `/dashboard/materials` and `/dashboard/settings`.
- Confirm unauthenticated access to `/dashboard` redirects to `/login`.

## Prompt 2 Verification

- Upload a PDF, TXT, Markdown, PNG, JPG, or JPEG from `/dashboard/materials/upload`.
- Confirm the material appears in `/dashboard/materials`.
- Confirm valid uploads move from `pending` to `ready` when `OPENAI_API_KEY` is configured.
- Confirm unsupported files return a clear error.
- Confirm rows are created in `public.chunks` for ready materials.

## Billing Verification

- Apply migrations, including `20260525121000_billing_usage_limits.sql`.
- Visit `/dashboard/billing` and confirm the current plan and AI budget usage render.
- Configure `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_QUARTERLY`, and `STRIPE_PRICE_ANNUAL`.
- Configure `STUDYBUDDY_ADMIN_EMAILS` with the comma-separated owner/admin emails allowed to open `/dashboard/admin`.
- Confirm a plan starts Stripe Checkout from `/dashboard/billing`.
- Confirm Stripe webhook writes/updates `public.subscriptions`.
- Confirm AI routes return HTTP 503 with a clear message when `OPENAI_API_KEY` is missing.

## Launch Admin

- Open `/dashboard/admin` as an email listed in `STUDYBUDDY_ADMIN_EMAILS`.
- Review user list, active plans, material/session counts, and estimated AI usage.
- Use the plan selector beside a user to manually activate `monthly`, `quarterly`, or `annual`.
- Use cancel to mark an active subscription as canceled.
- If billing tables are not applied yet, manual admin grants fall back to Supabase Auth metadata; apply the billing migration before launch for full usage-event tracking.
