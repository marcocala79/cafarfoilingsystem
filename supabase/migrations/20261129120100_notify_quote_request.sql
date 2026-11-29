-- Email notification for new quote / preorder requests.
--
-- Every INSERT on public.quote_requests asks the notify-quote-request edge
-- function to email contact@cafarfoilingsystem.com. The call is made from the
-- database with pg_net, never from the visitor's browser, so it cannot be
-- skipped or forged by tampering with the page. Only the row id travels in the
-- request: the function reads the row back with the service role key and marks
-- notified_at, so the endpoint needs no shared secret and each request is
-- emailed at most once. Mirrors notify_simulator_lead.

create extension if not exists pg_net;

-- Bookkeeping column, also the de-duplication guard.
alter table public.quote_requests
  add column if not exists notified_at timestamptz;

comment on column public.quote_requests.notified_at is
  'When the request notification email was sent. NULL = not notified yet.';

-- The public insert policy lets anyone set any column, so make sure a crafted
-- insert cannot pre-fill notified_at and silence its own email.
create or replace function public.quote_requests_clear_notified_at()
returns trigger
language plpgsql
as $$
begin
  new.notified_at := null;
  return new;
end;
$$;

drop trigger if exists quote_requests_clear_notified_at on public.quote_requests;
create trigger quote_requests_clear_notified_at
  before insert on public.quote_requests
  for each row execute function public.quote_requests_clear_notified_at();

-- Fire the edge function after the row is committed and visible.
create or replace function public.notify_quote_request()
returns trigger
language plpgsql
security definer
set search_path = net, extensions, public
as $$
begin
  perform http_post(
    url := 'https://fidxufctnsfqfxfrbdov.supabase.co/functions/v1/notify-quote-request',
    body := jsonb_build_object('quote_id', new.id),
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 5000
  );
  return new;
exception
  when others then
    -- A notification problem must never cost us the request itself.
    raise warning 'notify_quote_request failed for %: %', new.id, sqlerrm;
    return new;
end;
$$;

alter function public.notify_quote_request() owner to postgres;
alter function public.quote_requests_clear_notified_at() owner to postgres;

drop trigger if exists quote_requests_notify on public.quote_requests;
create trigger quote_requests_notify
  after insert on public.quote_requests
  for each row execute function public.notify_quote_request();
