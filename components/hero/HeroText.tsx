"use client";

import s from "./Hero.module.css";

/* THE ARRIVAL — the page must feel like it opened, not like it loaded.
 *
 * The choreography itself lives in Hero.module.css and runs on CSS keyframes
 * so it starts at first paint instead of waiting for hydration.
 *
 * SIMPLIFIED TO TWO WORDS, CENTRED — client's direction, 26 Aug, against a
 * reference (Joby): the kicker, the supporting line and the body CTA are
 * gone from here entirely. The video already establishes "Africa"; the
 * hero's own job now is just to say the promise plainly and get out of the
 * way. The CTA did not disappear — it moved into the nav bar's top-right
 * slot (Nav.tsx), which is also why nothing here needs a click handler any
 * more. */

const LINES = ["Africa", "Handled."];

export function HeroText() {
  return (
    <div className={s.inner}>
      <h1 className={`display ${s.title}`}>
        {LINES.map((line) => (
          <span key={line} className={s.line}>
            <span className={s.lineInner}>{line}</span>
          </span>
        ))}
      </h1>
    </div>
  );
}
