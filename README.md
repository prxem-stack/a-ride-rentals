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

Mobile build and TypeScript check pass. 18 tests pass, including pricing, overlap rules, password hashing, payment signature validation and HTTP refusal of unauthorized admin access. Tests do not prove real Postgres/payment integration. The updated web preview is available locally. The new connected version has not been installed on a phone; a previous iPhone build was installed earlier.

**Not yet live:** no database connection credential, Razorpay keys or public Render deployment. No Android APK yet. Bookings stay disabled. See [deployment and remaining scope](server/DEPLOYMENT.md) for the exact release gates and missing delivery/refund/deposit/extension/photo workflows.
