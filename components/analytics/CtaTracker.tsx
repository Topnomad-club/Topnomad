"use client";

import { useEffect } from "react";
import { track } from "./Analytics";

/* One listener for every link into the Plan your trip form, so no button has to wire its own event.
   Fires cta_click with the page it came from and the interest it carries (see Analytics.tsx). */
export function CtaTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="/apply"]') as HTMLAnchorElement | null;
      if (!link) return;
      const interest = new URL(link.href).searchParams.get("interest") ?? "";
      track("cta_click", { location: window.location.pathname, interest: interest.slice(0, 100) });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
