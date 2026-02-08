# Lauf Blocks — Project Specification

> **Version:** 0.1.0
> **Last Updated:** 2025-02-08
> **Author:** Michael Laufersweiler
> **Status:** Pre-Development

---

## 1. Product Overview

**Lauf Blocks** is a premium template marketplace built and operated by Lauf Studio (lauf.co). It sells high-quality, hand-crafted web templates ranging from individual React/Next.js components to fully built-out full-stack Next.js + Sanity projects.

### Core Differentiator

Every template ships with **pre-written AI customization prompts** — Claude Code and Cursor-ready instructions that let both developers and non-technical founders modify templates without deep coding knowledge. This makes Lauf Blocks accessible to two audiences simultaneously.

### Revenue Model

| Tier                 | Type      | Description                                                              |
| -------------------- | --------- | ------------------------------------------------------------------------ |
| Individual Purchase  | One-time  | Buy a single template, own it forever                                    |
| Monthly Subscription | Recurring | Access to entire library, billed monthly. Access revoked on cancellation |
| Lifetime All-Access  | One-time  | Permanent access to full library including future additions              |

### Target Audience

- **Developers** who want quality starter templates with modern tech stacks
- **Non-technical founders** and service providers who need professional websites and can customize via AI prompts

---

## 2. Tech Stack

| Layer           | Technology         | Version    | Notes                                                                                       |
| --------------- | ------------------ | ---------- | ------------------------------------------------------------------------------------------- |
| Framework       | Next.js            | 16.1+      | App Router, Turbopack default, `proxy.ts` replaces middleware, Cache Components, React 19.2 |
| Language        | TypeScript         | 5.x        | Strict mode enabled                                                                         |
| CMS             | Sanity             | v3         | Template content, marketing copy, prompt storage                                            |
| Database        | PostgreSQL         | 16+        | Transactional data — users, purchases, subscriptions                                        |
| ORM             | Prisma             | 7.x        | Rust-free client, `prisma.config.ts` for configuration                                      |
| Auth            | Auth.js (NextAuth) | v5         | Email/password, magic link, Google OAuth, GitHub OAuth                                      |
| Payments        | Stripe             | Latest API | Checkout Sessions, Webhooks, Customer Portal                                                |
| File Storage    | Cloudflare R2      | —          | S3-compatible, zero egress fees, presigned URL delivery                                     |
| Styling         | Tailwind CSS       | 4.x        | Utility-first, CSS variables for theming                                                    |
| Animation       | Framer Motion      | Latest     | Micro-interactions, page transitions, scroll-triggered reveals                              |
| Hosting         | Vercel             | —          | Edge network, serverless functions, Postgres (or Neon)                                      |
| Package Manager | npm                | Latest     | Default Node.js package manager                                                             |

### MCP Servers (Claude Code Integration)

These MCP servers should be configured in `.mcp.json` at project root for Claude Code to leverage during development:

```json
{
  "mcpServers": {
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
    },
    "stripe": {
      "url": "https://mcp.stripe.com"
    }
  }
}
```

- **next-devtools-mcp** — Next.js 16 native MCP. Provides runtime diagnostics, error detection, route inspection, and live state queries. Always run `init` tool first when starting a session.
- **Stripe MCP** — Direct integration with Stripe APIs. Create products, prices, checkout sessions, and query the knowledge base for implementation patterns.
- **Prisma MCP** (optional, via VS Code extension) — Schema inspection and query assistance.

---

## 3. Architecture

### System Boundary Diagram

```
┌─────────────────────────────────────────────────────┐
│                    LAUF BLOCKS                       │
│                  (Next.js 16 App)                    │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐ │
│  │ Marketing │  │  Auth    │  │   User Dashboard  │ │
│  │  Pages    │  │  Pages   │  │   (Protected)     │ │
│  └─────┬────┘  └────┬─────┘  └────────┬──────────┘ │
│        │             │                  │            │
│  ┌─────┴─────────────┴──────────────────┴──────────┐│
│  │              API Routes / Server Actions          ││
│  │  • Checkout Sessions                              ││
│  │  • Webhook Handler                                ││
│  │  • Download Endpoint                              ││
│  │  • Entitlement Checks                             ││
│  └──────┬──────────┬────────────────┬───────────────┘│
└─────────┼──────────┼────────────────┼────────────────┘
          │          │                │
    ┌─────▼──┐  ┌───▼────┐   ┌──────▼──────┐
    │ Sanity │  │Postgres│   │   Stripe    │
    │  (CMS) │  │ (Auth, │   │ (Payments)  │
    │        │  │ Purch.)│   │             │
    └────────┘  └────────┘   └─────────────┘
                                    │
                             ┌──────▼──────┐
                             │ Cloudflare  │
                             │     R2      │
                             │  (Files)    │
                             └─────────────┘
```

