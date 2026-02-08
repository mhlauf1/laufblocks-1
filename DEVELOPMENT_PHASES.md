# Lauf Blocks — Development Phases

> **Last Updated:** 2026-02-08
> **Current Phase:** Phase 3 Complete — Product Experience (Sanity CMS, browse/detail pages, dashboard all built; ISR caching remaining)
> **Target MVP Launch:** ~2-3 weeks from start

---

## Phase 0: Planning & Setup _(Partial — code scaffolding complete, external services pending)_

**Duration:** 1 day
**Goal:** Finalize specs, set up repository, configure services

### Tasks

- [x] Finalize project specification documents
- [x] Create GitHub repository (`lauf-blocks`)
- [x] Initialize Next.js 16 project with TypeScript + Tailwind CSS 4
- [x] Configure `.mcp.json` with next-devtools-mcp and Stripe MCP
- [x] Create `.env.example` with all 18 environment variables documented
- [x] Create `PRODUCTION_CHECKLIST.md` with full launch checklist
- [x] Push initial commit with all spec documents
- [ ] Set up Vercel project and connect to GitHub
- [ ] Create Stripe account (or configure existing) with test mode
- [x] Create Sanity project and dataset
- [ ] Set up Cloudflare R2 bucket
- [ ] Set up Resend account for transactional email
- [ ] Create `.env.local` with all environment variables populated
- [ ] Configure Google OAuth credentials (Google Cloud Console)
- [ ] Configure GitHub OAuth credentials (GitHub Developer Settings)

### Deliverables

- ~~Repository with project scaffolding~~ ✅
- All external services configured _(pending)_
- Environment variables documented ✅ and set _(pending `.env.local`)_

---

## Phase 1: Foundation _(Code Complete)_

**Duration:** 3-4 days
**Goal:** Core infrastructure — database, auth, project structure

### Tasks

#### Database & ORM

- [x] Initialize Prisma 7 with `prisma.config.ts`
- [x] Write Prisma schema (User, Account, Session, VerificationToken, Purchase, Subscription, Download)
- [ ] Set up Vercel Postgres (or Neon) and configure `DATABASE_URL`
- [ ] Run initial migration
- [x] Create Prisma client singleton (`src/lib/prisma.ts`)
- [ ] Verify Prisma Studio works with the database

#### Authentication

- [x] Install and configure Auth.js v5 (`next-auth@beta`)
- [x] Set up `src/auth.ts` with all 4 providers:
  - [x] Email/password (Credentials)
  - [x] Magic link (Email via Resend)
  - [x] Google OAuth
  - [x] GitHub OAuth
- [x] Configure `@auth/prisma-adapter`
- [x] Create auth API route (`/api/auth/[...nextauth]/route.ts`)
- [x] Build sign-in page with all 4 methods
- [x] Build sign-up page
- [x] Build email verification page
- [x] Build auth error page
- [x] Set up `proxy.ts` for route protection (dashboard routes)
- [x] Add user menu component (avatar, sign out)
- [ ] Test all 4 auth flows end-to-end (requires DATABASE_URL + env vars)

#### Project Structure

- [x] Set up route groups: `(marketing)`, `(auth)`, `(dashboard)`
- [x] Create root layout with font loading and theme
- [x] Create marketing layout (header + footer)
- [x] Create auth layout (minimal centered)
- [x] Create dashboard layout (sidebar)
- [x] Set up path aliases (`@/` → `src/`)
- [x] Configure Tailwind CSS 4 with custom theme tokens

### Deliverables

- Working auth system with all 4 providers
- Database schema deployed and verified
- Clean project structure with route groups
- Protected routes working via proxy.ts

---

## Phase 2: Payments & Commerce _(Code Complete)_

**Duration:** 2-3 days
**Goal:** Stripe integration, entitlement system, download pipeline

### Tasks

#### Stripe Setup

- [ ] Create Stripe products and prices:
  - [ ] Monthly subscription product + recurring price
  - [ ] Lifetime all-access product + one-time price
  - [ ] 2-3 test individual template products + one-time prices
- [x] Install and configure Stripe SDK (`src/lib/stripe.ts`)
- [x] Implement Stripe Customer creation (on first purchase, link to User)

#### Checkout

- [x] Build checkout session creation API route (`/api/checkout`)
- [x] Handle 3 checkout types:
  - [x] Individual template purchase
  - [x] Monthly subscription
  - [x] Lifetime all-access
- [x] Include metadata (userId, templateSlug, planType) in session
- [x] Build checkout success page with session verification
- [ ] Build "Buy" button component
- [ ] Build pricing cards component

#### Webhooks

- [x] Build webhook handler (`/api/webhooks/stripe/route.ts`)
- [x] Implement signature verification
- [x] Handle `checkout.session.completed`:
  - [x] Individual → create Purchase record (with `updatesUntil` = +1 year)
  - [x] Monthly → create Subscription record (ACTIVE, MONTHLY)
  - [x] Lifetime → create Subscription record (ACTIVE, LIFETIME)
