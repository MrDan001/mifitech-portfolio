# MifiTech Website Builder — Architecture & Implementation Plan

Status: Phase 1 repository/infrastructure audit completed; implementation branch created.
Branch: `feature/mifitech-website-builder`
Base: `main` at `45bc4b0fec3d602a6422b335516113c0675b6e9a`

## Product decisions

- Editor: guided onboarding plus a visual editor.
- Publishing: instant publication after automated validation.
- Payments: Paystack and Flutterwave, behind one internal billing abstraction.
- Existing portfolio and private `/admin` CMS remain separate and unchanged.
- One multi-tenant Next.js application serves customer websites; no per-customer repository or Vercel project.

## Audit findings

### Application
- Root app is Next.js App Router with React; current package manifest has no Supabase SDK, editor, drag/drop, or payment dependencies.
- Existing public site includes 15 industry demo routes and dynamic project case studies that can inform initial template categories.
- Existing admin is a single-operator password/session system in `lib/backend.ts`, backed by the portfolio CMS `site_settings` table. It is not customer authentication and must not be reused for builder accounts.
- Existing server-side Supabase REST helper uses a privileged key. Keep it isolated from the customer-facing builder; use Supabase Auth user sessions and RLS for tenant data.
- Existing public media bucket `mifitech-media` is for portfolio content. Builder uploads need a separate private bucket and tenant-scoped object paths.
- Root Next.js version is 16.x. Confirm current Next 16 routing/proxy conventions before adding hostname resolution.

### Existing Supabase connections
- The only project visible in the Primary Supabase connection is `Dani142900's Project` (`rlscequchmvgjjcdqxfs`). Its schema contains a large inventory/retail application data model (users, stores, inventory, orders, payments, affiliates, etc.) alongside portfolio-style `leads` data. Do not use this database for the website builder.
- The other connected Supabase projects are `Africa-Plug` and `Everythingcampus`; neither should be reused.
- The README explicitly calls for a dedicated Supabase project for the MifiTech portfolio CMS. The correct dedicated MifiTech project was not identifiable among the connected Supabase projects. Obtain/connect the dedicated MifiTech project before schema or Auth work.
- No Supabase schema changes have been made.

### Vercel and domains
- Vercel project `mifitech-portfolio` exists and has `mifitech.top` and `www.mifitech.top` attached and verified.
- The project has a READY production deployment. Vercel currently reports SSO protection for deployments except custom domains.
- The current Vercel domain configuration redirects `www.mifitech.top` to `mifitech.top`.
- The repository's Next config also redirects www to apex. Do not change canonical routing as part of builder work.
- A wildcard `*.mifitech.top` domain is not yet configured. Add and verify it only after the tenant resolver is ready and DNS can be safely changed.
- Vercel project lookup by repository filter returned no result; the project was found by name. Verify the Git integration and preview deployments before depending on automatic branch previews.

### Mobile
- Existing Expo app is a WebView shell loading `https://mifitech.top`.
- `react-native-webview` is already installed. First mobile builder release can use authenticated web routes inside the WebView; native management screens can follow.

### Security issue found during audit
- The tracked `.env.example` contains concrete-looking admin credential/session-secret values rather than placeholders. Treat these as exposed if they have ever been used in a real deployment: rotate the deployed admin password and session secret, and replace tracked examples with non-secret placeholders. Do not copy these values into docs or chat.

## Target architecture

### Route map
- `/website-builder`: public product landing page and pricing.
- `/builder/signup`, `/builder/login`, `/builder/forgot-password`: customer authentication.
- `/builder/dashboard`: customer site list, status, enquiries, plan and domains.
- `/builder/new`: guided setup and template selection.
- `/builder/sites/[siteId]/editor`: visual editor.
- `/builder/sites/[siteId]/settings`: SEO, brand, contact and publishing settings.
- `/builder/billing`: plan, payment provider, invoices/transactions.
- `/s/[siteSlug]`: optional stable preview route; published sites resolve by hostname.
- `/api/builder/*`: authenticated site/page/media/publish/domain APIs.
- `/api/billing/paystack/*`, `/api/billing/flutterwave/*`: checkout initialization and signed webhooks.

### Rendering and tenancy
1. Resolve request host in the Next.js request proxy/host resolver.
2. Normalize host; reject unknown, reserved and malformed subdomains.
3. Resolve host to an active published site/domain record.
4. Fetch only published site content for public requests.
5. Use an explicit tenant ID for every customer query and enforce RLS; never trust a tenant ID supplied by the browser without checking ownership.
6. Custom domains map to the same site record after domain verification.
7. Draft preview uses a short-lived, signed preview token and noindex metadata.

### Database model (initial)
- `builder_sites`: owner_id, slug, name, industry, status, theme, settings, published_version_id, timestamps.
- `builder_pages`: site_id, slug, title, content_json, seo_json, is_homepage, sort_order, timestamps.
- `builder_site_versions`: site_id, version number, immutable page/theme snapshot, created_by, published_at.
- `builder_templates`: key, industry, name, preview image, schema/version, active flag.
- `builder_domains`: site_id, hostname, kind (platform/custom), verification status, DNS status, primary flag.
- `builder_subscriptions`: site_id, owner_id, plan, status, billing interval, provider, period dates, entitlement snapshot.
- `builder_payments`: owner_id, site_id, provider, provider reference (unique), amount, currency, status, verified_at, raw event metadata.
- `builder_enquiries`: site_id, form payload, consent metadata, spam/rate-limit metadata, created_at.
- `builder_publish_logs`: site_id, actor, version, outcome, validation summary, created_at.

