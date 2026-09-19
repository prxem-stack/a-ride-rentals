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

Mobile build and TypeScript check pass. 22 tests pass, including pricing, overlap rules, password hashing, payment signature validation and HTTP refusal of unauthorized admin access. Tests do not prove real Postgres/payment integration. The updated web preview is available locally. The new connected version has not been installed on a phone; a previous iPhone build was installed earlier.

**Not yet live:** no database connection credential, Razorpay keys or public Render deployment. Android debug APK is built and its embedded web bundle matches the latest source. It has not been installed/tested on an Android phone. Bookings stay disabled. See [deployment and remaining scope](server/DEPLOYMENT.md) for the exact release gates and missing delivery/refund/deposit/extension/photo workflows.

Private local credential entry: `npm run setup:private`, then open http://127.0.0.1:5186/. This saves a verified connection in the ignored `.env.server.local` file. Do not deploy the setup server.

GitHub source: https://github.com/prxem-stack/a-ride-rentals (private). No Render service has been deployed.

## Latest non-payment work

Date/time availability checks and pickup/delivery/return-collection requests are connected to API endpoints. Admin can review and advance service status; dispatch requires a confirmed rental. Online payment controls stay hidden unless PAYMENTS_ENABLED=true and provider keys are present. Booking confirmation still requires its existing identity/payment checks; deferring payment setup does not silently authorize unpaid handover.

Android debug artifact: `android/app/build/outputs/apk/debug/app-debug.apk` (0.3.0, build 5). Build completed successfully; this is a development package with no live backend configured. SHA256: 06c70443af4788be9fb237019ee41c84d08a598e3b9be7456bdb2603dd5560c2.
