"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import SplashScreen from "./SplashScreen";

/*
 * SplashWrapper — the page content is ALWAYS rendered (server-side too),
 * so search engines and AI crawlers (ChatGPT, Perplexity, Google) can read it.
 * The splash is an overlay on top, shown on every page load and skipped
 * for visitors who ask for reduced motion.
 */
export default function SplashWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // plays on every page load; only skipped for visitors who ask for reduced motion
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setShowSplash(false);
    } catch {
      /* matchMedia unavailable: just show the splash */
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>
      {children}
    </MotionConfig>
  );
}
