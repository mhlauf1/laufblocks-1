# Lauf Blocks — Production Checklist

> Complete each section before deploying to production.

---

## Environment Variables

- [ ] All env vars from `.env.example` set in Vercel project settings
- [ ] `NEXT_PUBLIC_APP_URL` set to `https://blocks.lauf.co`
- [ ] `AUTH_SECRET` generated with `npx auth secret`
- [ ] `DATABASE_URL` pointing to production Postgres instance
- [ ] No test/development values remaining

## Stripe (Test → Production)

- [ ] Switch from Stripe test keys to live keys
- [ ] Create production products and prices in Stripe Dashboard
- [ ] Update `STRIPE_MONTHLY_PRICE_ID` and `STRIPE_LIFETIME_PRICE_ID` with live price IDs
- [ ] Configure production webhook endpoint: `https://blocks.lauf.co/api/webhooks/stripe`
- [ ] Enable all 4 webhook events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`
- [ ] Update `STRIPE_WEBHOOK_SECRET` with production signing secret
- [ ] Configure Stripe Customer Portal settings (branding, cancellation policy)
- [ ] Test a real payment end-to-end

## Auth Providers

- [ ] Google OAuth: add `https://blocks.lauf.co` to authorized redirect URIs
- [ ] GitHub OAuth: update callback URL to `https://blocks.lauf.co/api/auth/callback/github`
- [ ] Resend: verify sending domain, update `AUTH_RESEND_KEY` with production key
- [ ] Test all 4 auth flows in production

## Database

- [ ] Production Postgres instance provisioned (Vercel Postgres or Neon)
- [ ] Prisma migrations applied to production database
- [ ] Database backups configured
- [ ] Connection pooling enabled (if using Neon, use pooled connection string)

## DNS / Deployment

- [ ] `blocks.lauf.co` CNAME pointing to Vercel
- [ ] SSL certificate provisioned (automatic via Vercel)
- [ ] Vercel project connected to GitHub `main` branch
- [ ] Preview deployments working for PRs

## Security Headers

- [ ] Content Security Policy configured
- [ ] `X-Frame-Options: DENY`
- [ ] `X-Content-Type-Options: nosniff`
- [ ] `Referrer-Policy: strict-origin-when-cross-origin`
- [ ] Stripe.js whitelisted in CSP (`js.stripe.com`)

## Performance

- [ ] Lighthouse audit: all scores 90+
- [ ] Images optimized via `next/image` and Sanity CDN
- [ ] ISR configured for template pages (60s revalidation)
- [ ] No blocking client-side fetches on initial page load
- [ ] Bundle size reviewed (no unnecessary dependencies)

## Cloudflare R2

- [ ] R2 bucket created with correct name
- [ ] API tokens generated with read access
- [ ] CORS configured on bucket for presigned URL downloads
- [ ] Test template zip uploaded and downloadable

## Final Verification

- [ ] Full purchase flow: sign up → browse → buy → download
- [ ] Subscription flow: subscribe → access all → cancel → lose access
- [ ] Free template flow: sign up → download free template
- [ ] Mobile responsive across all pages
- [ ] 404 page renders correctly
- [ ] Error pages render correctly
