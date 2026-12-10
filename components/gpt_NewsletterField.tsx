"use client";

import { useId, useRef, useState } from "react";
import { subscribe } from "./gpt_subscribe";
import styles from "./gpt_ClosingInvitation.module.css";
import CampaignGlyph from "./gpt_CampaignGlyph";

export default function NewsletterField() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const company = useRef<HTMLInputElement>(null);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    const result = await subscribe({ email, company: company.current?.value ?? "" });
    setMessage(result.message);
    if (result.ok) { setState("done"); setEmail(""); }
    else setState("error");
  }

  if (state === "done") return <p className={styles.newsletterDone} role="status">{message}</p>;

  return <form className={styles.newsletterForm} onSubmit={send} noValidate>
    <label className={styles.srOnlyLabel} htmlFor={`${id}-email`}>Your email address</label>
    <div className={styles.newsletterRow}>
      <input
        id={`${id}-email`} type="email" name="email" inputMode="email" autoComplete="email"
        placeholder="your@email.com" maxLength={254} required value={email}
        aria-invalid={state === "error"} aria-describedby={message ? `${id}-status` : undefined}
        onChange={(event) => { setEmail(event.target.value); if (state === "error") { setState("idle"); setMessage(""); } }}
      />
      <button type="submit" disabled={state === "sending"} aria-label="Sign up for updates">
        {state === "sending" ? "Sending" : "Sign up"}
        <span><CampaignGlyph name="arrow-up-right" size={18} /></span>
      </button>
    </div>
    {/* Named like a real field so a bot fills it; never shown to people. */}
    <input ref={company} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.newsletterTrap} />
    <p id={`${id}-status`} className={state === "error" ? styles.newsletterError : styles.newsletterNote} role={state === "error" ? "alert" : "status"}>
      {message || "No commitment. Leave whenever you like."}
    </p>
  </form>;
}
