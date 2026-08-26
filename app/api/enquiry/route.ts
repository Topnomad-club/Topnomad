import { NextResponse } from "next/server";
import { Resend } from "resend";
import { CONTACT, ENQUIRY_TOPICS, type EnquiryTopic } from "@/lib/content";

/* ==========================================================================
   THE ENQUIRY ENDPOINT. One route behind the one form — see
   components/enquiry/. Every field EnquiryModal can send arrives here as a
   flat JSON object; this only knows `topic` by name, everything else is
   read generically so a new topic/field in lib/content.ts never needs a
   matching change here.

   REQUIRES `RESEND_API_KEY` IN THE ENVIRONMENT. Nothing here fabricates a
   success — a missing key or a failed send returns a real error and the
   client shows a real "that didn't send" message with a mailto fallback,
   never a fake confirmation. See the client for why that matters.
   ========================================================================== */

const TOPIC_LABEL: Record<EnquiryTopic, string> = Object.fromEntries(
  ENQUIRY_TOPICS.map((t) => [t.value, t.label])
) as Record<EnquiryTopic, string>;

/* Fields that are never topic-specific — everything else in the body is
   read back as "whatever the form asked for this topic". */
const CORE_KEYS = new Set(["topic", "name", "email", "phone", "message", "company"]);

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  /* Server-side honeypot check — the client already short-circuits on this,
     but a request can always skip the client. Respond as if it succeeded so
     a bot learns nothing about what tripped it. */
  if (body.company) {
    return NextResponse.json({ ok: true });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const topic = body.topic as EnquiryTopic;

  if (!name || !email || !TOPIC_LABEL[topic]) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set — enquiry could not be sent.");
    return NextResponse.json({ error: "Not configured." }, { status: 500 });
  }

  const extra = Object.entries(body).filter(
    ([k, v]) => !CORE_KEYS.has(k) && v && String(v).trim()
  );

  const lines = [
    `Topic: ${TOPIC_LABEL[topic]}`,
    `Name: ${name}`,
    `Email: ${email}`,
    body.phone ? `Phone: ${body.phone}` : null,
    ...extra.map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)}: ${v}`),
    body.message ? `\nMessage:\n${body.message}` : null,
  ].filter(Boolean);

  const esc = (v: string) =>
    v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#0b0b0b">
${lines.map((l) => `<p style="margin:0 0 8px">${esc(String(l)).replace(/\n/g, "<br/>")}</p>`).join("\n")}
</div>`;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: "Top Nomad enquiries <onboarding@resend.dev>",
      to: CONTACT.email,
      replyTo: email,
      subject: `New enquiry — ${TOPIC_LABEL[topic]} (${name})`,
      text: lines.join("\n"),
      html,
    });
    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: "Send failed." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Enquiry send failed:", err);
    return NextResponse.json({ error: "Send failed." }, { status: 502 });
  }
}
