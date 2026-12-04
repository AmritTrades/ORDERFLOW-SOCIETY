"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is on (or near) the screen AND the tab is visible.
 * Used to pause endless animations that nobody can see. Starts true so the
 * server render and the first client render match and nothing changes visually.
 */
export function useLive(ref: RefObject<Element>, rootMargin = "100px"): boolean {
  const [live, setLive] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let inView = true;
    const sync = () => setLive(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      (ents) => {
        inView = ents.some((e) => e.isIntersecting);
        sync();
      },
      { rootMargin }
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ref, rootMargin]);

  return live;
}
