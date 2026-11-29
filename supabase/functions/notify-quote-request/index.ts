// Sends an email to the CAFAR inbox for every new row in public.quote_requests.
//
// Invoked server-side only, by the AFTER INSERT trigger on quote_requests (see
// the notify_quote_request migration), never by the visitor's browser.
//
// The trigger posts only the request's id. This function then reads the row with
// the service role key — injected into the runtime by Supabase, not stored in
// this repo — and claims it by setting notified_at in the same statement. So the
// email content always comes from the database, and each request is emailed at
// most once. Mirrors notify-simulator-lead.

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const TO = "contact@cafarfoilingsystem.com";
const FROM = "CAFAR Quote <noreply@cafarfoilingsystem.com>";

interface Quote {
  id: string;
  first_name: string | null;
  last_name: string | null;
  contact_type: string | null;
  email: string | null;
  phone: string | null;
  boat: string | null;
  interest: string | null;
  message: string | null;
  lang: string | null;
  source: string | null;
  created_at: string | null;
}

const CONTACT_TYPE_LABELS: Record<string, string> = {
  armatore: "Armatore",
  skipper: "Skipper",
  cantiere: "Cantiere",
  progettista: "Progettista",
  organizzazione: "Organizzazione",
  altro: "Altro",
};

const INTEREST_LABELS: Record<string, string> = {
  preventivo: "Preventivo",
  preordine: "Preordine",
  "studio-vpp": "Studio VPP sulla barca",
};

/** Escape before interpolating into HTML: the fields are visitor input. */
function esc(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("it-IT", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Europe/Rome",
  }).format(d) + " (Europe/Rome)";
}

function row(label: string, value: string): string {
  return `<tr>
      <td style="padding:6px 16px 6px 0;vertical-align:top;color:#5b7280;white-space:nowrap">${label}</td>
      <td style="padding:6px 0;vertical-align:top;color:#0d2430"><strong>${value}</strong></td>
    </tr>`;
}

function buildEmail(q: Quote) {
  const first = (q.first_name ?? "").trim();
  const last = (q.last_name ?? "").trim();
  const type = (q.contact_type ?? "").trim();
  const interest = (q.interest ?? "").trim();
  const boat = (q.boat ?? "").trim();
  const typeLabel = CONTACT_TYPE_LABELS[type.toLowerCase()] ?? type ?? "—";
  const interestLabel = INTEREST_LABELS[interest.toLowerCase()] ?? interest ?? "—";
  const fullName = [first, last].filter(Boolean).join(" ") || "(senza nome)";

  const subject = `Richiesta CAFAR: ${fullName} · ${interestLabel}${boat ? ` · ${boat}` : ""}`;

  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#f4f7f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #dde7ea;border-radius:10px;padding:24px">
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#2c687f">CAFAR — Preventivo e preordine</p>
    <h1 style="margin:0 0 20px;font-size:20px;color:#0d2430">Nuova richiesta di preventivo / preordine</h1>
    <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5">
      ${row("Nome", esc(first) || "—")}
      ${row("Cognome", esc(last) || "—")}
      ${row("Tipo", esc(typeLabel) || "—")}
      ${row("Interesse", esc(interestLabel) || "—")}
      ${row("Barca / classe / LOA", esc(boat) || "—")}
      ${row("Email", `<a href="mailto:${esc(q.email)}" style="color:#1d5f78">${esc(q.email)}</a>`)}
      ${q.phone ? row("Telefono", esc(q.phone)) : ""}
      ${row("Lingua", esc((q.lang ?? "").toUpperCase()) || "—")}
      ${row("Data", esc(formatDate(q.created_at)))}
      ${q.source ? row("Origine", esc(q.source)) : ""}
    </table>
    <div style="margin-top:20px;padding-top:16px;border-top:1px solid #e6eef1">
      <p style="margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5b7280">Messaggio</p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#0d2430;white-space:pre-wrap">${esc(q.message) || "—"}</p>
    </div>
    <p style="margin:20px 0 0;font-size:12px;color:#8aa1ab">
      Rispondi a questa email per scrivere direttamente al richiedente · id ${esc(q.id)}
    </p>
  </div>
</body></html>`;

  const text = [
    `Nuova richiesta di preventivo / preordine CAFAR`,
    ``,
    `Nome:       ${first || "—"}`,
    `Cognome:    ${last || "—"}`,
    `Tipo:       ${typeLabel || "—"}`,
    `Interesse:  ${interestLabel || "—"}`,
    `Barca:      ${boat || "—"}`,
    `Email:      ${q.email ?? "—"}`,
    q.phone ? `Telefono:   ${q.phone}` : "",
    `Lingua:     ${(q.lang ?? "").toUpperCase() || "—"}`,
    `Data:       ${formatDate(q.created_at)}`,
    q.source ? `Origine:    ${q.source}` : "",
    ``,
    `Messaggio:`,
    q.message ?? "—",
    ``,
    `id ${q.id}`,
  ].filter((l) => l !== "").join("\n");

  return { subject, html, text };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");
    if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
      throw new Error("Supabase runtime environment not available");
    }

    const payload = await req.json().catch(() => ({}));
    const quoteId: unknown = payload?.quote_id ?? payload?.record?.id ?? payload?.id;

    if (typeof quoteId !== "string" || !/^[0-9a-f-]{36}$/i.test(quoteId)) {
      return new Response(JSON.stringify({ error: "quote_id missing or malformed" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Claim the request: returns the row only the first time it is notified.
    const claim = await fetch(
      `${SUPABASE_URL}/rest/v1/quote_requests?id=eq.${quoteId}&notified_at=is.null`,
      {
        method: "PATCH",
        headers: {
          apikey: SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ notified_at: new Date().toISOString() }),
      },
    );

    if (!claim.ok) {
      throw new Error(`Could not read request: HTTP ${claim.status} ${await claim.text()}`);
    }

    const rows: Quote[] = await claim.json();
    if (rows.length === 0) {
      console.log(`quote ${quoteId}: nothing to notify (unknown or already sent)`);
      return new Response(JSON.stringify({ skipped: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const quote = rows[0];
    const { subject, html, text } = buildEmail(quote);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        subject,
        html,
        text,
        ...(quote.email ? { reply_to: quote.email } : {}),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      // Release the claim so a retry can still send it.
      await fetch(`${SUPABASE_URL}/rest/v1/quote_requests?id=eq.${quote.id}`, {
        method: "PATCH",
        headers: {
          apikey: SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notified_at: null }),
      });
      console.error("Resend error:", data);
      throw new Error(data?.message || `Resend failed with HTTP ${res.status}`);
    }

    console.log(`quote ${quote.id}: notification sent (resend id ${data?.id})`);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("notify-quote-request failed:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
