BEGIN;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE SCHEMA IF NOT EXISTS aride;
REVOKE ALL ON SCHEMA aride FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON SCHEMA aride FROM anon'; END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON SCHEMA aride FROM authenticated'; END IF;
END $$;
CREATE TABLE IF NOT EXISTS aride.users (
 id uuid PRIMARY KEY, phone text UNIQUE NOT NULL, name text NOT NULL,
 password text NOT NULL, recovery_hash text NOT NULL, role text NOT NULL DEFAULT 'customer' CHECK(role IN ('customer','admin')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS aride.sessions (
 hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES aride.users(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS aride.limits (key text PRIMARY KEY, attempts integer NOT NULL, resets_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS aride.vehicles (
 id text PRIMARY KEY, name text NOT NULL, category text NOT NULL, six integer, daily integer NOT NULL,
 listed boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS aride.locations (id text PRIMARY KEY, name text NOT NULL, address text NOT NULL DEFAULT '', active boolean NOT NULL DEFAULT false);
CREATE TABLE IF NOT EXISTS aride.bookings (
 id uuid PRIMARY KEY, user_id uuid REFERENCES aride.users(id), vehicle_id text NOT NULL REFERENCES aride.vehicles(id),
 location_id text NOT NULL REFERENCES aride.locations(id), starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
 status text NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','confirmed','active','completed','cancelled','maintenance')),
 rental integer NOT NULL CHECK(rental>=0), delivery_address text NOT NULL DEFAULT '',
 delivery_status text NOT NULL DEFAULT 'not_requested', created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(ends_at>starts_at), EXCLUDE USING gist (vehicle_id WITH =, tstzrange(starts_at,ends_at,'[)') WITH &&)
 WHERE (status IN ('requested','confirmed','active','maintenance'))
);
CREATE TABLE IF NOT EXISTS aride.documents (
 id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES aride.users(id), kind text NOT NULL CHECK(kind IN ('license','masked_id')),
 mime text NOT NULL, bytes bytea NOT NULL CHECK(octet_length(bytes)<=5242880),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), note text NOT NULL DEFAULT '',
 expires_on date, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS aride.payments (
 id uuid PRIMARY KEY, booking_id uuid NOT NULL REFERENCES aride.bookings(id), order_id text UNIQUE,
 payment_id text UNIQUE, amount integer NOT NULL CHECK(amount>0), status text NOT NULL DEFAULT 'created', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS aride.handover (
 booking_id uuid REFERENCES aride.bookings(id), phase text CHECK(phase IN ('pickup','return')),
 odometer integer CHECK(odometer>=0), fuel integer CHECK(fuel BETWEEN 0 AND 100), notes text NOT NULL DEFAULT '',
 PRIMARY KEY(booking_id,phase)
);
CREATE TABLE IF NOT EXISTS aride.audit (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor uuid REFERENCES aride.users(id), action text NOT NULL, target text, created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO aride.vehicles VALUES ('ktm','KTM','Bike',40000,70000,true),('apache','TVS Apache','Bike',40000,70000,false),('scooty','Scooty','Scooty',40000,70000,true),('elantra','Hyundai Elantra','Car',null,250000,true) ON CONFLICT DO NOTHING;
INSERT INTO aride.locations(id,name) VALUES ('shanghai','Shanghai'),('brussels','Brussels'),('bochum','Bochum'),('rimni','Rimni') ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS aride.services (
 id uuid PRIMARY KEY, booking_id uuid NOT NULL REFERENCES aride.bookings(id),
 kind text NOT NULL CHECK(kind IN ('delivery','collection')), address text NOT NULL, note text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','accepted','rejected','cancelled','on_the_way','arrived','completed')),
 admin_note text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS services_one_open ON aride.services(booking_id,kind) WHERE status IN ('requested','accepted','on_the_way','arrived');
REVOKE ALL ON ALL TABLES IN SCHEMA aride FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA aride FROM anon'; END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA aride FROM authenticated'; END IF;
END $$;
COMMIT;