### Data Ownership Boundaries

**Sanity owns** (editorial, no-code manageable):

- Template marketing content (titles, descriptions, screenshots, feature lists)
- Template categorization (type, industry tags, tech stack tags)
- AI customization prompts (text, targets, difficulty levels)
- Pricing display information
- Site-wide content (homepage copy, FAQ, etc.)

**PostgreSQL owns** (transactional, secure):

- User accounts and auth sessions
- Purchase records (template ID, user ID, Stripe payment intent, amount, timestamp)
- Subscription records (user ID, Stripe subscription ID, plan type, status, period dates)
- Download logs (user ID, template slug, timestamp, IP)
- Stripe customer ID mapping

**Cloudflare R2 owns** (binary assets):

- Template zip files (keyed by slug + version)
- Template version history

**Stripe owns** (payment processing):

- Payment method storage
- Subscription lifecycle management
- Invoice generation and receipt delivery
- Customer Portal (cancellation, payment updates)

### Entitlement Check Logic

Every download request runs through this cascade:

```
1. User has lifetime subscription? → GRANT ACCESS
2. User has active monthly subscription? → GRANT ACCESS
3. User has individual purchase for this template? → GRANT ACCESS
4. Template is free? → GRANT ACCESS (require auth)
5. None of the above → DENY, show pricing
```

---

## 4. Data Models

### 4.1 PostgreSQL Schema (Prisma)

```prisma
model User {
  id              String         @id @default(cuid())
  name            String?
  email           String         @unique
  emailVerified   DateTime?
  image           String?
  hashedPassword  String?
  stripeCustomerId String?       @unique
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  accounts        Account[]
  sessions        Session[]
  purchases       Purchase[]
  subscriptions   Subscription[]
  downloads       Download[]
}

model Account {
  // Auth.js v5 standard fields
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

model Purchase {
  id               String   @id @default(cuid())
  userId           String
  templateSlug     String
  stripePaymentId  String   @unique
  amount           Int      // in cents
  currency         String   @default("usd")
  purchasedAt      DateTime @default(now())
  updatesUntil     DateTime // purchase date + 1 year

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, templateSlug])
  @@index([templateSlug])
}

model Subscription {
  id                    String   @id @default(cuid())
  userId                String
  stripeSubscriptionId  String?  @unique
  stripePaymentId       String?  // for lifetime purchases
  plan                  PlanType
  status                SubStatus
  currentPeriodStart    DateTime?
  currentPeriodEnd      DateTime?
  canceledAt            DateTime?
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model Download {
  id           String   @id @default(cuid())
  userId       String
  templateSlug String
  version      String
  downloadedAt DateTime @default(now())
  ipAddress    String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([templateSlug])
  @@index([userId])
}

enum PlanType {
  MONTHLY
  LIFETIME
}

enum SubStatus {
  ACTIVE
  PAST_DUE
  CANCELED
  EXPIRED
}
```

### 4.2 Sanity Schema (Document Types)

**Template** (core product document):

```typescript
{
  name: 'template',
  type: 'document',
  fields: [
    // Identity
    { name: 'title', type: 'string', validation: required },
    { name: 'slug', type: 'slug', options: { source: 'title' } },
    { name: 'shortDescription', type: 'text', rows: 2 }, // for cards
    { name: 'description', type: 'blockContent' }, // rich text detail page

    // Pricing & Stripe
    { name: 'price', type: 'number' }, // null = free
    { name: 'stripePriceId', type: 'string' },
    { name: 'status', type: 'string', options: {
      list: ['draft', 'published', 'archived', 'free']
    }},

    // Categorization
    { name: 'templateType', type: 'string', options: {
      list: ['component', 'section', 'page', 'full-stack']
    }},
    { name: 'industries', type: 'array', of: [{ type: 'reference', to: [{ type: 'industry' }] }] },
    { name: 'techStack', type: 'array', of: [{ type: 'string' }] },

    // Visual Assets
    { name: 'thumbnail', type: 'image', options: { hotspot: true } },
    { name: 'heroImage', type: 'image', options: { hotspot: true } },
    { name: 'screenshots', type: 'array', of: [{ type: 'image' }] },
    { name: 'previewUrl', type: 'url' },

    // AI Prompts
    { name: 'prompts', type: 'array', of: [{ type: 'aiPrompt' }] },

    // Metadata
    { name: 'version', type: 'string' },
    { name: 'fileSize', type: 'string' },
    { name: 'setupTime', type: 'string' },
    { name: 'features', type: 'array', of: [{ type: 'string' }] },
    { name: 'includes', type: 'array', of: [{ type: 'string' }] },
  ]
}
```

