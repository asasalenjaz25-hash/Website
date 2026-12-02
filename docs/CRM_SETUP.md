# Asas Alenjaz CRM: production setup

## Deployment shape

- **Vercel:** hosts this Next.js site and its server routes.
- **Supabase Auth:** managed identities, email confirmation, password sign-in and recovery, session refresh, and TOTP multi-factor authentication.
- **Neon Postgres:** product catalogue, project enquiries, staff roles and approvals, and audit records. Provision/connect it through Vercel Marketplace and store only the pooled `DATABASE_URL` in Vercel environment variables.
- **Namecheap:** remains the domain registrar and DNS provider. Add the records Vercel recommends for the project; do not guess at the apex A record or `www` CNAME because Vercel may issue project-specific values. The domain’s DNS records are added in Namecheap Advanced DNS.

Supabase Auth and Neon business data are separate services. Supabase publishable keys and the Turnstile site key may be exposed in browser configuration; never put a Supabase secret/service-role key, Turnstile secret, Neon URL, Stripe secret, or webhook secret in a `NEXT_PUBLIC_` variable. The CRM deliberately does not use a Supabase service-role key.

## 1. Create and connect services

1. In Vercel, import/link the Asas Alenjaz repository as a Next.js project.
2. Install/connect a Neon Postgres provider through Vercel Marketplace. Copy the pooled connection string into `DATABASE_URL` for Development, Preview and Production. Use separate database branches for preview and production.
3. Create a Supabase project and enable email/password authentication. Turn on **Confirm email** and set the site URL and redirect allowlist for local development and the production domain, including `/api/crm/auth/callback`.
4. Configure Supabase Auth email delivery using custom SMTP for production. Set short expiry for email verification and password recovery links (one hour or less). Create a Cloudflare Turnstile widget; set its site key in Vercel as below, enter its secret in Supabase Auth → CAPTCHA, and enable CAPTCHA protection there for sign-up, sign-in and password recovery. The login page forwards challenge tokens to Supabase Auth. Keep the provider's email rate limits enabled. Use Cloudflare's test site key only for local development; use production keys in Vercel.
5. Add these variables to `.env.local` for local development and to the appropriate Vercel project environments:

   ```dotenv
   DATABASE_URL=postgresql://...
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   CRM_BOOTSTRAP_OWNER_EMAIL=the-owner-mailbox@your-domain
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=your-turnstile-site-key
   NEXT_PUBLIC_SITE_URL=https://www.asasalenjazuae.com
   ```

   Set `NEXT_PUBLIC_SITE_URL=http://localhost:3000` locally. In Vercel, use the selected production hostname, and a separate Supabase Auth project for Preview deployments when practical.

   `CRM_BOOTSTRAP_OWNER_EMAIL` must be a mailbox the business controls. The first account registered with that exact verified email becomes the initial owner if no owner exists. Every other registration remains pending until staff approves it.

## 2. Initialize CRM data and owner

Run the idempotent CRM schema migration from a trusted terminal with the appropriate `DATABASE_URL` loaded:

```sh
npm run crm:migrate
```

Start the app locally with `npm run dev`, open `/crm/login`, and register the bootstrap owner address. Complete the email verification link. The CRM requires TOTP MFA for owner and administrator accounts; configure it at `/crm/security` before opening CRM data. On subsequent logins, enter the authenticator code when prompted. Then use **Team** to approve staff and assign only the roles they need.

Roles:

- **Owner:** team/role administration, materials, enquiries, and required MFA.
- **Administrator:** approve staff and manage CRM records; required MFA. Cannot grant or remove owner access.
- **Catalog manager:** read and update products; cannot see enquiry contact data.
- **Sales:** read and update enquiries; cannot edit products.
- **Viewer:** read products and enquiries without update access.

Pending/disabled users cannot access CRM pages or APIs. Product and enquiry mutation endpoints repeat authorization server-side, use origin checks and bounded input, and append audit records. Customer submissions and internal data are not written to an ephemeral filesystem.

## 3. Deploy and attach the Namecheap domain

1. Set the Production and Preview variables in Vercel, and run `npm run crm:migrate` once against the production database.
2. Deploy from the linked repository or Vercel CLI. After deployment, add `asasalenjazuae.com` and `www.asasalenjazuae.com` under Vercel Project Settings → Domains. Choose one canonical hostname and configure the other as a redirect.
3. Use the DNS values shown by Vercel for each hostname. In Namecheap, open Domain List → Manage → Advanced DNS and add/update those exact A/ALIAS and CNAME records. Do not replace MX or email-related TXT records. If DNS records currently point to a live site, preserve/copy them before changing the web records.
4. Verify the domain in Vercel and wait for its TLS certificate to become active. Update Supabase Auth Site URL/redirect allowlist and `NEXT_PUBLIC_SITE_URL` to the chosen canonical HTTPS hostname; confirm email verification and recovery emails return to that domain.

Vercel’s domain guide says external DNS records must be configured at the registrar/provider using the values Vercel recommends, and TLS is issued after DNS verifies: [Vercel custom domain setup](https://vercel.com/docs/domains/set-up-custom-domain). Vercel Marketplace supports connecting external database and authentication services; see [Marketplace](https://vercel.com/marketplace). Supabase’s official Next.js SSR guide describes cookie-based session refresh through `proxy.ts`; its password and production guides cover email confirmation, password recovery, SMTP, link expiry, CAPTCHA and MFA: [Next.js SSR auth](https://supabase.com/docs/guides/auth/server-side/nextjs), [password-based auth](https://supabase.com/docs/guides/auth/passwords), and [production security checklist](https://supabase.com/docs/guides/security/production-checklist).

## Current access limitation

The Vercel CLI is installed, but the saved token was rejected as invalid and this checkout has no Vercel project link. I have not deployed or changed Namecheap DNS. Re-authenticate with `vercel login`, then link the intended project using `vercel link`. Do not paste account tokens or service keys into chat. DNS changes should only be made after verifying the Vercel-assigned records and checking which current records serve the live website and email.

## Operations

- Use separate Supabase and Neon projects/branches for preview and production where practical.
- Enable database backups and check restore procedures; define retention for enquiry and audit records.
- Store a secure recovery procedure for Supabase project ownership and MFA resets. If an admin loses their authenticator, verify their identity out of band and have a trusted Supabase project owner reset the factor; the app does not expose an MFA bypass.
- Review authentication events, disable departed staff promptly, and avoid putting customer data in logs.
- Configure CAPTCHA and provider rate limiting in Supabase Auth before opening sign-up publicly.
