# ToiBar

## Public prototype

Vercel hosts the static client. My invitations opens directly without sign-in. All demo orders are local to the browser profile, shared across demo sessions, and disappear when site data is cleared. Checkout stops at pending. Only the separate free demo can create WhatsApp links. A single draft is autosaved in local storage without the organizer phone. Anyone using the same browser profile can read it until reset. Guest links in this version encode a snapshot including the organizer phone and cannot be revoked. Changes require a new link. Guests reply via WhatsApp.

## Local order pilot

Use Node 22.13+ with node:sqlite. No dependencies or paid services. Run from the repository root.

- `node --test backend/test.mjs` tests ownership, validation, status changes, guest isolation, stable URLs and RSVP updates.
- `node backend/server.mjs` starts on http://127.0.0.1:4190 with order creation and checkout only. It stops at pending. No money moves.
- `DEMO=1 PORT=4192 node backend/server.mjs` starts a separate loopback-only test database with simulated publication and replies. Use fictional data. Never expose demo via proxy or tunnel.

Use the exact printed origin. In the editor, save the order, open checkout and simulate publication in demo only. Open the resulting URL, reply, then refresh the order to see totals and export a spreadsheet-compatible CSV. A second reply in the same browser replaces the first. Anonymous orders use a persistent browser cookie. Clearing site data removes access. In Мои приглашения optionally register or log in and select transfer to move all saved device orders to the account. Save the one-time recovery code privately. Sign in again with the same login and password after clearing cookies. A password reset invalidates all sessions and replaces the code. SQLite files live in .runtime, excluded from Git and Vercel. The backend never serves this directory. Do not run a generic file server from this directory with customer data.

## Before a paid launch

Use persistent Kazakhstan hosting, TLS and backups with a tested restore. Set ORIGIN to the exact HTTPS origin and PRICE_KZT before creating orders. Use a single backend process with persistent disk. Configure proxy rate limits, account verification and recovery, privacy controls, retention and deletion, customer support, terms and refund policy.

Payment handling is intentionally absent. Implement a verified merchant integration or authenticated staff reconciliation with transaction reference uniqueness, amount and currency matching, audit history and idempotent callbacks. Add a paid state and release the link only on confirmed settlement. Keep demo disabled and never repurpose its endpoint. Test cancellation, duplicate events, disputes, refunds and receipts before launch. Do not serve the free static flow as a paid storefront.
