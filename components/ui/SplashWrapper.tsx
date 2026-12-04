"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import SplashScreen from "./SplashScreen";

/*
 * SplashWrapper: the page content is ALWAYS rendered (server-side too),
 * so search engines and AI crawlers (ChatGPT, Perplexity, Google) can read it.
 * The splash is an overlay on top, shown once per browser session and skipped
 * for visitors who ask for reduced motion. That decision is made by the inline
 * script in app/layout.tsx before the first paint (html[data-splash]).
 */
export default function SplashWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (document.documentElement.dataset.splash === "skip") setShowSplash(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      {children}
    </MotionConfig>
  );
}
