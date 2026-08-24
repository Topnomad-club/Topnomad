"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { JOURNEY } from "@/lib/content";
import s from "./Route.module.css";

/* ==========================================================================
   HOW IT RUNS — the Daylight-style scroll sequence.

   The central typography is the anchor and never moves. Twelve complete
   photographs enter, settle, hold and leave around it.

   §7/§15 · WHY THESE POSITIONS.
   The anchor is 34vw wide and centred, so it owns x from 33% to 67%. Every
   plate sits 3% from a viewport EDGE and is at most 29vw, which puts its
   inner edge at 32% — always short of the band. A photograph therefore
   cannot cross behind the reading at any viewport size; it is arithmetic,
   not a z-index that happens to work today.

   The two numbers have to be chosen together. An earlier pass set the anchor
   at 38vw and left the plates at 4-7%, and the left-hand photographs clipped
   the reading zone by about fifteen pixels.

   §4 · Each plate carries its own source aspect ratio, and the image is
   `contain` inside it. Nothing is cropped. Where a photograph needs to be
   smaller it IS smaller.

   §10 · No two states enter the same way. §11 · One dominant change at a
   time: the outgoing plate is leaving as the incoming one arrives, and never
   more than two are on screen at once.
   ========================================================================== */

const N = JOURNEY.length; /* 12 */
const SPAN = 1 / N;

/* Source ratios, read from the files. Two of the twelve are wider. */
const AR = [1.5, 1.5, 1.5, 1.5, 1.5024, 1.7073, 1.5024, 1.5024, 1.7091, 1.5, 1.5, 1.5];

/* Twelve deliberate placements. `l`/`r` anchor to an edge; `w` is chosen so
   the inner edge clears the reserved central band. `fx/fy` is where the plate
   comes FROM, `ox/oy` where it leaves TOWARD — varied, never the same twice
   in a row (§10). Widths stay inside §6's 22-36vw. */
const SHOT = [
  /* 01 · upper left, arrives from up and out to the left */
  { l: "3%", t: "9%", w: "28vw", fx: "-9vw", fy: "-9vh", ox: "-4vw", oy: "0px" },
  /* 02 · upper right, arrives from up and out to the right */
  { r: "3%", t: "7%", w: "27vw", fx: "9vw", fy: "-8vh", ox: "0px", oy: "5vh" },
  /* 03 · lower left, rises from below */
  { l: "3%", b: "9%", w: "28vw", fx: "0px", fy: "11vh", ox: "-5vw", oy: "0px" },
  /* 04 · mid right, a clean side entrance */
  { r: "3%", t: "27%", w: "25vw", fx: "10vw", fy: "0px", ox: "0px", oy: "-6vh" },
  /* 05 · upper right, diagonally from above */
  { r: "3%", t: "8%", w: "26vw", fx: "6vw", fy: "-11vh", ox: "0px", oy: "6vh" },
  /* 06 · lower right — the widest source, so a wider plate */
  { r: "3%", b: "8%", w: "29vw", fx: "0px", fy: "10vh", ox: "5vw", oy: "0px" },
  /* 07 · mid left, from the side */
  { l: "3%", t: "25%", w: "25vw", fx: "-10vw", fy: "0px", ox: "0px", oy: "6vh" },
  /* 08 · lower left, from below and out to the left */
  { l: "3%", b: "10%", w: "27vw", fx: "-5vw", fy: "9vh", ox: "-6vw", oy: "0px" },
  /* 09 · upper left, the second wide source */
  { l: "3%", t: "8%", w: "29vw", fx: "-8vw", fy: "-7vh", ox: "0px", oy: "-5vh" },
  /* 10 · lower right, the largest plate in the sequence */
  { r: "3%", b: "7%", w: "29vw", fx: "8vw", fy: "8vh", ox: "0px", oy: "6vh" },
  /* 11 · mid right, drifting up — motion slows here */
  { r: "3%", t: "29%", w: "26vw", fx: "0px", fy: "7vh", ox: "4vw", oy: "0px" },
  /* 12 · upper left, barely moving. It holds. */
  { l: "3%", t: "11%", w: "27vw", fx: "0px", fy: "-4vh", ox: "0px", oy: "0px" },
];

