"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { APPLY_BOOKING_URL, START } from "@/lib/content";
import s from "./Calendly.module.css";

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (opts: { url: string; parentElement: HTMLElement }) => void;
    };
  }
}

/* CALENDLY — moved here verbatim from the retired /start route's
   StartCalendly.tsx. Client brief, 16 Sept, merge of / and /start: position
   14 of the merged page is "CLOSING + CALENDLY — Closing, plus the Calendly
   embed from StartCalendly." Rendered inside Closing.tsx, right after the
   primary "Send an Enquiry" CTA — the same relationship it had to the
   primary CTA on /start (see StartFinalCta.tsx's old header, now retired
   along with the rest of that route): an alternate path for a visitor who
   would rather pick a call time than fill the form, offered next to the
   primary path, not instead of it.

   `APPLY_BOOKING_URL` (lib/content.ts) is the same real, client-confirmed
   link ApplyPage.tsx already links out to.

   LOADING SEQUENCE, each step deliberate:
     1. Nothing Calendly-related exists in the DOM at first paint. A plain
        div reserves the widget's real height (630px is Calendly's own
        documented default inline height) so nothing shifts layout later —
        client brief: "must not shift layout when it loads."
     2. An IntersectionObserver on that div is the only thing watching for
        anything, until the section is within 200px of the viewport. Closing
        is the page's last section before the footer, so on a typical scroll
        this never loads Calendly's script at all for a visitor who converts
        on an earlier CTA — exactly the point of gating a third-party script
        behind intent.
     3. Only THEN does next/script mount, with `strategy="lazyOnload"` —
        node_modules/next/dist/docs/.../script.md names "social media
        widgets" as this strategy's own example use case, distinct from
        `afterInteractive` (used for GA4 in components/analytics/Analytics.tsx,
        which needs to attach sooner since it should capture the visit as
        early as reasonably possible).
     4. `onLoad` calls Calendly's own `initInlineWidget` against the
        reserved div. `onError` — or `initInlineWidget` simply never having
        run — leaves `ready` false, and the plain link below is what a
        visitor sees instead: never a broken empty box, never a fabricated
        "widget" that is actually just blank. */
export function Calendly() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* A DEADLINE, because "still loading" is not a state a visitor should sit
     in indefinitely. next/script can legitimately never run its onLoad: the
     request can be blocked by an ad blocker or a corporate proxy, or simply
     hang. Without this, `ready` and `failed` both stay false forever and the
     section holds a permanent progress message where a booking calendar was
     promised, which is the same "reads as frozen, not loading" failure the
     September strategy review raised about the mobile menu (item 16).
     Eight seconds is well past a normal load on a slow connection and well
     short of a visitor concluding the page is broken. */
  useEffect(() => {
    if (!nearViewport || ready) return;
    const t = setTimeout(() => setFailed(true), 8000);
    return () => clearTimeout(t);
  }, [nearViewport, ready]);

  return (
    <div className={s.wrap} ref={wrapRef}>
      <p className={s.title}>{START.calendly.title}</p>
      <p className={s.body}>{START.calendly.body}</p>
      <p className={s.note}>{START.calendly.note}</p>

      {/* THE LINK'S LABEL NEVER SAYS "LOADING". It used to: the anchor's own
          text was the loading message until the script resolved, which meant
          a screen reader announced a link called "Loading the booking
          calendar", and a visitor whose network or ad blocker ate Calendly's
          script was left with a dead-looking status message that happened to
          be clickable. The status line and the link are now two separate
          things: the link always says where it goes and always works, and the
          status above it only reports progress. */}
      <div className={s.widget} data-ready={ready || undefined}>
        {!ready && (
          <div className={s.fallback}>
            {!failed && <p className={s.fallbackStatus}>Loading the booking calendar…</p>}
            <a href={APPLY_BOOKING_URL} target="_blank" rel="noreferrer" className={s.fallbackLink}>
              {START.calendly.fallback}
            </a>
          </div>
        )}
        <div ref={widgetRef} className={s.embed} aria-hidden={!ready} />
      </div>

      {nearViewport && (
        <Script
          src="https://assets.calendly.com/assets/external/widget.js"
          /* `afterInteractive`, NOT `lazyOnload`, and the distinction matters
             because this Script is already conditional. The gate on this
             third-party request is the IntersectionObserver above: nothing is
             requested until the reader is within 200px of the section, so a
             visitor who converts on an earlier CTA never pays for Calendly at
             all. `lazyOnload` waits for the window load event AND then
             browser idle ON TOP of that gate, and this page deliberately
             keeps the network busy after load with a deferred hero video —
             so idle can arrive very late or, when the tab is backgrounded or
             throttled, not at all. Observed exactly that on /start before the
             merge: scrolled to the section, waited, and the script element
             never mounted. One gate, not two. */
          strategy="afterInteractive"
          onLoad={() => {
            try {
              if (window.Calendly && widgetRef.current) {
                window.Calendly.initInlineWidget({
                  url: APPLY_BOOKING_URL,
                  parentElement: widgetRef.current,
                });
                setReady(true);
              } else {
                setFailed(true);
              }
            } catch {
              setFailed(true);
            }
          }}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
