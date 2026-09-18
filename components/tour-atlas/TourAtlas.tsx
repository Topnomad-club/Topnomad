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

   `tour.fromPrice` — strategy review item 14 (16 Sept), see the note above
   the TOURS array in lib/content.ts. It exists on TOUR-01 only; the other
   three tours render no price line at all rather than a placeholder, so its
   absence has to be silent. It sits below the body copy as a supporting
   detail, in the same small/muted register the CTA label already uses —
   never as a headline, and never as anything but plain text next to the
   existing "Plan my trip" button, which still opens /apply either way — the
   price is information, not a buy button.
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
       words upper right.

       `cj: "end"` is what gives this one its text-to-image distance. Its
       copy area begins on column line 7, which is exactly the plate's right
       edge, so the default `start` hugged the words against the photograph
       (measured: zero gap, against ~216px on The Rock Road). Hugging the
       far end of the same area instead pushes the copy out to the page
       margin and opens the gap, without narrowing the column the text gets
       to use — which is what shrinking the area would have done, and which
       bites hardest at 901-1100px where the columns are already narrow. */
    enter: 0.40, exit: 0.585,
    pa: "5 / 1 / 13 / 7", ca: "2 / 7 / 8 / 13", cv: "start", cj: "end",
    fx: "-24vw", fy: "0px", ox: "0px", oy: "24vh",
  },
  {
    /* Canal and Calm — plate upper left, slides in from the side;
       words lower right.

       REBUILT FROM A STACKED LAYOUT, 18 Sept — client: "the other pictures
       sit side by side while canal and calm sits under the picture... fix
       it to sit beside the text like the other images." This slot used to
       be the section's one deliberately stacked composition (plate wide
       across the top, words beneath it), tuned for Badagry Passage's own
       photograph, a boat on open water. That photograph is gone — this
       card now carries a portrait-weighted travel shot — and the client's
       own screenshots show every other card side-by-side at their browser
       width, so this one now matches: plate left, copy right, same as the
       other three's side-by-side pattern rather than the old top/bottom
       split.

       `gap: "4in"` — client, 18 Sept: "create a 2 inch space between the
       text and the image", then "add another 2 inches, it's too close
       still" (4in total). The copy area starts on column line 7, the
       plate's own right edge, so the default `start` alignment (see
       `.copy` in the CSS module) would hug the words straight against the
       photograph — the same zero-gap case Makers & Markets already hit
       and fixed with `cj: "end"`. That fix pushes text to the far end of
       a wide area, which opens a gap but one that scales with viewport
       width rather than naming a fixed distance. Here the client asked
       for a literal measurement, so `--gap` is a real CSS `margin-left`
       in inches (see `.copy`) — exact at any width, not proportional.

       `lift: "-7in"` — client, 18 Sept: "move the text up by 3 inches",
       then "lift the canal and calm text another 4 inches up" (3in + 4in
       = 7in total). Same reasoning as `--gap`: a real `margin-top` in
       inches, capped in the CSS module the same way and for the same
       reason (901px is this layout's own tight breakpoint; an uncapped
       fixed offset that is safe at 1440px can push the copy above the
       plate's own top edge at a shorter viewport). */
    enter: 0.61, exit: 0.795,
    pa: "1 / 1 / 9 / 7", ca: "8 / 7 / 13 / 13", cv: "start", gap: "4in", lift: "-7in",
    fx: "-24vw", fy: "0px", ox: "0px", oy: "-24vh",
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

const MOBILE = "(max-width: 900px)";

export function TourAtlas() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const carousel = useRef<HTMLDivElement>(null);
  /* "Plan my trip" goes to /apply, the gated invite flow. Strategy review
     item 11 (15 Sept) had it repointed at the one-step enquiry form; the
     client reversed that on 16 Sept and asked for the previous form back.
     See the fuller note in Nav.tsx. */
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

  /* MOBILE — a swipeable ring of cards, not a stacked column. §64's stacked
     mobile fallback was the desktop scroll-scrub simply switched off: every
     card sat static at opacity 1, no travel, no arrival — "a bland vertical
     scroll" was the client's own read of it, 26 Aug, and it is accurate.

     The reference is a horizontal deck: cards nearer the centre of the
     screen sit at full size and full opacity; neighbours peeking in from the
     edges sit smaller and dimmer, so the ring itself communicates "there is
     more either side" without a label. `scroll-snap` owns the actual
     motion — real touch momentum from the OS rather than a re-implemented
     drag simulation — and this handler only reads the settled/settling
     scroll position to drive the size and opacity, plus a continuous index
     for the dot indicator's own slide. rAF-throttled so it costs nothing
     between frames; skipped entirely above 900px, where the desktop
     scroll-scrub composition already owns `.dest`. */
  const [dotIndex, setDotIndex] = useState(0);
  useEffect(() => {
    const el = carousel.current;
    if (!el) return;
    let frame = 0;
    const cards = () => Array.from(el.querySelectorAll<HTMLElement>('[data-card]'));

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

      /* Continuous rather than snapped — the dot pill slides at the same
         rate the deck does, mid-swipe included, which is what makes it read
         as magnetic rather than a stepped highlight. Cards are uniform
         width with a uniform gap, so the spacing between two consecutive
         centres is one constant step. */
      const step = list.length > 1 ? list[1].offsetLeft - list[0].offsetLeft : 1;
      const first = list[0].offsetLeft + list[0].offsetWidth / 2;
      const idx = Math.max(0, Math.min(list.length - 1, (mid - first) / step));
      setDotIndex(idx);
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
            into them. UPDATED, client direction: TOUR-03 moved from a Lagos
            lagoon crossing ("Badagry Passage") to a Shandong, China route
            ("Canal and Calm") — this line now reads two around Lagos, one
            through Shandong, and the Abuja route, matching TOURS in
            lib/content.ts. */}
        <div className={s.intro}>
          <h2 id="tours-h" className={`display ${s.introTitle}`}>
            Curated tours, start to finish.
          </h2>
          <p className={s.introBody}>
            Two around Lagos, a half day and a full day, a quiet route through
            Shandong, China, and a three-day route from Abuja. Planned, driven
            and hosted by us.
          </p>
        </div>

        {/* MOBILE ONLY below 900px (see .carousel/.dest in the module CSS) —
            above that width this is inert: display:contents on `.carousel`
            hands the four `<article>`s straight back to `.scene`'s own grid,
            so desktop's absolutely-positioned scroll-scrub composition is
            completely untouched. */}
        <div className={s.carousel} ref={carousel}>
        {TOURS.map((tour, i) => {
          const g = SHOT[i];
          return (
            <article
              key={tour.id}
              className={s.dest}
              data-card
              style={
                {
                  "--enter": g.enter,
                  "--exit": g.exit,
                  "--pa": g.pa,
                  "--ca": g.ca,
                  "--cv": g.cv,
                  /* Only Makers & Markets sets `cj` (see the SHOT table).
                     Omitting the property entirely everywhere else lets
                     `.copy`'s `var(--cj, start)` fall back, rather than
                     writing "start" onto three elements that never needed
                     it. */
                  ...(g.cj ? { "--cj": g.cj } : {}),
                  /* Only Canal and Calm sets `gap` (see the SHOT table) —
                     same reasoning as `cj` above: omit rather than write
                     "0px" onto the three cards that never asked for one. */
                  ...(g.gap ? { "--gap": g.gap } : {}),
                  ...(g.lift ? { "--lift": g.lift } : {}),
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
                {tour.fromPrice && (
                  <p className={s.price}>From {tour.fromPrice}</p>
                )}
                {/* "Plan my trip" opens /apply, the gated invite flow. The
                    September strategy review (item 11) had this repointed at
                    the one-step enquiry form on 15 Sept; the client reversed
                    that on 16 Sept and asked for the previous form back. See
                    the same note in Nav.tsx. */}
                <MagneticButton
                  as="button"
                  className={s.cta}
                  onClick={() => navigate("/apply")}
                >
                  Plan your trip
                </MagneticButton>
              </div>
            </article>
          );
        })}
        </div>

        {/* The magnetic dot rail — §26's "fluid effect on swipe that feels
            kind of magnetic": one pill continuously tracks the same
            fractional position `dotIndex` above, rather than snapping
            between four fixed highlighted dots, which is what makes it read
            as tied to the finger instead of catching up after the fact. */}
        <div className={s.dots} aria-hidden="true">
          {TOURS.map((tour) => (
            <span key={tour.id} className={s.dot} />
          ))}
          <span
            className={s.dotActive}
            style={{ "--idx": dotIndex } as React.CSSProperties}
          />
        </div>
      </div>
    </section>
  );
}
