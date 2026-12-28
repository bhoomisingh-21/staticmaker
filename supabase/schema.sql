-- burrow: users and sign-ins. Paste this whole file into Supabase → SQL Editor → New query → Run. Safe to run twice.

create table if not exists public.users (
  id            bigint generated always as identity primary key,
  email         text unique not null,
  name          text,
  picture       text,
  first_method  text,                       -- how they signed up: google | email
  last_method   text,
  country       text,
  first_seen    timestamptz not null default now(),
  last_seen     timestamptz not null default now(),
  login_count   integer not null default 1,
  plan          text not null default 'free',
  credits       integer not null default 6   -- for the credit plans later
);

create table if not exists public.logins (
  id         bigint generated always as identity primary key,
  email      text not null references public.users(email) on delete cascade,
  at         timestamptz not null default now(),
  method     text,
  device     text,                          -- mobile | desktop
  country    text
);
create index if not exists logins_email_at on public.logins (email, at desc);

-- Only the server (service key) can read or write these. Nobody can read them from a browser.
alter table public.users  enable row level security;
alter table public.logins enable row level security;

-- One call per sign-in: adds the user (or updates them) and logs the sign-in. Returns true the first time.
create or replace function public.record_login(p_email text, p_name text, p_picture text, p_method text, p_device text, p_country text)
returns boolean language plpgsql security definer set search_path = public as $$
declare is_new boolean;
begin
  insert into users (email, name, picture, first_method, last_method, country)
  values (lower(p_email), p_name, p_picture, p_method, p_method, p_country)
  on conflict (email) do update set
    name = coalesce(nullif(excluded.name, ''), users.name),
    picture = coalesce(nullif(excluded.picture, ''), users.picture),
    last_method = excluded.last_method,
    country = coalesce(excluded.country, users.country),
    last_seen = now(),
    login_count = users.login_count + 1
  returning (xmax = 0) into is_new;
  insert into logins (email, method, device, country) values (lower(p_email), p_method, p_device, p_country);
  return is_new;
end $$;
revoke all on function public.record_login from public, anon, authenticated;
grant execute on function public.record_login to service_role;

-- Data deletion requests: delete from users where email = '...';  (their sign-ins go with it)
--                         delete from events where email = '...';

-- Early access list for burrow Ad Library (Spy) and burrow Ads Manager (Test), from the homepage
create table if not exists public.waitlist (
  id      bigint generated always as identity primary key,
  email   text not null,
  tool    text not null,               -- ad-library | ads-manager
  country text,
  at      timestamptz not null default now(),
  unique (email, tool)
);
alter table public.waitlist enable row level security;

-- What people do on the site: page views and actions (made an ad, downloaded, used a tool…), for the /admin dashboard.
-- email is set when they're signed in; vid is an anonymous visitor id (a cookie) so visits before sign-in count too.
-- Never holds prompts, uploads or anything they typed: only the action, the page and a few options.
create table if not exists public.events (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  email   text,
  vid     text,
  event   text not null,
  path    text,
  props   jsonb,
  device  text,
  country text
);
create index if not exists events_at on public.events (at desc);
create index if not exists events_email_at on public.events (email, at desc);
alter table public.events enable row level security;
-- Old events can be cleared now and then:  delete from events where at < now() - interval '180 days';
