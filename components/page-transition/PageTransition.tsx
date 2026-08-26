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
import { useRouter, usePathname } from "next/navigation";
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
  /* /enquire is the first of these that is actually reachable — every CTA
     on the page routes here now (25 Aug), which is also this system's first
     live trigger; every entry above it predates a route that exists. */
  "/enquire": "var(--color-ochre-700)",
};

type Ctx = { navigate: (href: string) => void; isTransitioning: boolean };

const TransitionContext = createContext<Ctx>({
  navigate: () => {},
  isTransitioning: false,
});

export const usePageTransition = () => useContext(TransitionContext);

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [covering, setCovering] = useState(false);
  const [lead, setLead] = useState<string | null>(null);
  const busy = useRef(false);

  const navigate = useCallback(
    (href: string) => {
      if (busy.current) return;

      /* In-page anchors are not route changes ON THE PAGE THAT OWNS THEM —
         but `/enquire` is a second real page now (25 Aug), and the nav's
         own Story/Tours/… links are still plain "#story" hrefs. Clicked from
         there, the target does not exist on this page at all, so the old
         behaviour was a silent no-op. Route home with the hash instead;
         Next's own App Router scrolls to a hash target once it mounts. */
      if (href.startsWith("#")) {
        if (pathname === "/") {
          document
            .querySelector(href)
            ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        } else {
          router.push(`/${href}`);
        }
        return;
      }

      /* §34: remove large page choreography under reduced motion. Navigate
         straight away — the content is preserved, only the choreography goes. */
      if (reduce) {
        router.push(href);
        return;
      }

      busy.current = true;
      /* `href` may carry a query string (`/enquire?topic=trip`) — the lead
         colour is keyed by destination, not by the specific enquiry topic,
         so the lookup matches on the path alone. */
      setLead(DESTINATION_LEAD[href.split("?")[0]] ?? null);
      setCovering(true);

      /* Route change happens while the viewport is covered (§10 step 04). */
      window.setTimeout(() => {
        router.push(href);
        /* WAIT FOR THE NEW ROUTE TO ACTUALLY PAINT, not a fixed guess.
           This was a flat 90ms, which measured fine against a light page but
           produced real dropped frames — a cluster of 30-60ms frame gaps
           landing exactly here — once the destination got heavier (/enquire
           mounts Nav, Footer and a full form; several of them run their own
           useScroll/useMotionValueEvent hooks on mount). The reveal
           animation was racing that mount for the main thread. Two
           requestAnimationFrame callbacks is the standard way to wait for a
           committed paint rather than betting on a timer being long enough
           for whatever the destination turns out to cost. */
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setCovering(false);
            busy.current = false;
          });
        });
      }, duration.panelIn * 1000 + 120);
    },
    [reduce, router, pathname]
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
