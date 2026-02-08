# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Lauf Blocks is a premium template marketplace selling web templates (components to full-stack sites) with AI customization prompts included. Built with Next.js 16, Sanity v3, Prisma 7 + PostgreSQL, Stripe, and Cloudflare R2.

**Read before starting work:**
- `SPEC.md` — Full product specification (data models, Stripe integration, auth config, env vars)
- `ARCHITECTURE.md` — System architecture, directory structure, request flow patterns
- `DEVELOPMENT_PHASES.md` — Current phase and task tracking

## Commands

```bash
npm run dev          # Start dev server (Turbopack is default in Next.js 16, no flag needed)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint (flat config, ESLint 9)
npx prisma migrate dev --name [name]   # Run database migration
npx prisma generate                    # Regenerate Prisma client after schema changes
npx prisma studio                      # Open Prisma Studio GUI
stripe listen --forward-to localhost:3000/api/webhooks/stripe  # Forward Stripe webhooks locally
```

## Current State

The project is in **Phase 2 (Payments & Commerce) — code complete**. All code builds and lints cleanly. Runtime testing requires PostgreSQL, Stripe test keys, and Cloudflare R2 credentials.

### What's built:
- `src/` directory with 3 route groups, 17 routes, all building successfully
- Design system: Fraunces + Sora + JetBrains Mono fonts, warm neutral tokens, Tailwind 4 theme bridge
- Prisma 7 schema (7 models, 2 enums) with lazy-initialized client singleton
- Auth.js v5 with 4 providers (Credentials, Resend, Google, GitHub) + PrismaAdapter
- `proxy.ts` route protection (dashboard requires auth, auth redirects if signed in)
- Sign-in/sign-up forms with Zod 4 validation, OAuth buttons, user menu
- Server actions for auth flows
- Stripe SDK with lazy singleton, checkout session creation (3 tiers), webhook handler (4 events)
- Entitlement system with 5-step access cascade
- Cloudflare R2 client with presigned URL downloads (5-min expiry)
- Gated download route with entitlement check + dual rate limiting + audit logging
- Stripe Customer Portal integration
- Server actions for checkout, download, and portal flows

