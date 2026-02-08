# Lauf Blocks

A premium template marketplace by [Lauf Studio](https://lauf.co). Hand-crafted web templates with AI customization prompts — from individual components to full-stack Next.js + Sanity projects.

**Live:** [blocks.lauf.co](https://blocks.lauf.co) _(coming soon)_

---

## Current Status

**Phase 1 — Foundation: Code Complete** (see [DEVELOPMENT_PHASES.md](./DEVELOPMENT_PHASES.md))

What's built:
- `src/` directory structure with 3 route groups and 13 routes
- Design system: Fraunces + Sora + JetBrains Mono fonts, warm neutral palette, fluid typography
- Prisma 7 schema (7 models, 2 enums) with lazy-initialized client
- Auth.js v5 with 4 providers (credentials, magic link, Google, GitHub)
- Route protection via `proxy.ts` (Next.js 16)
- Sign-in/sign-up forms, OAuth buttons, user menu
- Marketing, auth, and dashboard layouts

**What's needed to run locally:**
1. PostgreSQL instance + `DATABASE_URL`
2. `.env.local` from `.env.example` with valid credentials
3. `npx prisma migrate dev --name init`
4. Google OAuth + GitHub OAuth credentials
5. Resend account for magic link emails
6. `npx auth secret` to generate `AUTH_SECRET`

**Next up:** Phase 2 — Stripe integration, entitlement system, download pipeline

---

## Tech Stack

- **Next.js 16** — App Router, Turbopack, Cache Components, React 19.2
- **Sanity v3** — Product catalog and content management
- **Prisma 7 + PostgreSQL** — Users, purchases, subscriptions
- **Auth.js v5** — Email/password, magic link, Google, GitHub
- **Stripe** — Checkout, subscriptions, webhooks, Customer Portal
- **Cloudflare R2** — Template file storage and delivery
- **Tailwind CSS 4** — Styling with CSS custom property design tokens
- **Framer Motion** — Animations
- **Vercel** — Hosting and deployment

## Project Documents

| Document                                             | Description                                 |
| ---------------------------------------------------- | ------------------------------------------- |
| [SPEC.md](./SPEC.md)                                 | Complete product specification              |
| [ARCHITECTURE.md](./ARCHITECTURE.md)                 | System architecture and technical decisions |
| [DEVELOPMENT_PHASES.md](./DEVELOPMENT_PHASES.md)     | Phased build plan with task tracking        |
| [CLAUDE.md](./CLAUDE.md)                             | Instructions for Claude Code                |
| [CHANGELOG.md](./CHANGELOG.md)                       | Version history                             |
| [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md) | Pre-launch verification                     |
| [CONTENT_STRATEGY.md](./CONTENT_STRATEGY.md)         | Build-in-public content plan                |

## Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in DATABASE_URL, AUTH_SECRET, OAuth credentials, etc.

# Generate Prisma client
npx prisma generate

# Run database migrations (requires DATABASE_URL)
npx prisma migrate dev --name init

# Start development server
npm run dev
```

**Note:** The app builds without a database (Prisma client is lazy-initialized), but auth and dashboard features require a running PostgreSQL instance and configured environment variables.

## MCP Servers

This project uses MCP servers for AI-assisted development. See `.mcp.json` for configuration.

```bash
# Add to Claude Code
claude mcp add --transport http stripe https://mcp.stripe.com
claude mcp add next-devtools npx next-devtools-mcp@latest
```

---

Built by [Michael Laufersweiler](https://lauf.co) — designing and engineering the web.
