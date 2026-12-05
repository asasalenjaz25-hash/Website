# Shop sign-in and Stripe setup

## Local environment

Copy the variable names from `.env.example` into the existing `.env.local` file at the project root. Keep Stripe's secret and webhook signing secret server-side; only the two `NEXT_PUBLIC_SUPABASE_*` values are sent to the browser.

## Supabase Auth

1. Create or select the Supabase project and copy its Project URL and publishable key into `.env.local`.
2. In **Authentication → Providers**, enable Email and Google. Google sign-in also needs a Google OAuth Web client ID and client secret entered in Supabase's Google provider settings; those credentials do not belong in the website environment file.
3. In **Authentication → URL Configuration**, set the Site URL to `https://www.asasalenjazuae.com` and add these Redirect URLs:
   - `https://www.asasalenjazuae.com/auth/callback`
   - `https://asasalenjazuae.com/auth/callback`
   - `http://localhost:3000/auth/callback`
4. In Google Cloud's OAuth Web client, add `https://www.asasalenjazuae.com` (and `http://localhost:3000` for local development) as authorized JavaScript origins. Add the exact Supabase Auth callback URI shown on the Supabase Google provider setup screen as an authorized redirect URI.

The `/checkout` page requires a verified Supabase user. The Checkout API validates the cookie-backed user again and uses that user's email for the Stripe session. Email/password and Google sign-in both return the user to their pending checkout.

## Stripe

1. Put a restricted server-side Stripe key in `STRIPE_SECRET_KEY`. Start with a test-mode key for local verification; do not put any Stripe secret in a `NEXT_PUBLIC_*` variable or in chat.
2. Add a Stripe webhook endpoint for `https://www.asasalenjazuae.com/api/stripe/webhook` and `http://localhost:3000/api/stripe/webhook` during local development. Subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, and `checkout.session.async_payment_failed`. Store the endpoint's signing secret in `STRIPE_WEBHOOK_SECRET`.
3. Dynamic payment methods are controlled in the Stripe Dashboard. Enable the methods available for AED payments in the account.
4. Restart the dev server after editing `.env.local`. For production, add the same variables separately in the Vercel project's Production environment and redeploy after the Google and Stripe dashboard setup is complete.

The server rebuilds cart line items and prices from the local shop catalog before creating a Checkout Session. The checkout form does not submit trusted prices.
