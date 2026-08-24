"use client";

import { CONTACT } from "@/lib/content";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import { MagneticButton } from "@/components/ui/MagneticButton";
import s from "./Hero.module.css";

/* THE ARRIVAL — the page must feel like it opened, not like it loaded.
 *
 * The choreography itself lives in Hero.module.css and runs on CSS keyframes
 * so it starts at first paint instead of waiting for hydration; the header
 * comment there records what that fixed and why it is not a style preference.
 * This component contributes only the structure the animation needs — each
 * headline line inside its own clip — plus the interactive behaviour that
 * genuinely requires JavaScript.
 *
 * Nothing is hidden long enough to read as a wait, and the photograph is
 * fully visible from the first frame. §6 forbids a loader. */

const LINES = ["Africa,", "handled."];

export function HeroText() {
  const { navigate } = usePageTransition();

  return (
    <div className={s.inner}>
      <span className={`kicker ${s.kicker}`}>
        {/* clipped, so the kicker rises into frame (§9, 250ms) */}
        <span className={s.kickerInner}>Curated travel across Africa</span>
      </span>

      <h1 className={`display ${s.title}`}>
        {LINES.map((line) => (
          <span key={line} className={s.line}>
            <span className={s.lineInner}>{line}</span>
          </span>
        ))}
      </h1>

      <p className={s.sub}>
        Every route researched, every stay booked, every detail checked — before any of
        it reaches you.
      </p>

      <div className={s.acts}>
        {/* Magnetic pull is for this button and no other on the page (§38). */}
        <span className={s.act}>
          <MagneticButton
            magnetic
            href="#enquire"
            className={`${s.btn} ${s.solid}`}
            onClick={(e) => {
              e.preventDefault();
              navigate("#enquire");
            }}
          >
            Plan Your Trip
          </MagneticButton>
        </span>

        <span className={s.act}>
          <MagneticButton
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noreferrer"
            className={`${s.btn} ${s.glass}`}
          >
            Message on WhatsApp
          </MagneticButton>
        </span>
      </div>
    </div>
  );
}
