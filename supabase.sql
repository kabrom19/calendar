-- Выполнить один раз: Supabase → SQL Editor. Email должен совпадать с js/config.js.
create extension if not exists btree_gist;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date date not null,
  time time not null,
  "endTime" time not null check ("endTime" > time),
  "roomId" text not null,
  place text not null,
  faculty text not null,
  category text not null,
  organizer text not null,
  contact text default '',
  description text default '',
  -- одна аудитория не может быть занята дважды в одно время
  exclude using gist (
    (case when "roomId" = 'other' then lower(trim(place)) else "roomId" end) with =,
    tsrange(date + time, date + "endTime") with &&
  )
);

alter table public.events enable row level security;
grant select, insert, update, delete on public.events to authenticated;

create policy "only team" on public.events for all to authenticated
  using ((auth.jwt() ->> 'email') = 'rkabulov17@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'rkabulov17@gmail.com');