- [x] Handle `customer.subscription.updated` → update status + period
- [x] Handle `customer.subscription.deleted` → set CANCELED
- [x] Handle `invoice.payment_failed` → set PAST_DUE
- [ ] Test all webhook events using Stripe CLI (`stripe listen --forward-to`)

#### Entitlements

- [x] Build entitlement check function (`src/lib/entitlements.ts`)
- [x] Implement access cascade logic:
  1. Lifetime? → grant
  2. Active monthly? → grant
  3. Individual purchase? → grant
  4. Free template? → grant (auth required)
  5. Else → deny
- [ ] Integrate entitlement checks into template detail page (show "Buy" vs "Download")

#### Stripe Customer Portal

- [x] Build portal session creation route (`/api/portal`)
- [ ] Add "Manage Subscription" link in dashboard

#### File Delivery

- [x] Set up Cloudflare R2 client (`src/lib/r2.ts`)
- [x] Implement presigned URL generation (5-min expiry)
- [x] Build gated download endpoint (`/api/download/[slug]/route.ts`)
- [x] Enforce entitlement check on download
- [x] Log downloads to database
- [ ] Upload 2-3 test template zips to R2
- [ ] Test full purchase → download flow

### Deliverables

- Complete payment pipeline (checkout → webhook → database)
- Working entitlement system
- Gated download with presigned URLs
- Stripe Customer Portal integration
- All 3 pricing tiers functional

---

## Phase 3: Product Experience _(Code Complete)_

**Duration:** 3-4 days
**Goal:** Sanity CMS, template browse/detail pages, user dashboard

### Tasks

#### Sanity Setup

- [x] Initialize Sanity Studio (embedded at /studio)
- [x] Define schemas:
  - [x] Template document (19 fields, 6 groups)
  - [x] Industry document (4 fields)
  - [x] AI Prompt object type (6 fields)
  - [x] Block Content type (portable text)
- [x] Create Sanity client (`src/sanity/lib/client.ts`)
- [x] Write GROQ queries (`src/sanity/lib/queries.ts`):
  - [x] All published templates (with filters)
  - [x] Single template by slug
  - [x] Templates by type
  - [x] Templates by industry
  - [x] Featured templates (for homepage)
- [x] Populate Sanity with seed data:
  - [x] 5 industries (Fitness, SaaS, Agency, Professional Services, E-commerce)
  - [x] 5 template entries with full content
  - [x] AI prompts for each template (2-3 per template)

#### Browse Page (`/templates`)

- [x] Build template grid component (responsive, card-based)
- [x] Build template card component:
  - [x] Thumbnail image
  - [x] Title + short description
  - [x] Type badge (component / section / page / full-stack)
  - [x] Price or "Free" tag
  - [x] Industry tags
- [x] Build filter bar:
  - [x] Type tabs (All, Components, Sections, Pages, Full-Stack)
  - [x] Industry dropdown/tag filter
- [x] Implement filtering with URL search params (shareable filter state)
- [x] Add staggered fade-in animation for grid items
- [ ] ISR caching (60-second revalidation)

#### Detail Page (`/templates/[slug]`)

- [x] Build hero section (large screenshot or carousel)
- [x] Build description section (rich text from Sanity)
- [x] Build tech stack display
- [x] Build screenshot gallery with lightbox
- [x] Build AI prompts preview section:
  - [x] Show prompt titles and descriptions
  - [x] Indicate difficulty levels
  - [x] Show which tool each prompt works with
  - [x] Gated: full prompt text only visible after purchase
- [x] Build "What's Included" section
- [x] Build pricing/CTA section:
  - [x] Dynamic based on user entitlement state
  - [x] "Buy" / "Subscribe" / "Download" / "Sign in to purchase"
- [x] Build setup time and file size metadata display
- [ ] ISR for Sanity content, dynamic for purchase state

#### User Dashboard (`/dashboard`)

- [x] Build dashboard overview page:
  - [x] Subscription status card (plan type, renewal date, or "no subscription")
  - [x] Quick stats (templates owned, downloads this month)
- [x] Build purchased templates grid:
  - [x] All templates user has access to (purchases + subscription)
  - [x] Download button per template
  - [x] "Updates until" date for individual purchases
- [x] Build download history table
- [x] Build subscription management section:
  - [x] Current plan display
  - [ ] "Manage Subscription" → Stripe Portal
  - [x] Upgrade prompts (individual → monthly, monthly → lifetime)

### Deliverables

- Fully functional Sanity CMS with content schema
- Template browse page with filtering
- Template detail page with purchase integration
- User dashboard with download access
- Seed content loaded

---

## Phase 4: Homepage & Polish

**Duration:** 2-3 days
**Goal:** Marketing homepage, visual polish, responsive design, testing

### Tasks

#### Homepage (`/`)

