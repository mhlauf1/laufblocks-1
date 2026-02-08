# Lauf Blocks — Architecture

> **Version:** 0.4.0
> **Last Updated:** 2026-02-08
> **Status:** Phase 3 Complete (Product Experience)

---

## System Architecture

### High-Level Overview

Lauf Blocks is a Next.js 16 application with a split data strategy:

- **Sanity v3** → Product catalog (editorial content, marketing, prompts)
- **PostgreSQL + Prisma 7** → Commerce engine (users, purchases, subscriptions, access control)
- **Stripe** → Payment processing (checkout, subscriptions, webhooks)
- **Cloudflare R2** → File storage and delivery (template zips via presigned URLs)
- **Auth.js v5** → Authentication (4 providers, database sessions)

### Request Flow Patterns

#### Public Page Load (Template Browse)

```
Browser → Vercel Edge → Next.js Server Component
  → GROQ query to Sanity (ISR/cached) → Template list
  → Return static HTML with template cards
```

#### Authenticated Page Load (Dashboard)

```
Browser → Vercel Edge → proxy.ts (session check)
  → Next.js Server Component
  → Prisma query to Postgres (purchases, subscription status)
  → Sanity query for template metadata
  → Merge and return
```

#### Template Detail Page

```
Browser → Next.js Server Component
  → Sanity: marketing content (ISR, cached)
  → Postgres: user entitlement state (dynamic, server action)
  → Render: static content + dynamic purchase CTA
```

#### Purchase Flow

```
Browser → "Buy" click → Server Action
  → Create Stripe Checkout Session (with template metadata)
  → Redirect to Stripe hosted checkout
  → Stripe processes payment
  → Stripe fires webhook to /api/webhooks/stripe
  → Webhook handler: validate signature, create Purchase/Subscription record
  → Stripe redirects user to /checkout/success
  → Success page: verify session, show confirmation
```

#### Download Flow

```
Browser → "Download" click → Server Action
  → Check auth (session required)
  → Check entitlement (see cascade in SPEC.md)
  → If authorized: generate R2 presigned URL (5-min expiry)
  → Log download in Postgres
  → Redirect to presigned URL
  → R2 serves file directly to browser (no Vercel function egress)
```

---

## Directory Structure

Files marked with ✅ exist. Files marked with 📋 are planned for future phases.