**AI Prompt** (object type, nested in Template):

```typescript
{
  name: 'aiPrompt',
  type: 'object',
  fields: [
    { name: 'title', type: 'string' }, // "Change the color scheme"
    { name: 'description', type: 'text' }, // What this prompt does
    { name: 'promptText', type: 'text', rows: 10 }, // The actual prompt
    { name: 'targetFile', type: 'string' }, // Which file/component it modifies
    { name: 'difficulty', type: 'string', options: {
      list: ['beginner', 'intermediate', 'advanced']
    }},
    { name: 'tool', type: 'string', options: {
      list: ['claude-code', 'cursor', 'any']
    }},
  ]
}
```

**Industry** (reference document):

```typescript
{
  name: 'industry',
  type: 'document',
  fields: [
    { name: 'name', type: 'string' },
    { name: 'slug', type: 'slug', options: { source: 'name' } },
    { name: 'description', type: 'text' },
    { name: 'icon', type: 'string' }, // icon name or emoji
  ]
}
```

---

## 5. Stripe Integration

### Products & Prices

| Product                            | Type            | Price           |
| ---------------------------------- | --------------- | --------------- |
| Individual Template (per template) | One-time        | $29–79 variable |
| Lauf Blocks Monthly                | Recurring/month | $19–29/mo       |
| Lauf Blocks Lifetime               | One-time        | $249–399        |

### Checkout Flow

1. User clicks "Buy" / "Subscribe" / "Get Lifetime"
2. API route creates Stripe Checkout Session with appropriate line items
3. User completes payment on Stripe's hosted checkout page
4. Stripe redirects to `/checkout/success?session_id={CHECKOUT_SESSION_ID}`
5. Webhook fires `checkout.session.completed`
6. Webhook handler creates Purchase or Subscription record in Postgres
7. User can now download / access templates

### Required Webhook Events

| Event                           | Handler Action                                                         |
| ------------------------------- | ---------------------------------------------------------------------- |
| `checkout.session.completed`    | Create Purchase (one-time) or Subscription (recurring/lifetime) record |
| `customer.subscription.updated` | Update subscription status, period dates                               |
| `customer.subscription.deleted` | Set subscription status to CANCELED, revoke access                     |
| `invoice.payment_failed`        | Set subscription status to PAST_DUE                                    |

### Customer Portal

Use Stripe Customer Portal for subscription management (cancellation, payment method updates, invoice history). Generate portal session URL via API and redirect — do NOT build custom cancellation UI.

---

## 6. File Delivery Architecture

### Upload Flow (Admin)

1. Package template into versioned zip file
2. Upload to Cloudflare R2: `templates/{slug}/v{version}.zip`
3. Update Sanity Template document with version number and file size

### Download Flow (User)

1. User clicks "Download" on template detail page
2. API route checks entitlement (see cascade logic above)
3. If authorized: generate presigned R2 URL (expires in 5 minutes)
4. Redirect user to presigned URL for direct download from R2
5. Log download in Postgres (analytics + rate limiting)

### Template Zip Structure

```
template-name/
├── README.md              # Setup instructions, overview
├── prompts/
│   ├── 01-color-scheme.md
│   ├── 02-hero-layout.md
│   ├── 03-add-service-card.md
│   └── ...
├── src/                   # Template source code
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── ...
├── sanity/                # Sanity studio (if full-stack)
│   ├── schemas/
│   └── ...
├── package.json
├── tailwind.config.ts
├── next.config.ts
├── .env.example
└── CLAUDE.md              # Claude Code instructions for this template
```

Each prompt file follows this format:

```markdown
---
title: Change the Color Scheme
target: src/app/globals.css, tailwind.config.ts
difficulty: beginner
tool: claude-code
---

[Prompt text that can be copy-pasted directly into Claude Code or Cursor]
```

---

## 7. Authentication

### Auth.js v5 Configuration

Providers:

1. **Email/Password** — Credentials provider with bcrypt hashing
2. **Magic Link** — Email provider via Resend (or similar)
3. **Google OAuth** — Standard OAuth 2.0
4. **GitHub OAuth** — Standard OAuth 2.0