### What's needed to run locally:
1. Create `.env.local` from `.env.example`
2. Set up PostgreSQL and set `DATABASE_URL`
3. Run `npx prisma migrate dev --name init`
4. Set `AUTH_SECRET` (generate with `npx auth secret`)
5. Configure OAuth credentials (Google, GitHub) and Resend API key
6. Set Stripe test keys (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, price IDs)
7. Set R2 credentials (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`)

### What's next (Phase 3):
- Sanity Studio setup with Template, Industry, AI Prompt schemas
- Template browse page with filtering and grid
- Template detail page with purchase integration
- User dashboard with subscription status, download history
- "Buy" button and pricing card components

### Remaining dependencies to install:
- Sanity client (`next-sanity`, `@sanity/image-url`)

## MCP Servers

Configured in `.mcp.json`:

1. **next-devtools-mcp** — Call its `init` tool at the start of every session. Provides runtime diagnostics, error detection, route inspection.
2. **Stripe MCP** (`https://mcp.stripe.com`) — Use for Stripe API operations and documentation search.

## Architecture

### Split Data Strategy

- **Sanity v3** — Editorial content: template marketing copy, screenshots, AI prompts, categorization
- **PostgreSQL + Prisma 7** — Transactional data: users, purchases, subscriptions, download logs, auth sessions
- **Stripe** — Payment processing: checkout, subscriptions, webhooks, Customer Portal
- **Cloudflare R2** — Template zip files served via presigned URLs (5-min expiry, zero egress)

**Bridge:** Template `slug` is the shared key between Sanity documents and Postgres records.

### Active Route Groups

```
src/app/
├── (marketing)/     # Public: homepage, /templates, /pricing
├── (auth)/          # Minimal layout: /auth/sign-in, sign-up, verify, error
├── (dashboard)/     # Protected (via proxy.ts): /dashboard, /dashboard/downloads
├── checkout/success/
├── api/auth/        # Auth.js route handler
└── not-found.tsx    # Custom 404
```

### Entitlement Check Cascade

Every download request runs through this order:
1. Lifetime subscription → GRANT
2. Active monthly subscription → GRANT
3. Individual purchase for this template → GRANT
4. Free template → GRANT (auth required)
5. None → DENY

## Tech Stack Version Gotchas

### Next.js 16

- **`proxy.ts`** replaces `middleware.ts`. Export `default` function (not named `middleware`). Runs on Node.js runtime, not Edge.
- **Turbopack** is the default bundler. Do NOT add `--turbopack` flag.
- **Cache Components** are opt-in via `use cache` directive.
- **Async params** — `params` and `searchParams` in pages/layouts MUST be awaited.
- **React Compiler** can be enabled in `next.config.ts` with `reactCompiler: true`.

### Prisma 7

- Uses `prisma.config.ts` at project root (not inside `prisma/`) for datasource config.
- The `datasource` block in `schema.prisma` has NO `url` — that's handled by `prisma.config.ts`.
- ESM-native, Rust-free client.
- Lazy Proxy singleton in `src/lib/prisma.ts` — defers `PrismaClient` creation so builds pass without `DATABASE_URL`.

### Auth.js v5

- Config: `src/auth.ts` exports `{ auth, handlers, signIn, signOut }`.
- Route: `src/app/api/auth/[...nextauth]/route.ts` exports `{ GET, POST }` from handlers.
- Use `auth()` everywhere for session checks. Database sessions via `@auth/prisma-adapter`.
- Credentials provider + database sessions: Auth.js v5 beta supports this configuration.

### Zod 4

- Installed version is Zod 4.x (not 3.x). Use `error.issues` not `error.errors`.
- Validation messages: `z.string().email("message")`, `z.string().min(8, "message")`.

## Code Patterns

- TypeScript strict mode, no `any`
- Server Components by default; `'use client'` only when state/interactivity needed
- Server Actions over API routes for mutations
- Zod for all input validation
- `@/` path alias maps to `src/`
- Files: `kebab-case.tsx` for components, `kebab-case.ts` for utilities
- Never fetch Sanity or Prisma from Client Components — pass data as props or use Server Actions
- Sanity data: GROQ queries via `sanityClient.fetch()` in Server Components
- Postgres data: Prisma queries in Server Components or Server Actions

## Design System

### Fonts
- **Fraunces** — Serif heading font (variable weight 400-900)
- **Sora** — Sans-serif body font (weight 300-700)
- **JetBrains Mono** — Monospace code font

### Colors (light-only, no dark mode)
- Background: `#faf9f7` (warm off-white)
- Foreground: `#1c1917` (warm black)
- Muted: `#78716c` (stone)
- Accent: `#c2410c` (warm orange)
- Surface: `#ffffff` (white cards/panels)
- Border: `#e7e5e4` (light stone)

### Design Rules
- **No generic fonts** (Inter, Roboto, Arial, system fonts).
- **No purple/blue SaaS gradients.** Warm neutrals with a single refined accent color.
- **Light, clean, premium aesthetic.** Generous whitespace. Every page should feel hand-designed.
- Framer Motion for intentional micro-animations (card hover lifts, staggered grid reveals, filter transitions).
- Tailwind CSS 4 utility classes as primary styling. CSS variables for theme tokens in `globals.css`.

## Stripe Webhook Implementation

```typescript
// ALWAYS verify webhook signature
const sig = request.headers.get("stripe-signature")!;
const event = stripe.webhooks.constructEvent(body, sig, WEBHOOK_SECRET);
```

- Always return 200 to Stripe (even on error), log failures for debugging
- Include `userId`, `templateSlug`, `planType` in checkout session metadata
- Handle: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`

## Git Workflow

- `main` — production
- `dev` — staging
- `feature/[name]` — feature branches
- Update `CHANGELOG.md` when merging features
- Update `DEVELOPMENT_PHASES.md` task statuses as work progresses
