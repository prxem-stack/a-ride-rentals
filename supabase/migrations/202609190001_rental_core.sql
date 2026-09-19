begin;
create extension if not exists btree_gist;
create table public.rental_vehicles (
 id text primary key, category text not null check(category in ('bike','scooty','car')),
 name text not null, six_hour_paise integer check(six_hour_paise >= 0),
 day_paise integer not null check(day_paise >= 0), listed boolean not null default false
);
create table public.rental_locations (
 id text primary key, name text not null, address text, confirmed boolean not null default false
);
create table public.rental_profiles (
 id uuid primary key references auth.users(id), full_name text not null default '',
 created_at timestamptz not null default now()
);
create table public.rental_admins (
 user_id uuid primary key references auth.users(id), created_at timestamptz not null default now()
);
create table public.rental_reservations (
 id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id),
 vehicle_id text not null references public.rental_vehicles(id),
 location_id text references public.rental_locations(id),
 starts_at timestamptz not null, ends_at timestamptz not null,
 kind text not null default 'rental' check(kind in ('rental','maintenance')),
 status text not null default 'requested' check(status in ('requested','confirmed','active','completed','cancelled','blocked')),
 rental_paise integer not null default 0 check(rental_paise >= 0),
 deposit_paise integer not null default 0 check(deposit_paise >= 0),
 delivery_address text, delivery_status text not null default 'not_requested'
 check(delivery_status in ('not_requested','requested','assigned','on_the_way','delivered','returned')),
 created_at timestamptz not null default now(), check(ends_at > starts_at),
 check(kind <> 'rental' or user_id is not null),
 exclude using gist(vehicle_id with =,tstzrange(starts_at,ends_at,'[)') with &&)
 where (status in ('requested','confirmed','active','blocked'))
);
create index rental_reservations_user on public.rental_reservations(user_id,created_at desc);
create table public.rental_documents (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
 kind text not null check(kind in ('license','masked_id')), object_path text not null unique,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 expires_on date, reviewed_by uuid references auth.users(id), reviewed_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.rental_payments (
 id uuid primary key default gen_random_uuid(), reservation_id uuid not null references public.rental_reservations(id),
 provider_order_id text unique, provider_payment_id text unique, amount_paise integer not null check(amount_paise > 0),
 currency text not null default 'INR' check(currency='INR'),
 status text not null default 'created' check(status in ('created','authorized','captured','failed','refunded','partially_refunded')),
 created_at timestamptz not null default now()
);
create table public.rental_handover (
 id uuid primary key default gen_random_uuid(), reservation_id uuid not null references public.rental_reservations(id),
 phase text not null check(phase in ('pickup','return')), odometer integer not null check(odometer >= 0),
 fuel_percent integer not null check(fuel_percent between 0 and 100), notes text not null default '',
 photo_paths text[] not null default '{}', recorded_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(), unique(reservation_id,phase)
);
create table public.rental_audit (
 id bigint generated always as identity primary key, actor_id uuid references auth.users(id),
 action text not null, target_id text not null, created_at timestamptz not null default now()
);
alter table public.rental_vehicles enable row level security;
alter table public.rental_locations enable row level security;
alter table public.rental_profiles enable row level security;
alter table public.rental_admins enable row level security;
alter table public.rental_reservations enable row level security;
alter table public.rental_documents enable row level security;
alter table public.rental_payments enable row level security;
alter table public.rental_handover enable row level security;
alter table public.rental_audit enable row level security;
revoke all on public.rental_vehicles,public.rental_locations,public.rental_profiles,public.rental_admins,public.rental_reservations,public.rental_documents,public.rental_payments,public.rental_handover,public.rental_audit from anon,authenticated;
insert into public.rental_vehicles values ('ktm','bike','KTM',40000,70000,true),('apache','bike','TVS Apache',null,70000,false),('scooty','scooty','Scooty',40000,70000,true),('elantra','car','Hyundai Elantra',null,250000,true);
insert into public.rental_locations(id,name) values ('shanghai','Shanghai'),('brussels','Brussels'),('bochum','Bochum'),('rimni','Rimni');
commit;
