"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { CulturalLoop } from "./CulturalLoop";
import s from "./EditorialStatement.module.css";

/* THE TYPEWRITER BEAT — client, 16 Sept, second instruction of the day:
   "after the 'Unforgettable experiences' text animates then you animate in
   those text... as a block of text with a related header... like a
   typewriter, with the '|' [cursor]."

   THIS MOVES THE COMPLIANCE COPY FROM THE OPENING OF THE SCENE TO ITS CLOSE.
   It was the first thing to rise once the ground changed — ahead of the
   dance and the idea beside it. That position never suited the content:
   three lines about invite-only membership and applications not proceeding
   read as fine print, not as the cinematic pull quote §16 asks for, and
   putting fine print as the loudest statement on the page directly under the
   hero was backwards. Moved here, it does the job fine print is actually
   for — a quiet footnote that lands once the pitch (the dance, the idea)
   has already been made. Typed rather than risen into frame, it reads as
   being noted down, not announced.

   THE HEADER IS BEAT, PROMOTED, NOT INVENTED. It already sat directly under
   the old quote as the second beat turning the statement toward the footage
   ("Nobody books this. Somebody arranges it.") — already-approved copy,
   already thematically tied to this content. See BEAT below.

   WHY TIME-BASED, NOT SCROLL-SCRUBBED LIKE EVERYTHING ELSE IN THIS FILE.
   Typing has an inherent SPEED; tying it to scroll DISTANCE fights that
   metaphor. A true scroll-scrubbed per-character reveal that also keeps a
   cursor honestly trailing the last revealed character needs every
   not-yet-typed character to occupy zero width — which breaks normal word
   wrap for a paragraph this long, at this width, on a phone. So this beat
   triggers ONCE, the same one-shot pattern this file already uses for the
   footage (`near`, below) and the hero already uses for its own
   scroll-independent hold (Hero.module.css, "THE 1.5s HOLD") — the moment
   `--q` first crosses FINAL_TYPE_CUE — and then plays out on a fixed clock
   regardless of further scroll. A visitor who keeps scrolling fast simply
   carries the pin away mid-type, exactly as a fast scroll already carries
   the dance away mid-grow; not a new class of behaviour. */
const SENTENCES = [
  "Compliance-first logistics for corporate, MICE and seasoned travellers.",
  "Invite-only membership.",
  "Not every application proceeds to consultation.",
];

/* Where the header starts settling, and where JS latches the typing
   trigger — kept a beat apart (see .final's --in-cue in the CSS) so the
   header has visibly landed before the body starts typing under it. */
const FINAL_TYPE_CUE = 0.62;

/* Typing speed. There is no existing token for this — motion/tokens.ts
   describes curves and section durations, nothing measures characters per
   second, because nothing else on the site types text out. This is a new
   constant by necessity, not drift, and it is the only new duration this
   change introduces; the cursor's blink reuses a conventional terminal
   cadence, documented at its own rule in the CSS. */
const CHAR_MS = 26;
const SENTENCE_PAUSE_MS = 320;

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

/* Not a citation in the attribution sense — the second beat that turns the
   claim toward the footage, promoted to the closing block's header (see the
   note above). The dance is the case in point: it is not a thing anyone can
   book.

   It replaces "Why there are no prices on this page", which explained a
   pricing policy directly above a masquerade and read as a caption for it.
   The no-prices point is not restated elsewhere; Story already carries it
   ("not a marketplace, and not a booking engine"). */
const BEAT = "Nobody books this. Somebody arranges it.";

