# ASAS ALENJAZ Stripe integration

## Integration plan

ASAS ALENJAZ sells negotiated fit-out and MEP project work alongside construction materials and equipment. The site collects quotation enquiries, but it has no fixed-price catalog, customer login, order database, or existing Stripe integration. Use Stripe Invoicing for approved quotations and milestones; avoid a public endpoint that lets customers set their own invoice amount.

1. Staff approve a project quotation and submit the customer, address, payment terms, line descriptions, quantities, and AED unit amounts to the server-only invoice endpoint.
2. The endpoint creates or reuses a Stripe Customer and creates a **draft AED invoice** with its line items. Staff review tax and totals in Stripe Dashboard, then finalize and send the hosted invoice to the customer.
3. Stripe-hosted invoice payment handles card entry. Listen for `invoice.paid` and `invoice.payment_failed` using the verified webhook route. Add durable order/project state and customer notifications when the company chooses a database and notification provider.
4. Stripe Tax is supported for UAE businesses and customers, but enable it only after the business registration is recorded in Stripe, the head-office details are complete, and an accountant confirms the product tax code and inclusive/exclusive treatment for each service and supply category. The code leaves the switch off by default and requires a product tax code and tax behavior on every line when enabled.

For construction, HVAC, plumbing, electrical and fit-out services, and for physical equipment/materials, maintain separate Stripe product tax codes where Stripe's classifications require them. Do not assume a single code applies to every invoice. Stripe Tax needs a customer address and an active registration; otherwise it can calculate zero. UAE support and TRN type `ae_trn` are listed in Stripe's current documentation. [Supported countries](https://docs.stripe.com/tax/supported-countries), [Tax on invoices](https://docs.stripe.com/tax/invoicing), [tax IDs](https://docs.stripe.com/tax/invoicing/tax-ids).

## Credentials and setup

Copy `.env.example` to `.env.local`. Keep `.env.local` untracked. Set:

- `STRIPE_SECRET_KEY`: preferably a restricted **test-mode** key. Grant only Customers read/write, Invoices read/write, Invoice Items write, and Customer Tax IDs read/write if tax IDs will be stored. Add any other permission only after a Stripe 403 demonstrates it is needed.
- `STRIPE_INVOICE_API_TOKEN`: a separate random token of at least 32 characters for trusted staff tooling. It is not a Stripe key and must not be exposed in browser code.
- `STRIPE_WEBHOOK_SECRET`: the signing secret for the deployed webhook endpoint.
- `STRIPE_TAX_ENABLED=false`: leave this false until the Stripe Tax prerequisites above are complete.
- `NEXT_PUBLIC_SITE_URL`: canonical public site origin.

Use separate test and live credentials. In production, put them in the hosting provider's encrypted/sensitive environment-variable store and restrict key IP access when the provider has stable egress IPs. Never paste credentials into chat, commit them, or log them. The repository's `.githooks/pre-commit` hook checks staged files for Stripe API and webhook secrets; it is activated locally with `git config core.hooksPath .githooks`.

## Invoice draft endpoint

`POST /api/stripe/invoices` requires:

- `Authorization: Bearer $STRIPE_INVOICE_API_TOKEN`
- a unique `Idempotency-Key` (8–200 letters, digits, `.`, `_`, `:`, or `-`)
- JSON with customer name/email/address, `dueInDays` (1–90), and 1–50 line items. `unitAmountFils` uses AED fils (100 fils = AED 1).

When tax is enabled, include a valid Stripe `taxCode` and `taxBehavior` (`exclusive` or `inclusive`) per line. The endpoint never finalizes or emails an invoice. Stripe API errors are deliberately not returned to callers, and response caching is disabled.

## Webhook setup

Register `POST https://www.asasalenjazuae.com/api/stripe/webhook` in Stripe Workbench for `invoice.paid` and `invoice.payment_failed`. Copy its signing secret to `STRIPE_WEBHOOK_SECRET`. The handler verifies Stripe's signature against the raw body before acknowledging the events. It currently does not write payment state to the local `.data` enquiry log; add a durable event store and idempotent fulfillment/notification handling before relying on automated project operations.

## Security notes

- The contact endpoint now validates same-origin form submissions, accepts only bounded URL-encoded bodies, limits input lengths, has a honeypot, and applies a small in-process IP rate limit. The production reverse proxy must overwrite/append a trustworthy client IP as the last `X-Forwarded-For` value; for multiple instances, replace this limiter with a shared store or enforce equivalent limits at the edge.
- The site now emits a per-request nonce CSP, HSTS and other browser security headers. The site pages render dynamically to support CSP nonces.
- Invoice issuance is protected by the separate high-entropy token and should be called only from a trusted staff service. The existing website has no staff identity or role system; do not place this token in a public page or ship it to a browser.
