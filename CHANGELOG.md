# Lauf Blocks — Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Remaining to Go Live

**Immediate (required for local dev):**
- Set up PostgreSQL instance and configure `DATABASE_URL`
- Create `.env.local` from `.env.example` with valid credentials
- Run `npx prisma migrate dev --name init` to create database tables
- Configure Google OAuth and GitHub OAuth credentials
- Configure Resend for magic link emails
- Generate `AUTH_SECRET` with `npx auth secret`

**Phase 2 — Runtime Testing (code complete, needs Stripe test keys + R2):**
- Create Stripe products and prices (test mode)
- Set up Cloudflare R2 bucket and upload test template zips
- Test webhook events via `stripe listen --forward-to`
- Build "Buy" button and pricing card components (UI, Phase 3)
- Add "Manage Subscription" link in dashboard (UI, Phase 3)

**Phase 3 — Product Experience:**
- Sanity Studio setup with Template, Industry, AI Prompt schemas
- Sanity client + GROQ queries
- Template browse page with filtering and grid
- Template detail page with screenshots, prompts preview, purchase CTA
- User dashboard with purchased templates, subscription status, download history
- Seed content (3-5 templates, industries, AI prompts)

**Phase 4 — Homepage & Polish:**
- Full homepage (hero, featured templates, how it works, pricing comparison)
- Pricing page with feature matrix and FAQ
- Framer Motion animations (card hover, staggered reveals, scroll-triggered)
- Responsive testing at all breakpoints
- End-to-end testing of all purchase and auth flows

**Phase 5 — Content & Launch:**
- Package real templates with AI prompts
- Production environment setup on Vercel
- Stripe production mode
- DNS configuration for `blocks.lauf.co`
- Run through `PRODUCTION_CHECKLIST.md`

---

## [0.3.0] — 2026-02-08

### Added

#### Payments & Commerce (Phase 2)
- Stripe SDK integration with lazy-initialized singleton (`src/lib/stripe.ts`)
- `getOrCreateStripeCustomer()` helper — creates Stripe customer on first purchase, persists ID to User
- Checkout API route (`/api/checkout`) supporting 3 modes: individual (payment), monthly (subscription), lifetime (payment)
- Stripe webhook handler (`/api/webhooks/stripe/route.ts`) with signature verification and 4 event handlers:
  - `checkout.session.completed` → creates Purchase or Subscription records
  - `customer.subscription.updated` → syncs status and period dates
  - `customer.subscription.deleted` → sets CANCELED
  - `invoice.payment_failed` → sets PAST_DUE
- Idempotent webhook processing via Prisma unique constraint catch (duplicate events return 200)
- Entitlement system (`src/lib/entitlements.ts`) with 5-step access cascade: lifetime → monthly → purchase → free → deny
- `getUserEntitlementSummary()` for dashboard display
- Cloudflare R2 client (`src/lib/r2.ts`) with presigned URL generation (5-min expiry) and file existence check
- Gated download route (`/api/download/[slug]`) with entitlement check, dual rate limiting, audit logging, and presigned URL redirect
- In-memory sliding window rate limiter (`src/lib/rate-limit.ts`): 10 downloads/user/hour, 5 checkouts/user/minute
- DB fallback rate limit on downloads (counts records in last hour) for cold-start resilience
- Stripe Customer Portal route (`/api/portal`) for subscription management
- Zod 4 validation schemas for checkout inputs, download requests, and webhook metadata parsing
- Server actions: `createCheckoutSession()`, `initiateDownload()`, `redirectToPortal()`
- Enhanced checkout success page — retrieves Stripe session to show plan-specific confirmation and receipt email notice

### Changed
- Checkout success page now accepts `session_id` search param for contextual messaging
- `src/types/index.ts` now re-exports `EntitlementResult`, `EntitlementSummary`, and all action state types

### Dependencies Added
- `stripe` (Stripe SDK, API version `2026-01-28.clover`)
- `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` (Cloudflare R2 via S3-compatible API)

---

## [0.2.0] — 2026-02-08

### Added

#### Project Structure
- Migrated to `src/` directory structure with `@/` path alias → `./src/*`
- Route groups: `(marketing)`, `(auth)`, `(dashboard)` with isolated layouts
- 13 routes registered: `/`, `/templates`, `/templates/[slug]`, `/pricing`, `/auth/sign-in`, `/auth/sign-up`, `/auth/verify`, `/auth/error`, `/dashboard`, `/dashboard/downloads`, `/checkout/success`, `/api/auth/[...nextauth]`, custom 404

