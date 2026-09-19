# A-ride Supabase checkpoint

Project: owoysjrqvlmwjxcmybsc
URL: https://owoysjrqvlmwjxcmybsc.supabase.co
Organization: A-ride rentals (Free)

2026-09-19: Applied 202609190001_rental_core.sql through the SQL editor. Supabase returned success. Queried pg_class and table privileges: all nine rental tables exist, have RLS enabled, and deny SELECT to anon/authenticated. This intentionally prevents customer access until scoped policies are implemented and tested.

Vehicle rows include KTM, unavailable Apache, scooty and Elantra. Pickup locations remain unconfirmed. Schema includes exclusion constraint to prevent overlapping active reservations and maintenance.

Not completed: storage bucket creation (editor paste failed; do not assume created), auth configuration, customer RLS policies, admin membership, payment processing, Render migration/deployment and mobile connection. Existing app remains an offline early-access build. No service key or database password stored here.

Phone/password configuration attempt: owner approved Phone ON / confirmation OFF. Supabase dashboard Save rejected the configuration because Twilio Account SID, Auth Token and Message Service SID are required even with confirmations off. No provider configuration was saved. Dropdown has Twilio, Messagebird, Textlocal, Vonage, Twilio Verify; no None option. Do not use fake provider credentials or static test OTPs to bypass this. Owner explicitly wants no OTP and has no SMS provider; next implementation must use a supported no-SMS auth configuration or a secure app-owned phone/password backend, with unverified numbers and separate administrator enrollment.
