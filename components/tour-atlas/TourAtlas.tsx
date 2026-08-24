"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { TOURS } from "@/lib/content";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import { MagneticButton } from "@/components/ui/MagneticButton";
import s from "./TourAtlas.module.css";

/* ==========================================================================
   TOURS — §22-§27. A cream stage with entering images.

   §23 is the instruction this file is built around: "Each tour should have a
   slightly different visual placement. Do not build one layout and swap four
   images into it." So the geometry below is per-destination — where the
   plate sits, how large it is, which edge it falls in from, which edge it
   leaves toward, and where the words go around it. No two are the same, and
   no two travel the same way (§25).

   `seq` is on every record and is never read (§1, §27). There are no
   `Lagos · Half day` sublabels either — §27 names that exact string as
   something not to add.
   ========================================================================== */

/* enter/exit windows, plus each destination's own composition.
     pa       the plate's grid area   (row / col / row-end / col-end)
     ca, cv   the copy's grid area, and where it sits inside it
     fx,fy    the offset it falls in FROM
     ox,oy    the offset it leaves TOWARD  (§25: a different edge)

   The two areas are always disjoint, so the words can never cross the
   photograph and the copy can never fall off the bottom of the screen —
   which is exactly what percentage coordinates did at 1366x730. */
const SHOT = [
  {
    /* Canopy & Coast — plate upper right, falls from above; words lower left */
    enter: 0.19, exit: 0.375,
    pa: "1 / 6 / 9 / 13", ca: "8 / 1 / 13 / 6", cv: "end",
    fx: "0px", fy: "-26vh", ox: "12vw", oy: "0px",
  },
  {
    /* Makers & Markets — plate lower left, slides in from the side;
       words upper right */
    enter: 0.40, exit: 0.585,
    pa: "5 / 1 / 13 / 7", ca: "2 / 7 / 8 / 13", cv: "start",
    fx: "-24vw", fy: "0px", ox: "0px", oy: "24vh",
  },
  {
    /* Badagry Passage — plate wide across the top, falls from above;
       words beneath it, left */
    enter: 0.61, exit: 0.795,
    pa: "1 / 3 / 8 / 12", ca: "8 / 1 / 13 / 7", cv: "start",
    fx: "0px", fy: "-28vh", ox: "-14vw", oy: "0px",
  },
  {
    /* The Rock Road — plate lower right, drifts in diagonally;
       words upper left */
    enter: 0.82, exit: 9,
    pa: "4 / 6 / 13 / 13", ca: "1 / 1 / 7 / 6", cv: "start",
    fx: "20vw", fy: "12vh", ox: "0px", oy: "0px",
  },
];

const PULL = 8; /* §26 — 4-8px drift, and no more */
const DESKTOP = "(min-width: 901px) and (pointer: fine)";

export function TourAtlas() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const { navigate } = usePageTransition();

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (t) => {
    scene.current?.style.setProperty("--t", String(t));
  });

  useEffect(() => {
    scene.current?.style.setProperty("--t", String(scrollYProgress.get()));
  }, [scrollYProgress]);

  /* WHEN TO FETCH THE FOUR PHOTOGRAPHS.
     Native lazy loading did not fire for these at all — measured: a plate
     with a valid src, visible, opacity 1 and its rect squarely inside the
     viewport, and the browser never issued the request. The plates are
     absolutely stacked and moved by transform inside a sticky, overflow-
     hidden scene, and Chrome's deferral heuristic does not re-evaluate them.
     The first destination therefore arrived with no image at all.

     The fix is the one this build already uses for the video: watch the
     TRACK — which is a plain, untransformed, unclipped box — and switch the
     images to eager once the section is approaching. Still nothing on the
     critical path; Tours is about ten viewports down. */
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
      { rootMargin: "120% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* §26 — the active plate drifts with the pointer, the title a third as far.
     Desktop and a fine pointer only, so touch never leaves a stuck offset. */
  const onMove = (e: React.PointerEvent) => {
    const el = scene.current;
    if (!el || !window.matchMedia(DESKTOP).matches) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    el.style.setProperty("--px", `${Math.max(-1, Math.min(1, dx)) * PULL}px`);
    el.style.setProperty("--py", `${Math.max(-1, Math.min(1, dy)) * PULL * 0.6}px`);
  };

  const rest = () => {
    scene.current?.style.setProperty("--px", "0px");
    scene.current?.style.setProperty("--py", "0px");
  };

  return (
    <section className={s.track} ref={track} id="tours" aria-labelledby="tours-h">
      <div className={s.scene} ref={scene} onPointerMove={onMove} onPointerLeave={rest}>
        {/* THE ENTRANCE. Without it the section began with a photograph
            simply arriving and the reader had no idea what they were being
            shown — four places in sequence, unlabelled.

            It first carried V3's own line, "Four we would send our own people
            on." The client's reading was that it makes no sense, and that is
            fair: it needs you to supply an elided noun and catch an idiom
            before it means anything. An opening should not have to be
            decoded. Replaced on the client's choice, 14 Aug.

            The supporting line also states the SHAPE of the four, so the
            reader knows a half day from a three-day route before scrolling
            into them — and it is accurate: three of the four are around
            Lagos, at a half day, a full day and a long day on the water. */}
        <div className={s.intro}>
          <h2 id="tours-h" className={`display ${s.introTitle}`}>
            Four trips, start to finish.
          </h2>
          <p className={s.introBody}>
            Three around Lagos — a half day, a full day and a long day out on the
            water — and a three-day route from Abuja. Planned, driven and hosted
            by us.
          </p>
        </div>

        {TOURS.map((tour, i) => {
          const g = SHOT[i];
          return (
            <article
              key={tour.id}
              className={s.dest}
              style={
                {
                  "--enter": g.enter,
                  "--exit": g.exit,
                  "--pa": g.pa,
                  "--ca": g.ca,
                  "--cv": g.cv,
                  "--fx": g.fx,
                  "--fy": g.fy,
                  "--ox": g.ox,
                  "--oy": g.oy,
                } as React.CSSProperties
              }
            >
              <div className={s.plate}>
                {/* Mounted only once the section is near, so four large
                    photographs never sit on the critical path (§59). The
                    plate keeps its aspect-ratio box, so nothing shifts when
                    the image arrives.

                    A long detour is worth recording here: in `next dev` the
                    first of these four appeared never to load — valid srcset,
                    correct `sizes`, visible box, and `currentSrc` empty. It
                    was not a page defect. The dev server optimises on demand,
                    TOUR-01 is the largest source in the set at 3.1 MB, and it
                    takes 2.5-4s to produce; `currentSrc` stays empty for the
                    whole of that wait. In a production build all four resolve
                    to w=1024 and load. Measure image behaviour against
                    `next start`, not `next dev`. */}
                {near && (
                  <img
                    {...getImageProps({
                      src: tour.image,
                      alt: tour.alt,
                      width: 1402,
                      height: 1122,
                      sizes: "(max-width: 900px) 92vw, 54vw",
                      quality: 80,
                    }).props}
                    alt={tour.alt}
                    decoding="async"
                  />
                )}
              </div>

              <div className={s.copy}>
                <h3 className={`display ${s.title}`}>{tour.title}</h3>
                <p className={s.body}>{tour.body}</p>
                <MagneticButton
                  href="#enquire"
                  className={s.cta}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("#enquire");
                  }}
                >
                  Enquire about {tour.title}
                </MagneticButton>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
