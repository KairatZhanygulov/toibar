# ToiBar

## Public prototype

Vercel hosts the static client. A single draft is autosaved in local storage without the organizer phone. Anyone using the same browser profile can read it until reset. Guest links in this version encode a snapshot including the organizer phone and cannot be revoked. Changes require a new link. Guests reply via WhatsApp.

## Local order pilot

Use Node 22.13+ with node:sqlite. No dependencies or paid services. Run from the repository root.

- `node --test backend/test.mjs` tests ownership, validation, status changes, guest isolation, stable URLs and RSVP updates.
- `node backend/server.mjs` starts on http://127.0.0.1:4190 with order creation and checkout only. It stops at pending. No money moves.
- `DEMO=1 PORT=4192 node backend/server.mjs` starts a separate loopback-only test database with simulated publication and replies. Use fictional data. Never expose demo via proxy or tunnel.

Use the exact printed origin. In the editor, save the order, open checkout and simulate publication in demo only. Open the resulting URL, reply, then refresh the order to see totals and export a spreadsheet-compatible CSV. A second reply in the same browser replaces the first. Owner access is tied to a browser cookie. Clearing it loses access. SQLite files live in .runtime, excluded from Git and Vercel. The backend never serves this directory. Do not run a generic file server from this directory with customer data.

## Before a paid launch

Use persistent Kazakhstan hosting, TLS and backups with a tested restore. Set ORIGIN to the exact HTTPS origin and PRICE_KZT before creating orders. Use a single backend process with persistent disk. Configure proxy rate limits, account verification and recovery, privacy controls, retention and deletion, customer support, terms and refund policy.

Payment handling is intentionally absent. Implement a verified merchant integration or authenticated staff reconciliation with transaction reference uniqueness, amount and currency matching, audit history and idempotent callbacks. Add a paid state and release the link only on confirmed settlement. Keep demo disabled and never repurpose its endpoint. Test cancellation, duplicate events, disputes, refunds and receipts before launch. Do not serve the free static flow as a paid storefront.