Database adapter: `@auth/prisma-adapter` connected to PostgreSQL.

Auth config lives in `/src/auth.ts`:

```typescript
export const { auth, handlers, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Credentials({ ... }),
    Email({ ... }),
    Google({ ... }),
    GitHub({ ... }),
  ],
  callbacks: { ... },
  pages: {
    signIn: '/auth/sign-in',
    signUp: '/auth/sign-up',
    error: '/auth/error',
    verifyRequest: '/auth/verify',
  },
})
```

API route handler in `/src/app/api/auth/[...nextauth]/route.ts` exports GET and POST from handlers.

### Protected Routes

Use Next.js 16 `proxy.ts` (replaces middleware) for route protection:

```typescript
// proxy.ts
export default function proxy(request: NextRequest) {
  const session = // check session
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    if (!session) return NextResponse.redirect('/auth/sign-in')
  }
}
```

---

## 8. Design Direction

### Visual Identity

- **Theme:** Light/clean — white and warm off-white base, distinct from lauf.co's dark theme
- **Color Strategy:** Neutral grays for structure, single warm/neutral accent color used sparingly. No oversaturated blues or purples.
- **Typography:** Distinctive heading typeface + refined body font. No generic fonts (Inter, Roboto, Arial). Loaded via `next/font`.
- **Motion:** Intentional micro-animations — card hover lifts, staggered grid reveals, filter transitions, download button state changes. Framer Motion for React components. CSS transitions for simple states.
- **Layout:** Clean grid with breathing room. Asymmetric details where appropriate. Cards are the primary browse UI element.

### Key Pages

| Page                   | Description                                                                            |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `/`                    | Homepage — hero, featured templates, pricing tiers, social proof                       |
| `/templates`           | Browse page — filterable grid (type + industry), search                                |
| `/templates/[slug]`    | Detail page — hero, description, screenshots, prompts preview, tech stack, pricing CTA |
| `/pricing`             | Pricing comparison — individual vs monthly vs lifetime                                 |
| `/auth/sign-in`        | Sign in (all 4 methods)                                                                |
| `/auth/sign-up`        | Sign up                                                                                |
| `/dashboard`           | User dashboard — purchased templates, subscription status, download history            |
| `/dashboard/downloads` | Download center — access purchased templates                                           |
| `/checkout/success`    | Post-purchase confirmation                                                             |

### Design Principles (Anti-AI-Slop)

Following the frontend design skill guidelines:

- Choose distinctive, characterful fonts — avoid Inter, Roboto, Space Grotesk
- Dominant color with sharp accent beats evenly-distributed palette
- One well-orchestrated page load animation > scattered micro-interactions
- Asymmetric layouts, generous negative space, intentional grid-breaking
- Gradient meshes, noise textures, layered transparencies for depth
- Every page should feel _designed_, not _generated_

---

## 9. Domain & Deployment

- **Domain:** `blocks.lauf.co` (subdomain of main site)
- **Hosting:** Vercel (Pro plan recommended for team features, analytics)
- **Database:** Vercel Postgres or Neon (serverless Postgres)
- **CMS:** Sanity hosted (free tier covers initial needs)
- **File Storage:** Cloudflare R2 (free tier: 10GB storage, 10M reads/month)
- **Email:** Resend (for magic links and transactional email)
- **DNS:** Managed via existing domain registrar, CNAME to Vercel

---

## 10. Environment Variables

```env
# App
NEXT_PUBLIC_APP_URL=https://blocks.lauf.co
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=

# Auth
AUTH_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_RESEND_KEY=

# Database
DATABASE_URL=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_MONTHLY_PRICE_ID=
STRIPE_LIFETIME_PRICE_ID=

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=lauf-blocks-templates
R2_PUBLIC_URL=
```

---

## 11. Free Templates (Lead Magnets)

Launch with 1-2 free templates that require account creation to download. Purpose:

- Build email list / user base
- Let users experience template quality before purchasing
- Demonstrate the AI prompt customization system
- Provide social proof (download counts)

Free templates should still include full prompt packages and documentation. They showcase the product quality and build trust.

---

## 12. Success Metrics

| Metric                           | Target (3 months) |
| -------------------------------- | ----------------- |
| Templates listed                 | 10-15             |
| Free template downloads          | 100+              |
| Paid purchases                   | 20+               |
| Monthly subscribers              | 10+               |
| Lifetime purchases               | 5+                |
| Build-in-public followers gained | 500+              |
