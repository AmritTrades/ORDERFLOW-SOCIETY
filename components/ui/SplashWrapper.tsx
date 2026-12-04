"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import SplashScreen from "./SplashScreen";
import { markIntroDone } from "@/lib/intro";

/*
 * SplashWrapper — the page content is ALWAYS rendered (server-side too),
 * so search engines and AI crawlers (ChatGPT, Perplexity, Google) can read it.
 * The splash is an overlay on top, shown on every page load on every device.
 */
export default function SplashWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <MotionConfig reducedMotion="user">
      {/* The intro always plays, on every load and device. It gets its own MotionConfig so
          an OS "reduce motion" setting (Windows turns it on when Animation effects is off)
          can't make the slide-up jump. When the slide-up has finished, the desktop globe's
          WebGL setup and the trading stack's WebGL are allowed to start (lib/intro). */}
      <MotionConfig reducedMotion="never">
        <AnimatePresence onExitComplete={markIntroDone}>
          {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
        </AnimatePresence>
      </MotionConfig>
      {children}
    </MotionConfig>
  );
}