```
lauf-blocks/
├── .mcp.json                    # ✅ MCP server configs for Claude Code
├── .env.example                 # ✅ All 20 env vars with placeholders
├── CLAUDE.md                    # ✅ Claude Code project instructions
├── SPEC.md                      # ✅ Full project specification
├── ARCHITECTURE.md              # ✅ This file
├── CHANGELOG.md                 # ✅ Version history
├── PRODUCTION_CHECKLIST.md      # ✅ Launch readiness checklist
├── DEVELOPMENT_PHASES.md        # ✅ Phased build plan
├── CONTENT_STRATEGY.md          # ✅ Build-in-public content plan
│
├── sanity.config.ts             # ✅ Sanity Studio config (structureTool + visionTool)
├── sanity.cli.ts                # ✅ Sanity CLI config (projectId, dataset)
├── prisma.config.ts             # ✅ Prisma 7 datasource config (project root)
├── proxy.ts                     # ✅ Next.js 16 proxy (replaces middleware)
├── next.config.ts               # ✅ Next.js config (+ cdn.sanity.io image patterns)
├── tsconfig.json                # ✅ TypeScript config (@/ → src/)
├── package.json                 # ✅ Dependencies and scripts
│
├── prisma/
│   ├── schema.prisma            # ✅ 7 models, 2 enums (PostgreSQL)
│   └── migrations/              # 📋 Created by `prisma migrate dev`
│
├── src/
│   ├── auth.ts                  # ✅ Auth.js v5 config (4 providers)
│   │
│   ├── sanity/
│   │   ├── schema-types/
│   │   │   ├── index.ts         # ✅ Barrel export (schemaTypes array)
│   │   │   ├── documents/
│   │   │   │   ├── template.ts  # ✅ Template schema (19 fields, 6 groups)
│   │   │   │   └── industry.ts  # ✅ Industry schema (4 fields)
│   │   │   └── objects/
│   │   │       ├── ai-prompt.ts # ✅ AI Prompt object (6 fields)
│   │   │       └── block-content.ts # ✅ Portable text definition
│   │   └── lib/
│   │       ├── client.ts        # ✅ Sanity client (next-sanity, stega-ready)
│   │       ├── image.ts         # ✅ urlFor() image URL builder
│   │       └── queries.ts       # ✅ 8 GROQ queries with shared fragments
│   │
│   ├── app/
│   │   ├── layout.tsx           # ✅ Root layout (fonts, metadata)
│   │   ├── globals.css          # ✅ Design tokens + Tailwind 4 @theme
│   │   ├── not-found.tsx        # ✅ Custom 404
│   │   │
│   │   ├── studio/
│   │   │   └── [[...tool]]/
│   │   │       └── page.tsx     # ✅ Embedded Sanity Studio (NextStudio)
│   │   │
│   │   ├── (marketing)/         # ✅ Public pages group
│   │   │   ├── layout.tsx       # ✅ Header + Footer wrapper
│   │   │   ├── page.tsx         # ✅ Homepage (placeholder hero)
│   │   │   ├── pricing/
│   │   │   │   └── page.tsx     # ✅ Pricing (placeholder)
│   │   │   └── templates/
│   │   │       ├── page.tsx     # ✅ Browse with filtering + grid
│   │   │       └── [slug]/
│   │   │           └── page.tsx # ✅ Template detail (full layout)
│   │   │
│   │   ├── (auth)/              # ✅ Auth pages group
│   │   │   ├── layout.tsx       # ✅ Minimal centered layout
│   │   │   └── auth/
│   │   │       ├── sign-in/
│   │   │       │   └── page.tsx # ✅ Sign-in with form
│   │   │       ├── sign-up/
│   │   │       │   └── page.tsx # ✅ Sign-up with form
│   │   │       ├── verify/
│   │   │       │   └── page.tsx # ✅ Email verification
│   │   │       └── error/
│   │   │           └── page.tsx # ✅ Auth error page
│   │   │
│   │   ├── (dashboard)/         # ✅ Protected pages group
│   │   │   ├── layout.tsx       # ✅ Sidebar + content layout
│   │   │   └── dashboard/
│   │   │       ├── page.tsx     # ✅ Overview (stats, actions, upgrade)
│   │   │       └── downloads/
│   │   │           └── page.tsx # ✅ Downloads (purchases + history)
│   │   │
│   │   ├── checkout/
│   │   │   └── success/
│   │   │       └── page.tsx     # ✅ Checkout success with session verification
│   │   │
│   │   └── api/
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts # ✅ Auth.js API route
│   │       ├── webhooks/
│   │       │   └── stripe/
│   │       │       └── route.ts # ✅ Stripe webhook handler (4 events)
│   │       ├── checkout/
│   │       │   └── route.ts     # ✅ Checkout session creation (3 tiers)
│   │       ├── portal/
│   │       │   └── route.ts     # ✅ Stripe Customer Portal session
│   │       └── download/
│   │           └── [slug]/
│   │               └── route.ts # ✅ Gated download (entitlement + rate limit)
│   │
│   ├── actions/
│   │   ├── auth.ts              # ✅ signUp, signIn, magicLink actions
│   │   ├── checkout.ts          # ✅ createCheckoutSession action
│   │   ├── download.ts          # ✅ initiateDownload action
│   │   └── portal.ts            # ✅ redirectToPortal action
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── header.tsx       # ✅ Session-aware header
│   │   │   ├── footer.tsx       # ✅ Footer with attribution
│   │   │   ├── nav.tsx          # ✅ Desktop navigation
│   │   │   └── mobile-nav.tsx   # ✅ Hamburger menu (client)
│   │   ├── auth/
│   │   │   ├── sign-in-form.tsx # ✅ Credentials + magic link toggle
│   │   │   ├── sign-up-form.tsx # ✅ Registration form
│   │   │   ├── oauth-buttons.tsx# ✅ Google + GitHub buttons
│   │   │   └── user-menu.tsx    # ✅ Avatar dropdown
│   │   ├── templates/
│   │   │   ├── template-card.tsx# ✅ Card with Framer Motion animation
│   │   │   ├── template-grid.tsx# ✅ Responsive 3-col grid
│   │   │   ├── filter-bar.tsx   # ✅ Type tabs + industry dropdown
│   │   │   ├── prompt-list.tsx  # ✅ Expandable prompts (gated)
│   │   │   └── template-cta.tsx # ✅ Buy/download CTA (entitlement-aware)
│   │   ├── dashboard/
│   │   │   └── download-button.tsx # ✅ Download trigger (client)
│   │   ├── ui/                  # 📋 Phase 4: Shared UI primitives
│   │   └── checkout/            # 📋 Phase 4: Pricing cards
│   │
│   ├── lib/
│   │   ├── prisma.ts            # ✅ Lazy Proxy-based singleton
│   │   ├── auth-utils.ts        # ✅ hashPassword, getCurrentUser
│   │   ├── utils.ts             # ✅ cn() utility (clsx + tailwind-merge)
│   │   ├── stripe.ts            # ✅ Stripe SDK lazy singleton
│   │   ├── r2.ts                # ✅ R2 client + presigned URLs
│   │   ├── entitlements.ts      # ✅ 5-step access cascade
│   │   └── rate-limit.ts        # ✅ In-memory sliding window limiter
│   │
│   └── types/
│       └── index.ts             # ✅ Prisma + entitlement type re-exports
│
└── public/
    └── images/                  # 📋 Phase 5: Template screenshots
```

