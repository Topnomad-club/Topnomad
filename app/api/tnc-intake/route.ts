import { NextResponse } from "next/server";
import { Resend } from "resend";
import { APPLY_MIN_QUALIFYING_BUDGET, EMAIL_RE, FORMS_RECIPIENT } from "@/lib/content";
import { enquiryErrors } from "@/lib/gpt_enquiry";
import { sendFailureAlert } from "@/lib/notifyFailure";

/* ==========================================================================
   /apply's endpoint. Mirrors app/api/enquiry/route.ts — same env var, same
   "never fabricate success" rule — but this one also carries the actual
   qualification decision, not just a send/fail result.

   THE GATE LIVES ON THE SERVER, NOT JUST IN THE UI. A network failure leaves
   answers available for retry, without a WhatsApp handoff. Email delivery
   failure is distinct from qualification and is reported truthfully. */

const attempts = new Map<string, { count: number; expires: number }>();

const CORE_KEYS = new Set([
  "name",
  "email",
  "whatsapp",
  "traveller_type",
  "destinations",
  "group_size",
  "purpose",
  "concerns",
  "budget",
  "stay_preference",
  "concierge",
  "premium",
  "timestamp",
]);

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    const raw: unknown = await req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw) || Object.keys(raw).length > 24 || Object.values(raw).some((value) => typeof value !== "string" || value.length > 1500)) throw new Error("Invalid body");
    body = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, (value as string).trim()]));
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const whatsapp = (body.whatsapp ?? "").trim();
  const budget = (body.budget ?? "").trim();

  const errors = enquiryErrors({ ...body, stayPreference: body.stay_preference, travellerType: body.traveller_type, groupSize: body.group_size, destinations: body.destinations?.split(",").map((country) => country.trim()) });
  if (Object.keys(errors).length) return NextResponse.json({ error: "Please check the required answers.", fields: errors }, { status: 400 });
  const now = Date.now();
  for (const [key, value] of attempts) if (value.expires < now) attempts.delete(key);
  const identity = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const attempt = attempts.get(identity) ?? { count: 0, expires: now + 600000 };
  if (attempt.count >= 5 || attempts.size >= 5000) return NextResponse.json({ error: "Please wait before trying again." }, { status: 429 });
  attempts.set(identity, { ...attempt, count: attempt.count + 1 });

  const routing = budget === APPLY_MIN_QUALIFYING_BUDGET ? "NOT_VALIDATED" : "VALIDATED";

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set — application could not be sent.");
    /* The routing decision still stands even if the notification email
       cannot send — a visitor who qualifies should still see the booking
       link. What fails silently here is OUR copy of the record, not
       theirs; worth alerting on separately, not worth blocking them for. */
    return NextResponse.json({ ok: true, routing, delivered: false });
  }

  const extra = Object.entries(body).filter(
    ([k, v]) => !CORE_KEYS.has(k) && v && String(v).trim()
  );

  const lines = [
    `Routing: ${routing}`,
    `Name: ${name}`,
    `Email: ${email}`,
    whatsapp ? `WhatsApp/Telegram: ${whatsapp}` : null,
    body.traveller_type ? `Traveller type: ${body.traveller_type}` : null,
    body.destinations ? `Destinations: ${body.destinations}` : null,
    body.group_size ? `Group size: ${body.group_size}` : null,
    body.purpose ? `Trip purpose: ${body.purpose}` : null,
    body.concerns ? `Concerns: ${body.concerns}` : null,
    `Budget: ${budget}`,
    body.stay_preference ? `Usual stay: ${body.stay_preference}` : null,
    body.concierge ? `Concierge importance: ${body.concierge}` : null,
    body.premium ? `Premium services: ${body.premium}` : null,
    ...extra.map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)}: ${v}`),
  ].filter(Boolean);

  const esc = (v: string) =>
    v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#0b0b0b">
${lines.map((l) => `<p style="margin:0 0 8px">${esc(String(l))}</p>`).join("\n")}
</div>`;

  const resend = new Resend(apiKey);
  let delivered = true;
  try {
    const { data, error } = await resend.emails.send({
      // Verified domain sender, per revision item 12 — requires topnomads.club
      // to be verified in the Resend dashboard; sends fail until it is.
      from: "Top Nomads applications <info@topnomads.club>",
      to: FORMS_RECIPIENT,
      replyTo: email,
      subject: `New application: ${routing === "VALIDATED" ? "qualified" : "not qualified"} (${name})`,
      text: lines.join("\n"),
      html,
    });
    if (error || !data?.id) {
      delivered = false;
      console.error("Resend error:", error);
      await sendFailureAlert(resend, "Application", error?.message ?? "Delivery was not acknowledged", body);
    }
  } catch (err) {
    delivered = false;
    console.error("Application email failed to send:", err);
    await sendFailureAlert(
      resend,
      "Application",
      err instanceof Error ? err.message : "Unknown error",
      body
    );
  }

  /* The routing decision returns regardless of whether the notification
     email itself succeeded — see the comment above. */
  return NextResponse.json({ ok: true, routing, delivered });
}