#### Design System
- Font stack: Fraunces (heading), Sora (body), JetBrains Mono (code) via `next/font/google`
- Warm neutral color palette: `#faf9f7` background, `#1c1917` foreground, `#c2410c` accent
- Fluid typography scale with CSS `clamp()` (display, heading, subheading)
- Spacing, radius, and layout tokens in CSS custom properties
- Tailwind CSS 4 theme bridge via `@theme inline` block in `globals.css`

#### Layout Components
- Header with navigation, session-aware auth state (Sign In link or UserMenu)
- Footer with Lauf Studio attribution
- Desktop navigation with route links
- Mobile navigation with hamburger toggle (client component)
- Marketing layout (header + main + footer)
- Auth layout (centered card, minimal)
- Dashboard layout (sidebar + content area)

#### Database (Prisma 7)
- Full schema: User, Account, Session, VerificationToken, Purchase, Subscription, Download
- Enums: PlanType (MONTHLY, LIFETIME), SubStatus (ACTIVE, PAST_DUE, CANCELED, EXPIRED)
- `prisma.config.ts` for Prisma 7 datasource configuration
- Lazy-initialized PrismaClient singleton (builds without `DATABASE_URL`)
- Type re-exports in `src/types/index.ts`

#### Authentication (Auth.js v5)
- `src/auth.ts` with 4 providers: Credentials (bcrypt), Resend (magic link), Google OAuth, GitHub OAuth
- `@auth/prisma-adapter` for database sessions
- API route at `/api/auth/[...nextauth]`
- `proxy.ts` route protection: `/dashboard/*` requires auth, `/auth/*` redirects if signed in
- Server actions: `signUpAction`, `signInWithCredentials`, `signInWithMagicLink` (Zod 4 validated)
- Sign-in form with credentials/magic-link toggle + OAuth buttons
- Sign-up form with name/email/password + OAuth buttons
- UserMenu dropdown (avatar initial, dashboard link, sign out)
- Auth error page with error code mapping
- Email verification placeholder page

#### Utilities
- `cn()` utility (clsx + tailwind-merge)
- `hashPassword()` and `getCurrentUser()` auth helpers

#### Documentation
- `.env.example` with all 18 environment variables
- `PRODUCTION_CHECKLIST.md` with full launch readiness checklist
- Fixed all `PROJECT_SPEC.md` → `SPEC.md` references across docs
- Updated `pnpm` → `npm` in README and SPEC

### Changed
- Renamed `mcp.json` → `.mcp.json`
- `.gitignore` now allows `.env.example` to be committed
- Package manager standardized to npm (was pnpm in docs)

### Removed
- Boilerplate Create Next App content (Geist fonts, example page, 5 SVGs from `public/`)
- Dark mode CSS (project uses light-only design per SPEC)

### Dependencies Added
- `@prisma/client` (7.3.0), `prisma` (7.3.0, dev)
- `next-auth@beta` (5.0.0-beta.30), `@auth/prisma-adapter`
- `bcryptjs`, `@types/bcryptjs`
- `zod` (4.3.6)
- `framer-motion`, `clsx`, `tailwind-merge`

---

## [0.1.0] — 2025-02-08

### Added

- Project inception
- Complete project specification (`SPEC.md`)
- System architecture documentation (`ARCHITECTURE.md`)
- Phased development plan (`DEVELOPMENT_PHASES.md`)
- Claude Code configuration (`CLAUDE.md`)
- Production readiness checklist (`PRODUCTION_CHECKLIST.md`)
- Build-in-public content strategy (`CONTENT_STRATEGY.md`)
- MCP server configuration (`.mcp.json`)

### Decisions Made

- Tech stack finalized: Next.js 16, Sanity v3, Prisma 7, Auth.js v5, Stripe, R2
- Pricing model: individual purchases + monthly subscription + lifetime all-access
- Design direction: light/clean theme, warm neutrals, micro-animations
- Domain: `blocks.lauf.co`
- Primary audience: developers + non-technical founders equally
- Delivery model: downloadable zip files with AI prompts included
- Auth methods: email/password, magic link, Google OAuth, GitHub OAuth
- Cancellation policy: lose access to everything on monthly cancellation

---

<!--
## [X.Y.Z] — YYYY-MM-DD

### Added
- New features

### Changed
- Changes to existing features

### Deprecated
- Features that will be removed in future

### Removed
- Features that were removed

### Fixed
- Bug fixes

### Security
- Security-related changes
-->
