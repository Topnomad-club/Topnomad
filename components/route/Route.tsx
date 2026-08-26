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

const MOBILE = "(max-width: 900px)";

export function Route() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const carousel = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);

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

  /* REDUCED MOTION ONLY, now — a plain vertical stack is what that fallback
     renders (see Route.module.css), and this is what gives ITS twelve
     states an entrance instead of sitting at opacity 1 from the moment
     they mount. One shared observer, not twelve. Superseded as the PRIMARY
     mobile experience by the swipe deck below. */
  useEffect(() => {
    const els = scene.current?.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!els?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-revealed", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.2 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* MOBILE — a swipeable filmstrip, not a stacked column. The client's own
     read of the page, 26 Aug: "just a bland vertical scroll" — and asked
     twice, specifically naming this section ("You tell us…") alongside
     Story, for an actual LAYOUT change rather than an entrance bolted onto
     the same stack. This reuses the mechanism proven on Tours (real
     `scroll-snap`, a centred card at full size/opacity with neighbours
     receding, a continuous index) but is deliberately a different OBJECT:
     no CTA, no title on the card itself — the chapter name lives in one
     running header above the deck and crossfades as the reader crosses a
     chapter boundary, so this reads as a filmstrip with a caption rather
     than Tours' product cards repeated with different content. */
  const [chapter, setChapter] = useState(0);
  useEffect(() => {
    const el = carousel.current;
    if (!el) return;
    let frame = 0;
    const cards = () => Array.from(el.querySelectorAll<HTMLElement>("[data-card]"));

    const read = () => {
      frame = 0;
      if (!window.matchMedia(MOBILE).matches) return;
      const list = cards();
      if (!list.length) return;
      const mid = el.scrollLeft + el.clientWidth / 2;
      list.forEach((card) => {
        const center = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(center - mid);
        const norm = Math.min(1, dist / (el.clientWidth * 0.62));
        card.style.setProperty("--cardScale", (1 - norm * 0.12).toFixed(3));
        card.style.setProperty("--cardOpacity", (1 - norm * 0.45).toFixed(3));
      });

      const step = list.length > 1 ? list[1].offsetLeft - list[0].offsetLeft : 1;
      const first = list[0].offsetLeft + list[0].offsetWidth / 2;
      const idx = Math.max(0, Math.min(list.length - 1, (mid - first) / step));
      setChapter(JOURNEY[Math.round(idx)]?.ch ?? 0);

      /* The pill's own x — measured off the REAL dot elements rather than a
         constant step, because the rail's pairs (see .dots below) space
         themselves unevenly on purpose. Interpolates between the two dots
         either side of the fractional index. */
      const dots = dotsRef.current?.querySelectorAll<HTMLElement>("[data-dot]");
      if (dots?.length) {
        const lo = Math.floor(idx);
        const hi = Math.min(dots.length - 1, Math.ceil(idx));
        const frac = idx - lo;
        const x = dots[lo].offsetLeft + (dots[hi].offsetLeft - dots[lo].offsetLeft) * frac;
        dotsRef.current?.style.setProperty("--dotX", `${x}px`);
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(read);
    };

    read();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", read);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className={s.track} ref={track} id="route" aria-label="How it runs">
      <div className={s.scene} ref={scene}>
        {/* MOBILE ONLY — the running chapter caption. Crossfades on its own
            (a CSS `key`-less opacity swap, driven by the same continuous
            index the deck's own scale/dot-rail read) rather than snapping,
            so the one moment of "title changing" in this section still
            feels considered instead of a label ticking over. */}
        <div className={s.filmHead} aria-hidden="true">
          {CHAPTERS.map((ch) => (
            <span
              key={ch.c}
              className={s.filmHeadMsg}
              data-active={ch.c === chapter || undefined}
            >
              {ch.msg}
            </span>
          ))}
        </div>

        <div className={s.carousel} ref={carousel}>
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
              data-reveal
              data-card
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
        </div>

        {/* MOBILE ONLY — twelve slim dots, grouped in pairs (a wider gap
            every second dot) so the rail itself shows "six chapters of two"
            without a number or a label. The pill is the same magnetic,
            continuously-sliding mechanism Tours uses. */}
        <div className={s.dots} ref={dotsRef} aria-hidden="true">
          {JOURNEY.map((st, i) => (
            <span
              key={st.image}
              className={s.dot}
              data-dot
              data-chapter-start={i % 2 === 0 || undefined}
            />
          ))}
          <span className={s.dotActive} />
        </div>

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
