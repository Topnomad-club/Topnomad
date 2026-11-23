/** Progressive enhancement: untouched CSS is always the complete, readable state. */
export function observeTripCards(root: HTMLElement, seen: Set<string>): () => void {
  const view = root.ownerDocument.defaultView;
  if (!view || !("IntersectionObserver" in view)) return () => {};
  const reduced = view.matchMedia("(prefers-reduced-motion: reduce)");
  const animations = new Map<HTMLElement, Animation>();
  const document = root.ownerDocument;
  let keyboard = false;
  let disposed = false;
  const settle = () => {
    animations.forEach((animation) => animation.cancel());
    animations.clear();
  };
  const onKey = () => { keyboard = true; settle(); };
  const onPointer = () => { keyboard = false; };
  const onPreference = () => { if (reduced.matches) settle(); };
  const onFocus = () => {
    animations.forEach((animation, card) => {
      if (card.contains(document.activeElement)) { animation.cancel(); animations.delete(card); }
    });
  };
  const easing = view.getComputedStyle(root).getPropertyValue("--gpt-ease-out").trim()
    || view.getComputedStyle(root).getPropertyValue("--ease-editorial").trim()
    || "cubic-bezier(0.23,1,0.32,1)";
  const observer = new view.IntersectionObserver((entries) => {
    if (disposed) return;
    const incoming = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    incoming.forEach((entry, index) => {
      const card = entry.target as HTMLElement;
      const identity = card.dataset.tripCard;
      observer.unobserve(card);
      if (!identity || seen.has(identity)) return;
      seen.add(identity);
      // Filtering by keyboard and focusing a card must never wait for decoration.
      if (reduced.matches || keyboard || card.contains(document.activeElement)
        || document.activeElement?.matches("input, select, textarea") || typeof card.animate !== "function") return;
      try {
        const animation = card.animate([
          { opacity: 0, transform: "translate3d(0,12px,0)" },
          { opacity: 1, transform: "translate3d(0,0,0)" },
        ], { duration: 380, delay: Math.min(index, 2) * 45, easing, fill: "backwards" });
        animations.set(card, animation);
        animation.onfinish = () => { animations.delete(card); animation.cancel(); };
      } catch { /* Missing or failed animation support leaves the static card visible. */ }
    });
  }, { threshold: .08, rootMargin: "0px 0px -24px 0px" });
  root.querySelectorAll<HTMLElement>("[data-trip-card]").forEach((card) => {
    if (!seen.has(card.dataset.tripCard ?? "")) observer.observe(card);
  });
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("pointerdown", onPointer, true);
  root.addEventListener("focusin", onFocus);
  reduced.addEventListener("change", onPreference);
  return () => {
    disposed = true;
    observer.disconnect();
    settle();
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("pointerdown", onPointer, true);
    root.removeEventListener("focusin", onFocus);
    reduced.removeEventListener("change", onPreference);
  };
}
