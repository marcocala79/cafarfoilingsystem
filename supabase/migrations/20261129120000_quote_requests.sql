-- Quote & preorder requests from the /quote (EN) and /it/preventivo (IT) page.
--
-- Same shape as contact_submissions / simulator_leads: the public form inserts
-- with the anon key, RLS allows only INSERT, and a separate migration adds an
-- AFTER INSERT trigger that emails the CAFAR inbox via pg_net. No SELECT for the
-- public; the row is never read back from the browser.

create table if not exists public.quote_requests (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  first_name   text not null check (char_length(first_name) between 1 and 80),
  last_name    text not null check (char_length(last_name) between 1 and 80),
  contact_type text not null check (contact_type in
                 ('armatore','skipper','cantiere','progettista','organizzazione','altro')),
  email        text not null check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  phone        text,
  boat         text not null check (char_length(boat) between 1 and 200),
  interest     text not null check (interest in ('preventivo','preordine','studio-vpp')),
  message      text not null check (char_length(message) between 1 and 2000),
  lang         text,
  source       text default 'quote-page'
);

alter table public.quote_requests enable row level security;

drop policy if exists "anon insert quote requests" on public.quote_requests;
create policy "anon insert quote requests" on public.quote_requests
  for insert to anon with check (true);
-- No SELECT / UPDATE / DELETE policy for anon: the table is write-only from the web.
