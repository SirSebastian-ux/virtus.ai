# Virtus Stripe Connect: before production deployment

## What is included
Live EWS platform identity verification, a read-only private preview, and a gated live host onboarding flow using Stripe-hosted verification and the Express Dashboard. This change has no customer payments, transfers, wallet or bank payout logic. It does not change existing subscription keys or webhooks. Existing live connected accounts should be reconciled to the host before enabling this route; do not create a duplicate as a test.

## Test with no live writes
1. In Stripe's live dashboard, create a restricted key for read-only platform account and connected Accounts v2 listing. Store it as a sensitive, branch-specific Vercel preview variable named VIRTUS_CONNECT_LIVE_KEY. Do not paste the key into chat, commit it, or replace the existing subscription key.
2. On that private preview set VIRTUS_CONNECT_LIVE_ENABLED=1, VIRTUS_CONNECT_LIVE_ACCOUNT to the verified EWS Stripe account ID, VIRTUS_CONNECT_LIVE_USERS to the allowlisted confirmed preview user IDs, and VIRTUS_CONNECT_LIVE_ORIGIN to this preview origin. Leave VIRTUS_CONNECT_LIVE_ONBOARDING off.
3. Sign in as an allowlisted tester and open /companion/connect. Verify that the live EWS check passes and that a POST cannot create an account. Sign in as a non-allowlisted user and verify it is unavailable. No host IDs, emails, or key values should be returned.
4. Exercise the entire account-link and return flow in the sandbox, not with a fictitious live account. The preview never supports live writes. If a genuine predeployment live dashboard onboarding is needed, identify a consenting first host (their country/legal identity must be eligible) and reconcile that account into the approved live mapping before opening onboarding.

## Production gates
- Require explicit approval to deploy, run the dedicated forward migration and enable any writes. The migration leaves the existing profiles and Stripe billing unchanged. Confirm server-only grants and mode isolation. No selection of country based on the person's location/IP; use a rollout list verified for this Stripe platform and account configuration.
- Restricted production key should authorize only platform and Connect account reads, account creation and account links. Keep VIRTUS_CONNECT_LIVE_ONBOARDING disabled until the rollout review is complete. Enabling it requires production, the exact live origin and an allowlist of approved confirmed host user IDs. A host must consent in the authenticated app before their contact detail goes to Stripe.
- Reconcile any pre-existing live Stripe account before manual pilot signup. Never use sandbox IDs in the live table.
- Account status is read from Stripe on return. Before paid operation add a dedicated signed Connect event destination, verify notifications and deduplicate event IDs; recheck current recipient transfer capability before a transfer. Review fees, refunds, chargebacks, host payout eligibility and policy separately. No launch of payments, transfers or stored value is authorized by host onboarding.

Stripe: https://docs.stripe.com/connect/marketplace/tasks/create
