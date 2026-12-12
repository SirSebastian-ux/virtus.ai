# Virtus host onboarding sandbox preview

Scope: approved Virtus hosts open Stripe-hosted Connect onboarding; customers and the free call pilot are unaffected. This package adds no payments, balance, transfer, or payout API calls. Worldwide launch eligibility is separate from the sandbox's configurable country list.

Base reviewed: SirSebastian-ux/virtus.ai @ 62c68c51606b76ce9a08d552f44c3aef733c839f. No changes have been deployed from this package.

## Run a private test

1. Overlay the provided files in an isolated branch/worktree, not production.
2. Use a dedicated staging Supabase database and confirmed sandbox tester with a saved Virtus companion profile. Apply the supplied SQL there only. Confirm the Data API allows the service role to access this table and rejects both anonymous and ordinary authenticated access.
3. Use an isolated Stripe sandbox with Connect. Configure a restricted test key only with the permissions needed for this flow. In Vercel keep the key as a sensitive **Preview-only** variable. Set the four other server variables below for the branch only. Never paste keys in chat, commit them, or reuse a subscription webhook secret.
   - VIRTUS_CONNECT_TEST_KEY: configured through the provider's secret UI.
   - VIRTUS_CONNECT_TEST_ENABLED: 1.
   - VIRTUS_CONNECT_TEST_ORIGIN: full HTTPS origin of this private preview, without a path.
   - VIRTUS_CONNECT_TEST_USERS: comma-separated, administrator-approved staging tester user IDs.
   - VIRTUS_CONNECT_TEST_COUNTRIES: comma-separated ISO country codes verified for the sandbox scenario. This list is not inferred from card acceptance or user IP; do not reuse it as a live payout eligibility list.
4. Sign in as an approved tester, open /companion/connect-test, pick a country, and start onboarding. Use only Stripe test information. Check Save for later, returning after an expired link, response to an unauthorized account, and eventual capability status. Repeated clicks must preserve one Stripe account. Check that the production route stays disabled and subscriptions/free calls are unchanged.

## Before live

Review who pays fees and absorbs unrecoverable balances, host-country eligibility, dispute/refund procedures, and host terms. Add a distinct, signed Connect event destination and webhook with verified signature and event deduplication; reconcile account requirement changes against Stripe's current account state. Confirm live-source country eligibility and explicitly authorize any new provisioning. The return URL alone never establishes completion or payout readiness. Real charges, transfers, seller payouts and reusable balances are separate work and stay off. Enable none of these with this package.

References: https://docs.stripe.com/connect/marketplace/tasks/create and https://docs.stripe.com/connect/marketplace/tasks/onboard