All customer-owned tables use RLS. Use `auth.uid()` ownership checks, including both `USING` and `WITH CHECK` for updates. Keep provider secrets and webhook verification server-side. Payment references must be unique and webhook processing idempotent. Never accept plan activation from a browser callback.

### Storage
- New private bucket: `builder-media`.
- Object path: `{owner_uuid}/{site_uuid}/{random_filename}`.
- Validate MIME type, file signature, size and image dimensions server-side.
- Public site rendering uses short-lived signed URLs or controlled public derivatives according to the final image-delivery design. Never expose the portfolio admin's privileged storage key.

### Visual editor
- Store pages as versioned, validated JSON blocks, not arbitrary HTML/JS.
- Initial blocks: header, hero, text, image, services, gallery, testimonials, CTA, contact/WhatsApp, map, footer.
- Editor layout: page/section navigator, live responsive canvas, contextual properties panel.
- Include undo/redo, autosave, draft preview, mobile/desktop preview, publish validation and version rollback.
- Guided onboarding creates a first draft using the selected industry template; all generated copy remains editable.

### Publishing
- Save draft -> validate content/assets/forms/slug -> create immutable version -> atomically switch published_version_id.
- Public requests only render the published version.
- Instant publish is automatic after validation; no manual MifiTech approval queue.
- Add wildcard `*.mifitech.top` to the existing Vercel project and configure DNS only after a tested host resolver is deployed.
- Custom domain flow: paid entitlement -> add domain through Vercel API -> show required DNS records -> verify ownership -> mark active -> set primary/canonical host. Handle SSL readiness and domain detach safely.

### Billing
- Provider adapter contract: createCheckout, verifyTransaction, parseWebhook, refund/status lookup where supported.
- Paystack and Flutterwave callbacks only display pending status; server-side verification/webhook is authoritative.
- Store raw webhook event IDs and enforce idempotency.
- One internal entitlement service decides features; UI never decides premium status.
- Start with monthly/annual plan capability but activate only billing modes supported by the merchant account and provider configuration.
- Prices and exact plan limits remain configuration, not hard-coded in components.

## Implementation sequence

1. **Infrastructure gate**: connect the dedicated MifiTech Supabase project; confirm Vercel Git integration and preview deployment behavior; rotate exposed example credentials if ever used.
2. **Foundation**: pinned dependencies, typed schemas, customer Supabase browser/server clients, auth routes, RLS migrations, private storage bucket.
3. **Customer dashboard + guided setup**: site creation, slug reservation, template catalogue, autosave draft.
4. **Template renderer**: schema-driven renderer and first high-quality industry templates.
5. **Visual editor**: block controls, responsive preview, undo/redo, versioned autosave.
6. **Publishing and host routing**: preview tokens, published snapshots, wildcard subdomain and custom domain mapping.
7. **Billing**: Paystack + Flutterwave adapter, signed webhooks, idempotency and entitlements.
8. **Mobile**: authenticated builder routes in existing WebView; add native dashboard features after web flow stabilizes.
9. **Hardening and launch**: RLS tests, tenant isolation tests, payment replay tests, domain verification, accessibility, SEO, rate limits and monitoring.

## Required environment configuration (names only; no values committed)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` (server-only)
- `PAYSTACK_SECRET_KEY` (server-only)
- `PAYSTACK_PUBLIC_KEY`
- `PAYSTACK_WEBHOOK_SECRET` / verified signature configuration
- `FLUTTERWAVE_SECRET_KEY` (server-only)
- `FLUTTERWAVE_PUBLIC_KEY`
- `FLUTTERWAVE_WEBHOOK_SECRET_HASH`
- `VERCEL_TOKEN` (server-only, least-privilege token)
- `VERCEL_PROJECT_ID`
- `VERCEL_TEAM_ID` if required by the API
- `NEXT_PUBLIC_BUILDER_BASE_DOMAIN=mifitech.top`

## Current blocker

The connected Supabase accounts do not expose a dedicated MifiTech project. The visible Primary project contains a separate retail/inventory schema, while Africa Plug and Everythingcampus are separate products. No builder tables, auth settings, storage buckets or secrets have been changed. Connect the dedicated MifiTech Supabase project before Phase 2.

## Acceptance criteria for first public beta

- Customer can register, create a site, choose a template, edit it and publish to a MifiTech subdomain.
- Customer A cannot read, edit, publish, delete or upload into Customer B's site.
- Public visitors see only the published snapshot.
- Site owner can roll back to a previous published version.
- Both payment providers are server-verified and idempotent.
- Premium entitlement is applied only after verified payment.
- Custom domain activation requires verified ownership and a paid entitlement.
- Existing MifiTech homepage, CMS admin, portfolio media, demos and Expo shell continue working.