export function EditorialStatement() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const typingTriggered = useRef(false);

  /* Which sentence is currently typing: 0-2 while it's underway, and
     SENTENCES.length once every sentence has finished. Deliberately plain
     React state, not scroll-derived — see the header comment on why this
     one beat runs on a clock instead of --q. */
  const [currentSentence, setCurrentSentence] = useState(0);
  const [typingStarted, setTypingStarted] = useState(false);

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  /* Fires the typing clock exactly once, the moment --q first crosses
     FINAL_TYPE_CUE. Guarded by a REF, not the `typingStarted` state itself —
     `useMotionValueEvent`'s callback closes over state from whichever render
     it was last created in, so checking `typingStarted` there directly can
     read a stale `false` even after the state has actually flipped. A ref is
     always current, exactly the guard this file's own `near` trigger below
     does not need only because IntersectionObserver already disconnects
     itself after firing once. */
  const triggerTyping = () => {
    if (typingTriggered.current) return;
    typingTriggered.current = true;
    setTypingStarted(true);
  };

  useMotionValueEvent(scrollYProgress, "change", (q) => {
    scene.current?.style.setProperty("--q", String(q));
    if (q >= FINAL_TYPE_CUE) triggerTyping();
  });

  /* WRITE IT ONCE ON MOUNT TOO, not only on change. `useMotionValueEvent`
     fires on CHANGE — if a reader arrives with the section already at its
     final progress (a restored scroll position, an in-page anchor, a
     hot reload), no change ever occurs and the section is left sitting at
     its opening state: ground unfilled, image at zero opacity. Seeding from
     the current value closes that whole class of failure.

     THE SAME MOUNT-CATCH-UP APPLIES TO TYPING. A visitor arriving already
     scrolled past FINAL_TYPE_CUE should see the compliance copy already
     fully typed, not watch it type out with a four-second delay after the
     rest of the scene has clearly already settled — that would read as
     broken, not as a deliberate beat. `skipAnimation` short-circuits
     straight to the finished state instead of starting the sentence-by-
     sentence timer. */
  useEffect(() => {
    const q = scrollYProgress.get();
    scene.current?.style.setProperty("--q", String(q));
    if (q >= FINAL_TYPE_CUE) {
      typingTriggered.current = true;
      setTypingStarted(true);
      setCurrentSentence(SENTENCES.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollYProgress]);

  /* THE TYPING CLOCK ITSELF. `prefers-reduced-motion` skips it entirely and
     jumps straight to fully typed — the same "designed resting state, not
     an absence" rule §47 already applies to the rest of this scene. */
  useEffect(() => {
    if (!typingStarted || currentSentence >= SENTENCES.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCurrentSentence(SENTENCES.length);
      return;
    }
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let elapsed = 0;
    SENTENCES.forEach((sentence, i) => {
      if (i > 0) {
        timers.push(
          setTimeout(() => {
            if (!cancelled) setCurrentSentence(i);
          }, elapsed)
        );
      }
      elapsed += sentence.length * CHAR_MS + SENTENCE_PAUSE_MS;
    });
    timers.push(
      setTimeout(() => {
        if (!cancelled) setCurrentSentence(SENTENCES.length);
      }, elapsed)
    );
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typingStarted]);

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

        {/* §17 — no card, no frame, no play affordance. The plate is a crop
            that opens; CulturalLoop decides whether that crop contains the
            footage or its poster still.

            The figure spans the scene and carries nothing visual: the crop
            and the growth live on .plate, the caption sits outside it. A
            figcaption has to be a child of its own figure, and the caption
            must not inherit the plate's scale — this is the arrangement that
            satisfies both. */}
        <figure className={s.figure}>
          <div className={s.plate}>
            <CulturalLoop near={near} />
          </div>
        </figure>

        {/* §21 — arrives once the footage has grown and cleared space beside
            it, THEN holds with the footage, THEN both retreat together to
            make room for the closing beat below. */}
        <aside className={s.aside}>
          <p className={`display ${s.asideTitle}`}>Unforgettable experiences.</p>
          <p className={s.asideBody}>
            The part of a trip nobody can plan for you. We arrange it anyway, and
            then we get out of the way.
          </p>
        </aside>

        {/* THE CLOSING BEAT — see the header comment above for why this
            replaced the opening quote. Header first (BEAT, already-approved
            copy), then the compliance copy typed out beneath it. */}
        <div className={s.final}>
          <p id="statement-h" className={`display ${s.finalHeader}`}>
            {BEAT}
          </p>

          {/* The decorative, character-split version is aria-hidden; a
              plain sr-only paragraph carries the real text for assistive
              tech, so a screen reader hears three ordinary sentences rather
              than a run of individually-announced letters. */}
          <p className="sr-only">{SENTENCES.join(" ")}</p>

          <div className={s.finalBody} aria-hidden="true">
            {SENTENCES.map((sentence, i) => {
              /* `typingStarted &&` matters here, not just the index check.
                 `currentSentence` starts at 0, so `currentSentence >= 0`
                 (sentence 0's own check) is true from the very first render
                 — before the clock has ever run. Without the explicit
                 `typingStarted` guard, sentence 0's characters would carry
                 `charActive` (opacity 1) from mount, and the moment the
                 block faded into view it would appear already fully
                 written rather than typing out; sentences 1 and 2 would
                 have typed correctly and sentence 0 would not have, silently. */
              const started = typingStarted && currentSentence >= i;
              let charIndex = 0;
              return (
                <p key={sentence} className={s.sentence}>
                  {sentence.split(" ").map((word, wi) => (
                    <span key={wi} className={s.word}>
                      {wi > 0 && " "}
                      {Array.from(word).map((ch, ci) => {
                        const idx = charIndex++;
                        return (
                          <span
                            key={ci}
                            className={started ? s.charActive : s.char}
                            style={
                              started
                                ? ({ "--d": `${idx * CHAR_MS}ms` } as React.CSSProperties)
                                : undefined
                            }
                          >
                            {ch}
                          </span>
                        );
                      })}
                    </span>
                  ))}
                  {currentSentence === i && (
                    <span className={s.cursor} aria-hidden="true">
                      |
                    </span>
                  )}
                </p>
              );
            })}
            {currentSentence === SENTENCES.length && (
              <span className={s.cursor} aria-hidden="true">
                |
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
