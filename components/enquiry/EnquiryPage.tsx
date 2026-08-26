"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { DateRangeField } from "./DateRangeField";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import {
  CONTACT,
  ENQUIRY_FIELDS,
  ENQUIRY_INTRO,
  ENQUIRY_TOPICS,
  type EnquiryTopic,
} from "@/lib/content";
import s from "./EnquiryPage.module.css";

/* ==========================================================================
   /enquire — the page every button on the site now leads to. See
   EnquiryProvider.tsx and lib/content.ts for why this replaced a modal.

   THE URL IS THE HAND-OFF. A button click builds `?topic=trip&tour=...`
   through EnquiryProvider's `open()`; this page reads those same params on
   mount to decide which of the five framings in ENQUIRY_INTRO to show and
   which field values arrive already filled in. That also makes the page a
   real, bookmarkable destination rather than state that only exists while
   a modal happens to be open.

   NAV AND FOOTER, LIKE ANY OTHER PAGE. Nav.tsx is normally rendered inside
   the homepage's sticky hero and reads `--k` from that takeover to know
   whether it should be visible — there is no hero here, so `--k` simply
   falls back to its default (0), which is the fully-visible resting state.
   It only needed a `position: sticky` wrapper of its own here, since on the
   homepage it is the hero's sticky pin that keeps it in place, not
   anything in Nav itself. */

const emptyValues = () => ({} as Record<string, string>);
const CORE_KEYS = new Set(["topic"]);

export function EnquiryPage() {
  const params = useSearchParams();
  const { navigate } = usePageTransition();

  const initialTopic = (params.get("topic") as EnquiryTopic) || "general";
  const [topic, setTopic] = useState<EnquiryTopic>(
    ENQUIRY_TOPICS.some((t) => t.value === initialTopic) ? initialTopic : "general"
  );
  const [values, setValues] = useState<Record<string, string>>(() => {
    const v = emptyValues();
    for (const [k, val] of params.entries()) if (!CORE_KEYS.has(k)) v[k] = val;
    return v;
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  /* SUCCESS REPLACES THE FORM IN PLACE, BUT THE SCROLL POSITION DOESN'T
     KNOW THAT. On a long form (mobile especially — a dozen fields deep by
     the time someone hits Send) the visitor is scrolled well down the
     page; the success block is much shorter than the form it replaces, so
     without this they land looking at the FOOTER, with "Got it." sitting
     above the fold they'd have to scroll back up to see. Client's report,
     26 Aug. */
  useEffect(() => {
    if (status === "success")
      sectionRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [status]);

  const setField = (key: string, v: string) =>
    setValues((prev) => ({ ...prev, [key]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (values.company) {
      setStatus("success");
      return;
    }
    setStatus("submitting");
    setError(null);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, ...values }),
      });
      if (!res.ok) throw new Error();
      setStatus("success");
    } catch {
      setStatus("idle");
      setError(
        `That didn't send. Try again, or email us directly at ${CONTACT.email}.`
      );
    }
  };

  const intro = ENQUIRY_INTRO[topic];
  const fields = ENQUIRY_FIELDS[topic];

  return (
    <>
      <div className={s.navWrap}>
        <Nav light />
      </div>

      <main className={s.section} ref={sectionRef}>
        <div className={s.inner}>
          {status === "success" ? (
            <div className={s.success}>
              <svg
                className={s.check}
                width="56"
                height="56"
                viewBox="0 0 56 56"
                aria-hidden="true"
              >
                <circle cx="28" cy="28" r="26" fill="none" strokeWidth="1.6" />
                <path d="M16 29 L24 37 L41 18" fill="none" strokeWidth="2.4" />
              </svg>
              <p className={`display ${s.successTitle}`}>Got it.</p>
              <p className={s.successBody}>
                We&rsquo;ll come back to you within one business day with something
                real.
              </p>
              <button
                type="button"
                className={s.homeLink}
                onClick={() => navigate("/")}
              >
                Back to the homepage
              </button>
            </div>
          ) : (
            <>
              <p className={`display ${s.title}`}>{intro.title}</p>
              <p className={s.intro}>{intro.body}</p>

              <form className={s.form} onSubmit={onSubmit}>
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className={s.hp}
                  value={values.company ?? ""}
                  onChange={(e) => setField("company", e.target.value)}
                />

                <label className={s.field}>
                  <span className={s.label}>What&rsquo;s this about</span>
                  <span className={s.selectWrap}>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as EnquiryTopic)}
                    >
                      {ENQUIRY_TOPICS.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </span>
                </label>

                <div className={s.row}>
                  <label className={s.field}>
                    <span className={s.label}>Name</span>
                    <input
                      type="text"
                      required
                      value={values.name ?? ""}
                      onChange={(e) => setField("name", e.target.value)}
                    />
                  </label>
                  <label className={s.field}>
                    <span className={s.label}>Email</span>
                    <input
                      type="email"
                      required
                      value={values.email ?? ""}
                      onChange={(e) => setField("email", e.target.value)}
                    />
                  </label>
                </div>

                <label className={s.field}>
                  <span className={s.label}>Phone (optional)</span>
                  <input
                    type="tel"
                    value={values.phone ?? ""}
                    onChange={(e) => setField("phone", e.target.value)}
                  />
                </label>

                {fields.map((f) => (
                  <Fragment key={f.key}>
                    {f.type === "daterange" ? (
                      <label className={s.field}>
                        <DateRangeField
                          label={f.label}
                          value={values[f.key] ?? ""}
                          onChange={(v) => setField(f.key, v)}
                        />
                      </label>
                    ) : f.type === "select" ? (
                      <label className={s.field}>
                        <span className={s.label}>{f.label}</span>
                        <span className={s.selectWrap}>
                          <select
                            value={values[f.key] ?? ""}
                            onChange={(e) => setField(f.key, e.target.value)}
                          >
                            <option value="" disabled>
                              Choose one
                            </option>
                            {f.options.map((o) => (
                              <option key={o} value={o}>
                                {o}
                              </option>
                            ))}
                          </select>
                        </span>
                      </label>
                    ) : (
                      <label className={s.field}>
                        <span className={s.label}>{f.label}</span>
                        <input
                          type="text"
                          placeholder={f.placeholder}
                          value={values[f.key] ?? ""}
                          onChange={(e) => setField(f.key, e.target.value)}
                        />
                      </label>
                    )}
                  </Fragment>
                ))}

                <label className={s.field}>
                  <span className={s.label}>Tell us more</span>
                  <textarea
                    rows={4}
                    value={values.message ?? ""}
                    onChange={(e) => setField("message", e.target.value)}
                  />
                </label>

                {error && <p className={s.error}>{error}</p>}

                <button
                  type="submit"
                  className={s.submit}
                  disabled={status === "submitting"}
                >
                  {status === "submitting" ? "Sending…" : "Send"}
                </button>
              </form>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
