"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { NAV, NAV_CTA, CONTACT } from "@/lib/content";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import { ease, spring, duration } from "@/motion/easing";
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

export function Nav() {
  const { navigate } = usePageTransition();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);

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
      <div className={s.wrap}>
        <nav className={s.pill} aria-label="Primary">
          <a
            className={s.mark}
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              go("#top");
            }}
          >
            <Image
              src="/brand/mark-color.png"
              alt="Top Nomad"
              width={22}
              height={23}
              priority
            />
            <span>Top Nomad</span>
          </a>

          {NAV.map((item) => (
            <motion.a
              key={item.href}
              className={s.link}
              href={item.href}
              /* §7: "text moves slightly — 1–2px translation". The recessed
                 chip behind the label is the surface cue and stays; this is
                 the label itself answering the pointer. 1px, springing.

                 THE AMPLITUDE IS GATED ON REDUCED MOTION, NEVER THE PROP.
                 framer adds tabindex="0" to an element that carries a hover
                 or tap gesture, so making the PROP conditional on
                 useReducedMotion() changes the server-rendered attributes —
                 the server has no matchMedia and always renders the animated
                 branch, the client with reduce enabled renders the other one,
                 and React reports a hydration mismatch it will not patch.
                 Passing the prop unconditionally and zeroing the value keeps
                 one tree and still honours §47. */
              whileHover={{ y: reduce ? 0 : -1 }}
              whileFocus={{ y: reduce ? 0 : -1 }}
              whileTap={{ scale: reduce ? 1 : 0.975 }}
              transition={spring.press}
              onClick={(e) => {
                e.preventDefault();
                go(item.href);
              }}
            >
              {item.label}
            </motion.a>
          ))}

          <button
            className={s.menuBtn}
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="nav-sheet"
          >
            <span className={s.bars} aria-hidden="true">
              <i />
              <i />
            </span>
            Menu
          </button>

          <motion.a
            className={s.cta}
            href={NAV_CTA.href}
            /* §37 HOVER: the button physically lifts. Geometry only — the
               shadow deepens in CSS and the fill never changes, which is
               what keeps the label pinned at 5.32:1 in every state. */
            whileHover={{ y: reduce ? 0 : -2 }}
            whileFocus={{ y: reduce ? 0 : -2 }}
            whileTap={{ scale: reduce ? 1 : 0.975 }}
            transition={spring.press}
            onClick={(e) => {
              e.preventDefault();
              go(NAV_CTA.href);
            }}
          >
            {NAV_CTA.label}
          </motion.a>
        </nav>
      </div>

      {/* The menu opens as a full-screen state rather than a dropdown —
          the behaviour observed in Inspiration 03, and the same colour-panel
          language as the page transition, so the site reads as one system. */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              id="nav-sheet"
              className={s.sheet}
              initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
              animate={
                reduce
                  ? { opacity: 1 }
                  : {
                      clipPath: "inset(0 0 0% 0)",
                      transition: { duration: duration.panelIn, ease: ease.entrance },
                    }
              }
              exit={
                reduce
                  ? { opacity: 0 }
                  : {
                      clipPath: "inset(0 0 100% 0)",
                      transition: { duration: duration.panelOut, ease: ease.exit },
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
              <motion.a
                className={s.sheetCta}
                href={NAV_CTA.href}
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
                onClick={(e) => {
                  e.preventDefault();
                  go(NAV_CTA.href);
                }}
              >
                {NAV_CTA.label}
              </motion.a>

              <div className={s.sheetFoot}>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">
                  Message on WhatsApp
                </a>
              </div>
            </motion.div>

            <button className={s.sheetClose} onClick={() => setOpen(false)}>
              Close
            </button>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