/* six chapters, each spanning two states */
const CHAPTERS = Array.from({ length: 6 }, (_, c) => ({
  c,
  msg: JOURNEY[c * 2].msg,
  mEnter: c * 2 * SPAN,
  mExit: c === 5 ? 9 : (c * 2 + 2) * SPAN - 0.022,
}));

export function Route() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  /* §28 — one style write per frame, never React state per scroll pixel. */
  useMotionValueEvent(scrollYProgress, "change", (j) => {
    scene.current?.style.setProperty("--j", String(j));
  });

  useEffect(() => {
    scene.current?.style.setProperty("--j", String(scrollYProgress.get()));
  }, [scrollYProgress]);

  /* §28 — twelve photographs are the heaviest thing on the page, so none is
     mounted until the sequence is approaching. */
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
    <section className={s.track} ref={track} id="route" aria-label="How it runs">
      <div className={s.scene} ref={scene}>
        {JOURNEY.map((st, i) => {
          const g = SHOT[i];
          /* Every chapter spans two states and both carry the same `msg`
             (the desktop anchor prints it once, at the chapter level — see
             CHAPTERS below). Stacked in mobile/reduced-motion flow, printing
             it on both states read as "We research it." directly above
             "We research it." Client's note, 24 Aug. */
          const repeatsPrevMsg = i > 0 && JOURNEY[i - 1].msg === st.msg;
          return (
            <article
              key={st.image}
              className={s.state}
              data-repeat={repeatsPrevMsg || undefined}
              style={
                {
                  "--enter": i * SPAN,
                  /* the outgoing plate starts leaving just before the next
                     arrives, so the overlap is brief and never a pile (§12) */
                  "--exit": i === N - 1 ? 9 : (i + 1) * SPAN - 0.01,
                } as React.CSSProperties
              }
            >
              {/* mobile and reduced-motion carry their own text per state,
                  since there is no fixed centre to anchor to */}
              <h3 className={s.stateMsg}>{st.msg}</h3>
              <p className={s.stateThought}>{st.body}</p>

              <div
                className={s.plate}
                style={
                  {
                    "--l": g.l ?? "auto",
                    "--r": g.r ?? "auto",
                    "--t": g.t ?? "auto",
                    "--b": g.b ?? "auto",
                    "--w": g.w,
                    "--ar": String(AR[i]),
                    "--fx": g.fx,
                    "--fy": g.fy,
                    "--ox": g.ox,
                    "--oy": g.oy,
                    "--enter": i * SPAN,
                    "--exit": i === N - 1 ? 9 : (i + 1) * SPAN - 0.01,
                  } as React.CSSProperties
                }
              >
                {near && (
                  <img
                    {...getImageProps({
                      src: st.image,
                      alt: st.alt,
                      width: 1536,
                      height: 1024,
                      sizes: "(max-width: 900px) 92vw, 30vw",
                      quality: 78,
                    }).props}
                    alt={st.alt}
                    decoding="async"
                  />
                )}
              </div>
            </article>
          );
        })}

        {/* §2 · the anchor — dead centre, and it never moves */}
        <div className={s.anchor} aria-hidden="true">
          <div className={s.msgWrap}>
            {CHAPTERS.map((ch) => (
              <p
                key={ch.msg + ch.c}
                className={`display ${s.msg}`}
                style={
                  { "--mEnter": ch.mEnter, "--mExit": ch.mExit } as React.CSSProperties
                }
              >
                {ch.msg}
              </p>
            ))}
          </div>

          <div className={s.thoughtWrap}>
            {JOURNEY.map((st, i) => (
              <p
                key={st.image}
                className={s.thought}
                style={
                  {
                    "--tEnter": i * SPAN,
                    "--tExit": i === N - 1 ? 9 : (i + 1) * SPAN - 0.012,
                  } as React.CSSProperties
                }
              >
                {st.body}
              </p>
            ))}
          </div>
        </div>

        {/* the sequence is decorative repetition to a screen reader, so the
            narrative is stated once, plainly */}
        <h2 className="sr-only">
          How it runs: you tell us, we research it, we quote it, visa and papers,
          you travel, home again.
        </h2>
      </div>
    </section>
  );
}
