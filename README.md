# A-ride rentals

Customer app and private owner panel for the KTM, scooty and Elantra rental fleet. Bike/scooty packages: ₹400/6h and ₹700/24h. Elantra: ₹2,500/24h. Apache is listed as unavailable. Pickup labels remain unconfirmed until the owner adds their real addresses.

## Current app

- `mobile/`: React customer app and role-protected admin UI; phone/password without OTP, recovery codes, categories, scheduling, bookings, documents and profile.
- `server/`: Node/Postgres API with app-owned accounts, private document review, booking overlap protection, Razorpay verification, maintenance and handover controls.
- `render.yaml`: free Render deployment definition; web customer app and `/admin` on the same service.
- `ios/`: existing Capacitor iPhone shell. Keep bundle ID `in.prxem.neonride` to update the installed app.
- `app/`, `db/`, `drizzle/`: earlier Cloudflare/ChatGPT-auth prototype, retained for history. These are not the current Render API.

## Run

`npm install`, `npm run server:dev`, and `npx vite --config mobile/vite.config.mjs --host 127.0.0.1 --port 5184`.

Set DATABASE_URL privately in the server environment and run `npm run db:migrate`. Never commit database credentials or put them into VITE_* variables. For native releases VITE_API_URL must point to the verified public HTTPS backend.

## Verified on 2026-09-19

Public app: https://a-ride-rentals.onrender.com

Private admin route: https://a-ride-rentals.onrender.com/admin (requires an explicitly assigned owner account).

Neon production database schema is applied. Render free service `srv-dancv8mk1f9s738agk1g` is live. Public HTTPS signup/login, incorrect-password rejection, recovery-code rotation, session revocation, customer/admin separation and database booking-overlap exclusion passed using disposable accounts that were removed afterwards. Browser-origin API access returned 200.

Payment and new reservations remain disabled; real pickup addresses and owner account setup are outstanding. This is a live account service, not a fully opened rental business. The free Render instance can take 50 seconds or more to wake after inactivity.

Native builds target the public HTTPS API. iOS 0.3.0 build 6 builds successfully; installation was attempted but the paired iPhone was unavailable. Android build status is recorded in server/DEPLOYMENT.md.

Private local credential entry: `npm run setup:private`, then open http://127.0.0.1:5186/. This saves a verified connection in the ignored `.env.server.local` file. Do not deploy the setup server.

GitHub source: https://github.com/prxem-stack/a-ride-rentals (private).

## Latest non-payment work

Date/time availability checks and pickup/delivery/return-collection requests are connected to API endpoints. Admin can review and advance service status; dispatch requires a confirmed rental. Online payment controls stay hidden unless PAYMENTS_ENABLED=true and provider keys are present. Booking confirmation still requires its existing identity/payment checks; deferring payment setup does not silently authorize unpaid handover.