---

## Key Architectural Decisions

### 1. Sanity + Postgres Split (Not Sanity-Only)

**Decision:** Use Sanity for editorial content and Postgres for transactional data.

**Rationale:** Sanity is excellent for content management but not designed for access control, financial records, or relational queries across users and purchases. Postgres gives us ACID transactions for payments, efficient relational queries for entitlement checks, and a proven foundation for auth (via Auth.js adapter).

**Bridge:** Template `slug` is the shared key between Sanity documents and Postgres records.

### 2. Stripe Checkout (Not Stripe Elements)

**Decision:** Use Stripe's hosted Checkout page, not embedded Elements.

**Rationale:** Checkout handles PCI compliance, mobile optimization, multiple payment methods, and localization. At this stage, the slight loss of UI control is worth the massive reduction in liability and development time. Can migrate to Elements later if needed.

### 3. Cloudflare R2 + Presigned URLs (Not Vercel Blob)

**Decision:** Store template files in R2 and serve via presigned URLs.

**Rationale:** R2 has zero egress fees, which matters when serving zip file downloads. Presigned URLs expire quickly (5 min), prevent URL sharing, and offload file transfer from Vercel functions. The S3-compatible API means standard AWS SDK tooling works.

### 4. Auth.js v5 Database Sessions (Not JWT)

**Decision:** Use database sessions via Prisma adapter, not JWT sessions.

**Rationale:** Database sessions allow immediate session revocation (important when subscriptions are canceled), server-side session queries without token parsing, and straightforward integration with the existing Prisma/Postgres stack.

### 5. Next.js 16 proxy.ts (Not legacy middleware)

**Decision:** Use `proxy.ts` for route protection.

**Rationale:** Next.js 16 replaces `middleware.ts` with `proxy.ts` running on Node.js runtime (not Edge). This gives access to full Node.js APIs and eliminates Edge runtime limitations. Same functionality, clearer naming, better runtime support.

### 6. Route Groups for Layout Isolation

**Decision:** Use Next.js route groups: `(marketing)`, `(auth)`, `(dashboard)`.

**Rationale:** Each group gets its own layout. Marketing pages get the full header/footer with navigation. Auth pages get a minimal centered layout. Dashboard pages get a sidebar layout. No conditional rendering needed.

---

## Performance Considerations

### Caching Strategy

| Content                                  | Strategy                              | TTL         |
| ---------------------------------------- | ------------------------------------- | ----------- |
| Template browse page                     | ISR (Incremental Static Regeneration) | 60 seconds  |
| Template detail page (marketing content) | ISR                                   | 60 seconds  |
| Template detail page (purchase state)    | Dynamic, server action                | No cache    |
| Homepage                                 | ISR                                   | 300 seconds |
| User dashboard                           | Dynamic                               | No cache    |
| Sanity images                            | Sanity CDN                            | Long-lived  |
| Download URLs                            | Presigned, 5-min expiry               | None        |

### Next.js 16 Cache Components

Leverage Cache Components where static content and dynamic content coexist on the same page:

- Template detail page: cache the Sanity content, dynamically render the purchase CTA
- Browse page: cache the template grid, dynamically render auth state in header

### Image Optimization

- Use `next/image` for all template screenshots and thumbnails
- Sanity image URLs with width/height params for responsive sizing
- WebP format via Sanity's image transformation pipeline
- Lazy loading for below-fold images

---

## Security

### Webhook Verification

Every Stripe webhook request must be verified using the webhook signing secret before processing. Reject unverified requests with 400.

### Rate Limiting

- Download endpoint: max 10 downloads per user per hour
- Checkout creation: max 5 per user per minute
- Auth attempts: handled by Auth.js built-in rate limiting

### CORS & CSP

- Strict Content Security Policy headers
- CORS restricted to `blocks.lauf.co` origin
- Stripe.js loaded from `js.stripe.com` (whitelisted in CSP)

### Input Validation

- All API route inputs validated with Zod schemas
- Sanity content treated as untrusted (sanitize rich text output)
- Prisma parameterized queries (SQL injection protection built-in)
