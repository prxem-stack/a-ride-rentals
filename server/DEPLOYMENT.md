# A-ride connected service

The mobile/web UI and owner panel use `server/index.mjs`. The former Cloudflare/ChatGPT-auth routes are legacy and are not the Render backend.

## Current release boundary

The UI builds. Authentication, booking, private document and admin endpoints are implemented. No real database credentials or Razorpay keys are configured locally. Therefore no real signup/payment/booking flow or public service is verified. Do not describe this as a live release.

The already-applied Supabase `public.rental_*` schema remains untouched. `server/schema.sql` creates a separate private `aride` schema for app-owned phone/password accounts. It is NOT yet applied remotely. Supabase Auth Phone/Twilio is not used. No SMS credentials needed.

## Deployment

1. Use the dedicated private `prxem-stack/a-ride-rentals` GitHub repository and push this app, excluding ignored secrets and generated artifacts. Do not use another app's repository.
2. Create the free Render web service from `render.yaml`. No custom domain required. The same service serves customer UI and `/admin`.
3. Put the real Supabase Session Pooler URL in the secret `DATABASE_URL` field. Get it from Supabase Connect (do not guess pooler host). URL-encode the database password. TLS verification remains enabled; if a private CA is needed, provide it with NODE_EXTRA_CA_CERTS, never disable TLS in production.
4. Set ALLOWED_ORIGINS to the exact Render URL, `capacitor://localhost` for iOS and `https://localhost` for Android, comma-separated. Add local development origins only for local testing.
5. Keep BOOKINGS_ENABLED=false until physical pickup addresses, owner contact, cancellation/refund policy, document retention policy, operating permissions and payment setup are agreed. Admin can manage listed fleet and activate confirmed location addresses.
6. Owner creates a normal account and privately saves recovery code. Independently verify that account, then set ADMIN_USER_ID and ADMIN_PHONE privately and run `npm run admin:assign`. Phone alone never grants admin.
7. Put Razorpay keys in Render secret env, configure captured payments and webhook `/api/payments/webhook` with a private signing secret. Test with test-mode keys before switching to live keys. Backend verifies signatures and fetches provider payment status/amount. Configure webhook `payment.captured`.
8. For native build, set VITE_API_URL to the verified HTTPS service URL before `npm run ios:sync`. No server secret belongs in VITE_* variables. Test on an unlocked phone before reporting installation/launch success.

## Implemented

Phone/password signup, login, single-use recovery-code reset, logout, profile/name/password update; seven-day hashed opaque sessions; password hashing with scrypt; login/upload throttling; two rental packages; DB exclusion constraint against overlapping rentals and maintenance; unpaid cancellation; real Razorpay order/verification/webhook paths; admin document approval/rejection with private image access audit; fleet visibility; pickup address activation; maintenance intervals; admin handover/return odometer and fuel recording; confirmation requires both document approvals and captured payment.

## Still required before full requested scope is complete

- Real DB/hosting credentials, deployment and full integration tests against Postgres.
- Android debug APK built; release signing and device validation pending. New iOS build/install after API URL is live.
- Automated delivery zones/fees (manual service requests and status tracking are implemented), paid cancellation/refund workflow, deposits/deductions, rental extensions, vehicle condition photos, notification delivery, agreed business policies/support contact, secure document retention/deletion process.
- Uploaded JPEG/PNG files are stored privately in Postgres, capped at 5 MB. Capacity/retention and malware scanning need production review. This service does not publish documents through Supabase Data API.
- Requested reservations do not currently expire automatically; owner must review/cancel unused requests.
- Browser sessions use sessionStorage and sign-in is required after session loss. No persistent native credential storage is implemented.

## Commands

`npm test`, `npm run mobile:build`, `npm run server:dev`, `npm run db:migrate`, `npm run admin:assign`.

Supabase connection reference: https://supabase.com/docs/guides/database/connecting-to-postgres
Razorpay integration reference: https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/

Recent changes: /api/availability returns only aggregate vehicle availability, never customer details. aride.services stores private booking-owned logistics requests; one open request per booking/service kind. Apply npm run db:migrate before using these routes. PAYMENTS_ENABLED defaults to false; the payment feature must be explicitly enabled after payment work resumes.
