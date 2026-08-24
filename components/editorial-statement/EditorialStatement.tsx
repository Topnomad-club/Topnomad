"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { CulturalLoop } from "./CulturalLoop";
import s from "./EditorialStatement.module.css";

/* ==========================================================================
   THE PULL QUOTE + THE DANCE — §16, §17, §42.

   §16 asks for a cinematic pause and §17 for a human interruption, and they
   are written as one continuous sequence: the page goes quiet, the ground
   changes, the quote resolves, the footage enters, the scene holds, and then
   it hands off. So this is one scene, not a quote section followed by a
   video section — and the video opens out of the quote's own centre rather
   than appearing beside it.

   Like Story, the whole choreography is derived in CSS from one scalar. The
   phase map lives in EditorialStatement.module.css; this file writes --q and
   otherwise stays out of the way.
   ========================================================================== */

/* The page's single loud moment. Three lines, each clipped and rising in
   turn, so the argument lands in beats rather than arriving as a block.

   The line it replaced — "Trust is the thing we actually sell." — was true
   but abstract. This one names the actual product: not the destination, the
   fact that somebody already went. That is what the masquerade immediately
   underneath is evidence OF, which is why the statement and the footage now
   belong in the same scene.

   `cue` is where each line begins rising, in section progress. */
const LINES = [
  { text: "We don't sell places.", cue: 0.16 },
  { text: "We sell the fact that", cue: 0.205 },
  { text: "someone went first.", cue: 0.25 },
];

/* Not a citation in the attribution sense — a second beat that turns the
   claim toward the footage. The dance is the case in point: it is not a
   thing anyone can book.

   It replaces "Why there are no prices on this page", which explained a
   pricing policy directly above a masquerade and read as a caption for it.
   The no-prices point is not restated elsewhere; Story already carries it
   ("not a marketplace, and not a booking engine"). */
const BEAT = "Nobody books this. Somebody arranges it.";

export function EditorialStatement() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (q) => {
    scene.current?.style.setProperty("--q", String(q));
  });

  /* WRITE IT ONCE ON MOUNT TOO, not only on change. `useMotionValueEvent`
     fires on CHANGE — if a reader arrives with the section already at its
     final progress (a restored scroll position, an in-page anchor, a
     hot reload), no change ever occurs and the section is left sitting at
     its opening state: ground unfilled, image at zero opacity. Seeding from
     the current value closes that whole class of failure. */
  useEffect(() => {
    scene.current?.style.setProperty("--q", String(scrollYProgress.get()));
  }, [scrollYProgress]);


  /* WHEN TO FETCH THE FOOTAGE (§44).
     This observer watches the TRACK, which is never clipped. It cannot live
     inside the plate: §17 needs the plate fully closed until it opens, and a
     closed clip-path has zero intersection area, so an observer in there
     would never fire and the video would never load — silently, with a
     correct-looking DOM. That failure is already on this project's record;
     this is the shape that avoids it.

     One viewport of warning, so playback has started by the time the crop
     opens rather than beginning with a stall. */
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      className={s.track}
      ref={track}
      id="statement"
      aria-labelledby="statement-h"
    >
      <div className={s.scene} ref={scene}>
        {/* The ground rises over the cream rather than cross-fading into it. */}
        <div className={s.field} aria-hidden="true" />

        <blockquote className={s.quote}>
          <p id="statement-h" className={`display ${s.lines}`}>
            {LINES.map(({ text, cue }) => (
              <span key={text} className={s.line}>
                <span
                  className={s.lineInner}
                  style={{ "--cue": cue } as React.CSSProperties}
                >
                  {text}
                </span>
              </span>
            ))}
          </p>
          <cite className={s.cite}>{BEAT}</cite>
        </blockquote>

        {/* §17 — no card, no frame, no play affordance. The plate is a crop
            that opens; CulturalLoop decides whether that crop contains the
            footage or its poster still.

            The figure spans the scene and carries nothing visual: the crop
            and the growth live on .plate, the caption sits outside it. A
            figcaption has to be a child of its own figure, and the caption
            must not inherit the plate's scale — this is the arrangement that
            satisfies both. */}
        {/* §21 — arrives after the footage has moved aside */}
        <aside className={s.aside}>
          <p className={`display ${s.asideTitle}`}>Unforgettable experiences.</p>
          <p className={s.asideBody}>
            The part of a trip nobody can plan for you. We arrange it anyway, and
            then we get out of the way.
          </p>
        </aside>

        <figure className={s.figure}>
          <div className={s.plate}>
            <CulturalLoop near={near} />
          </div>
          <figcaption className={s.cap}>
            Lagos — a masquerade at a client event
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
