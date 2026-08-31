"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { NAV, NAV_CTA, CONTACT } from "@/lib/content";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import { ease, duration } from "@/motion/easing";
import s from "./Nav.module.css";

/* The navigation is quiet and physical. Hover is CSS wherever CSS can do it
   reliably; framer owns anything that must spring or compose with another
   transform, because the two cannot both write `transform` on one element.

   RADICAL BRIEF §6, STAGE B — "Nav arrives with a subtle material/position
   transition." The nav used to be present in the first painted frame, which
   meant the page had no Stage B at all: the headline rose into a frame that
   was already fully dressed. The pill now arrives from 10px above at 120ms,
   before the kicker at 260ms, so the chrome is established first and the
   content then enters it. That order is the whole point of §6 — the site
   should feel like it OPENED, and something has to open first.

   Position, not opacity alone: §1 bans passive fade-only motion, and a pill
   that slides down out of the top edge reads as a physical object taking its
   place over the photograph rather than a layer being switched on. */

/* THE BAR IS NOW HAMBURGER + CENTRED MARK, EVERYWHERE — not a mobile
   fallback of a richer desktop pill. Client's direction, 26 Aug, against a
   reference (Joby): hamburger left, mark dead centre, nothing else floating
   on the image. The nav set (Story/Tours/…) and the enquiry CTA are not
   gone — they moved entirely into the full-screen menu below, which was
   already built to carry them and already speaks the transition system's
   own colour-panel language. */
export function Nav({ light = false }: { light?: boolean } = {}) {
  const { navigate } = usePageTransition();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  /* Lock the document, not the body — overflow:hidden on body fights the
     overflow-x that keeps sticky alive. Recorded in 03-build.md as a real
     regression. */
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    navigate(href);
  };

  return (
    <>
      <nav
        className={`${s.wrap} ${light ? s.onLight : ""}`}
        aria-label="Primary"
      >
        <button
          className={s.menuBtn}
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="nav-sheet"
          aria-label="Open menu"
        >
          <span className={s.bars} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>

        {/* The wordmark is not read next to the icon by default — it only
            appears on hover/focus, so the centre of the bar stays a single
            quiet mark rather than a lockup. `light` also picks a genuinely
            different FILE, not a CSS recolour: the icon is a flat white cut
            over the video and the full multi-colour mark once the ground
            is light (/enquire), the same distinction Footer.tsx already
            draws for the same reason. */}
        <a
          className={s.mark}
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            go("#top");
          }}
        >
          <Image
            src={light ? "/brand/mark-color.png" : "/brand/mark-white.png"}
            alt="Top Nomad"
            width={40}
            height={41}
            priority
          />
          {/* The reveal is a grid-track transition (0fr → 1fr), not a
              max-width/width one — this is the one place in the file that
              deliberately trades a strict transform/opacity-only rule for
              a still-compositor-friendly path, because the icon has to stay
              visually centred at rest, which needs the wordmark's LAYOUT
              width to actually be zero when hidden, not just clipped. */}
          <span className={s.markNameTrack}>
            <span className={s.markName}>Top Nomad</span>
          </span>
        </a>

        <button
          type="button"
          className={s.navCta}
          onClick={() => navigate("/apply")}
        >
          <span className={s.navCtaLabel}>
            {NAV_CTA.label}
            <span className={s.navCtaUnderline} aria-hidden="true" />
          </span>
          <span className={s.navCtaArrow} aria-hidden="true">
            ↗
          </span>
        </button>
      </nav>

      {/* The menu opens as a full-screen state rather than a dropdown —
          the behaviour observed in Inspiration 03, and the same colour-panel
          language as the page transition, so the site reads as one system.

          PORTALED TO document.body — `.sheet`/`.sheetClose` are
          `position: fixed; inset: 0`, which only pins to the VIEWPORT if no
          ancestor establishes its own containing block. `filter`,
          `transform`, and `backdrop-filter` on an ancestor all do exactly
          that per spec. `/apply` wraps Nav in a `.navWrap` with
          `backdrop-filter` (needed to hide content sliding under the sticky
          bar), which silently turned that 88px sticky strip into the
          sheet's "viewport" instead of the real one — the full-screen menu
          rendered squashed into an 88px-tall box with page content showing
          through below it. Portaling escapes this for good, on this page
          and any future one that wraps Nav in anything with its own
          stacking context. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <>
                <motion.div
                  id="nav-sheet"
                  className={s.sheet}
                  initial={
                    reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }
                  }
                  animate={
                    reduce
                      ? { opacity: 1 }
                      : {
                          clipPath: "inset(0 0 0% 0)",
                          transition: {
                            duration: duration.panelIn,
                            ease: ease.entrance,
                          },
                        }
                  }
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : {
                          clipPath: "inset(0 0 100% 0)",
                          transition: {
                            duration: duration.panelOut,
                            ease: ease.exit,
                          },
                        }
                  }
                >
                  <div>
                    {NAV.map((item, i) => (
                      <motion.a
                        key={item.href}
                        className={`${s.sheetLink} display`}
                        href={item.href}
                        initial={reduce ? false : { opacity: 0, y: 14 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: {
                            delay: reduce ? 0 : 0.16 + i * 0.05,
                            duration: 0.5,
                            ease: ease.entrance,
                          },
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          go(item.href);
                        }}
                      >
                        {item.label}
                      </motion.a>
                    ))}
                  </div>

                  {/* The enquiry action lives here now that the mobile bar no
                  longer carries it — one tap from the menu, and still the
                  first thing in it. */}
                  <motion.button
                    type="button"
                    className={s.sheetCta}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        delay: reduce ? 0 : 0.16 + NAV.length * 0.05,
                        duration: 0.5,
                        ease: ease.entrance,
                      },
                    }}
                    onClick={() => go("/apply")}
                  >
                    {NAV_CTA.label}
                  </motion.button>

                  <div className={s.sheetFoot}>
                    <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                  </div>
                </motion.div>

                <button className={s.sheetClose} onClick={() => setOpen(false)}>
                  Close
                </button>
              </>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
