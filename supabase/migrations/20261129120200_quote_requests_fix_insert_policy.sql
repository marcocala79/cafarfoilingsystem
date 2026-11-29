-- Fix the public INSERT policy on quote_requests.
--
-- The table shipped with `for insert to anon with check (true)`. That worked
-- with the new sb_publishable key but NOT with the legacy anon JWT the frontend
-- actually uses (PostgREST rejected it with RLS error 42501 / HTTP 401). The
-- working contact_submissions table has no role restriction, so align with it:
-- an unqualified policy applies to PUBLIC (anon and authenticated alike), which
-- both key types satisfy. The table stays write-only — there is still no
-- SELECT / UPDATE / DELETE policy for the public.

drop policy if exists "anon insert quote requests" on public.quote_requests;

create policy "Anyone can submit a quote request"
  on public.quote_requests
  for insert
  with check (true);