- [x] Basic hero section with headline, subheadline, CTA buttons _(placeholder, built in Phase 1)_
- [ ] Upgrade hero with animated element or illustration (not stock)
- [ ] Add social proof element (download count, testimonial)
- [ ] Build featured templates section (3-4 hand-picked templates)
- [ ] Build "How It Works" section:
  - [ ] Browse → Purchase → Download → Customize with AI
- [ ] Build pricing comparison section (3 tiers side by side)
- [ ] Build "What's Different" section (the AI prompt differentiator)
- [x] Build footer with links _(built in Phase 1)_
- [ ] Add newsletter signup placeholder to footer

#### Pricing Page (`/pricing`)

- [ ] Build full pricing comparison with feature matrix
- [ ] FAQ section
- [ ] CTA buttons linking to checkout

#### Visual Polish

- [x] Select and implement distinctive font pairing via `next/font` _(Fraunces + Sora + JetBrains Mono)_
- [x] Define final color palette (CSS variables) _(warm neutrals, #faf9f7 bg, #c2410c accent)_
- [x] Ensure consistent spacing system across all pages _(fluid clamp() tokens)_
- [ ] Implement all micro-animations:
  - [ ] Card hover states
  - [ ] Page load staggered reveals
  - [ ] Filter transition effects
  - [ ] Button state transitions (idle → loading → success)
  - [ ] Smooth scroll-triggered reveals
- [ ] Add background textures / gradient meshes where appropriate

#### Responsive Design

- [ ] Test and fix all pages at breakpoints: 320px, 768px, 1024px, 1440px
- [x] Mobile navigation (hamburger menu) _(built in Phase 1)_
- [ ] Touch-friendly interactions
- [ ] Mobile-optimized template cards

#### Testing

- [ ] Full purchase flow: sign up → browse → buy individual → download
- [ ] Full subscription flow: subscribe monthly → access all → download → cancel → lose access
- [ ] Lifetime flow: buy lifetime → access all → verify no expiry
- [ ] Free template flow: sign up → download free template
- [ ] Failed payment handling
- [ ] Re-subscription after cancellation
- [ ] All 4 auth methods
- [ ] Webhook reliability (use Stripe CLI)
- [ ] Mobile responsiveness across all pages
- [ ] Lighthouse performance audit (target 90+ on all metrics)
- [ ] Accessibility audit (keyboard navigation, screen reader basics)

### Deliverables

- Production-ready homepage
- Pricing page
- All visual polish complete
- Responsive across all device sizes
- Full end-to-end testing passed

---

## Phase 5: Content & Launch

**Duration:** 2 days
**Goal:** Load real templates, final checks, deploy to production, launch

### Tasks

#### Content Loading

- [ ] Package 3-5 real templates from existing client work:
  - [ ] At least 1 free template (lead magnet)
  - [ ] At least 1 full-stack template (highest value)
  - [ ] Mix of types (component, page, full-stack)
- [ ] Write AI prompts for each template (3-5 prompts per template)
- [ ] Create Sanity entries with full marketing content:
  - [ ] Professional screenshots
  - [ ] Detailed descriptions
  - [ ] Tech stack tags
  - [ ] Setup time estimates
- [ ] Create corresponding Stripe products and prices
- [ ] Upload all template zips to R2

#### Pre-Launch

- [ ] Configure production environment variables on Vercel
- [ ] Set up Stripe production mode (switch from test keys)
- [ ] Configure webhook endpoint in Stripe production dashboard
- [ ] Set up custom domain `blocks.lauf.co` on Vercel
- [ ] Run through `PRODUCTION_CHECKLIST.md`

#### Launch

- [ ] Deploy to production
- [ ] Verify all flows work with real Stripe payments
- [ ] Create launch build-in-public content (see `CONTENT_STRATEGY.md`)
- [ ] Post launch announcement on Twitter/X, Instagram, lauf.co blog

### Deliverables

- Live production site at `blocks.lauf.co`
- Real templates available for purchase
- Launch content published

---

## Future Phases (Post-Launch)

### Phase 6: Growth & Optimization

- [ ] Analytics dashboard (Vercel Analytics, custom metrics)
- [ ] Email notifications (purchase confirmation, subscription renewal reminders)
- [ ] Newsletter integration for lead capture
- [ ] SEO optimization (meta tags, structured data, sitemap)
- [ ] Review/testimonial system
- [ ] Search functionality (beyond filtering)

### Phase 7: Automation & Scale

- [ ] Automated Stripe product creation from Sanity (webhook on publish)
- [ ] Template update notification system
- [ ] 1-year update expiry enforcement
- [ ] Affiliate/referral system
- [ ] Bundle pricing
- [ ] Template collections/playlists

### Phase 8: Community

- [ ] User profiles
- [ ] Template ratings and reviews
- [ ] Community showcase (sites built with Lauf Blocks templates)
- [ ] Guest template creators (Stripe Connect for revenue sharing)
