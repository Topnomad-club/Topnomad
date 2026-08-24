"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ease, duration } from "@/motion/easing";

/* ==========================================================================
   THE PAGE TRANSITION — authority §10 and §38.

   ONE reusable system. Not a separate page-opening animation per route.

     Navigation click → overlay enters → route change → destination mounts
     → overlay exits → destination reveal

   §10's sequence, and what each step maps to here:
     01 Click            — the nav item responds immediately (handled in the
                           nav's own press state, before this runs)
     02 Closing field    — brand-colour panels expand across the viewport
     03 Page disappears  — the outgoing page is CONCEALED by the panel, not
                           faded away
     04 Route change     — router.push() happens while the viewport is covered
     05 Opening field    — the destination is revealed through the same panel
     06 Content resolves — the new page's content enters after

   "A physical editorial page turning / colour sheet passing across the
   screen", not a generic loading animation. So the panels continue in ONE
   direction — they sweep up and off, they do not retreat back the way they
   came. A curtain that opens the way it closed reads as a loader.

   The layered stagger comes from the client's own observed material:
   Inspiration 03 records "large horizontal colour bands... orange, pale cream
   and blue in sequence... behaving like sliding/expanding panels rather than
   an opacity-only fade."

   TOTAL BUDGET: 500–800ms. Currently 380 + 380 = 760ms with the stagger
   overlapping inside that. Do not grow it.

   GSAP BOUNDARY: this overlay is a SIBLING of the page content and is
   position:fixed. It never wraps, and never establishes a transform context
   above, anything GSAP measures. See components/route/ — that subtree
   contains no framer-motion at all.
   ========================================================================== */

/* The colour comes from the approved palette and may vary by destination,
   but it must still read as one system (§38). Three layers, brand order. */
const PANELS = ["var(--color-savanna)", "var(--color-terra-700)", "var(--color-cream)"];

const DESTINATION_LEAD: Record<string, string> = {
  "/tours": "var(--color-savanna)",
  "/groups": "var(--color-sage)",
  "/academy": "var(--color-terra-700)",
  "/services": "var(--color-gold)",
  "/journal": "var(--color-cream-soft)",
  "/about": "var(--color-savanna-900)",
};

type Ctx = { navigate: (href: string) => void; isTransitioning: boolean };

const TransitionContext = createContext<Ctx>({
  navigate: () => {},
  isTransitioning: false,
});

export const usePageTransition = () => useContext(TransitionContext);

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [covering, setCovering] = useState(false);
  const [lead, setLead] = useState<string | null>(null);
  const busy = useRef(false);

  const navigate = useCallback(
    (href: string) => {
      if (busy.current) return;

      /* In-page anchors are not route changes. Firing a full-viewport panel
         for a scroll would be theatre. */
      if (href.startsWith("#")) {
        document
          .querySelector(href)
          ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        return;
      }

      /* §34: remove large page choreography under reduced motion. Navigate
         straight away — the content is preserved, only the choreography goes. */
      if (reduce) {
        router.push(href);
        return;
      }

      busy.current = true;
      setLead(DESTINATION_LEAD[href] ?? null);
      setCovering(true);

      /* Route change happens while the viewport is covered (§10 step 04). */
      window.setTimeout(() => {
        router.push(href);
        window.setTimeout(() => {
          setCovering(false);
          busy.current = false;
        }, 90);
      }, duration.panelIn * 1000 + 120);
    },
    [reduce, router]
  );

  return (
    <TransitionContext.Provider value={{ navigate, isTransitioning: covering }}>
      {children}

      <AnimatePresence>
        {covering && (
          <div
            className="pointer-events-none fixed inset-0 z-[999]"
            aria-hidden="true"
          >
            {PANELS.map((colour, i) => (
              <motion.div
                key={i}
                className="absolute inset-0 origin-bottom"
                style={{ background: i === 0 && lead ? lead : colour }}
                initial={{ scaleY: 0 }}
                animate={{
                  scaleY: 1,
                  transition: {
                    duration: duration.panelIn,
                    ease: ease.entrance,
                    delay: i * 0.055,
                  },
                }}
                exit={{
                  /* Continues upward and off — a sheet passing across the
                     screen, not a curtain reopening. */
                  scaleY: 0,
                  transformOrigin: "top",
                  transition: {
                    duration: duration.panelOut,
                    ease: ease.exit,
                    delay: (PANELS.length - 1 - i) * 0.055,
                  },
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}
