"use client";

import { useEffect, useRef } from "react";
import { markIntroDone, markIntroSlideStart } from "@/lib/intro";

/* ─── Film grain data-URI (fractalNoise SVG, tiled, 4% opacity) ── */
const GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E" +
  "%3Cfilter id='g'%3E" +
  "%3CfeTurbulence type='fractalNoise' baseFrequency='0.68' numOctaves='4' stitchTiles='stitch'/%3E" +
  "%3CfeColorMatrix type='saturate' values='0'/%3E" +
  "%3C/filter%3E" +
  "%3Crect width='200' height='200' filter='url(%23g)' opacity='1'/%3E" +
  "%3C/svg%3E\")";

/*
 * The whole intro runs on CSS keyframes, so it starts on the very first paint
 * (it is in the server HTML) and never waits for JavaScript, fonts, images or WebGL.
 * Same animation as the original intro:
 *   0 – 0.65 s     text blurs in + letter-spacing expands   (0.16,1,0.3,1)
 *   0.55 – 1.0 s   hairline grows
 *   1.0 – 1.55 s   whole panel slides up (-100%), transform only   (0.76,0,0.24,1)
 * It plays on every page load; html[data-splash=skip] (set by the inline head script
 * for visitors who ask for reduced motion) hides it before the first paint.
 */
const SPLASH_CSS = `
/* opacity + blur in their own animation so the compositor can run them even while
   the main thread is busy loading the page; letter-spacing (a layout property) runs
   alongside with the exact same timing */
@keyframes ofs-splash-fade {
  from { opacity: 0; filter: blur(14px); }
  to   { opacity: 1; filter: blur(0px); }
}
@keyframes ofs-splash-track {
  from { letter-spacing: 0.04em; }
  to   { letter-spacing: 0.28em; }
}
@keyframes ofs-splash-line {
  from { opacity: 0; transform: scaleX(0); }
  to   { opacity: 1; transform: scaleX(1); }
}
@keyframes ofs-splash-out {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(0, -100%, 0); visibility: hidden; }
}
.ofs-splash {
  will-change: transform;
  animation: ofs-splash-out 0.55s cubic-bezier(0.76, 0, 0.24, 1) 1s both;
}
.ofs-splash-text {
  animation:
    ofs-splash-fade 0.65s cubic-bezier(0.16, 1, 0.3, 1) both,
    ofs-splash-track 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.ofs-splash-line {
  animation: ofs-splash-line 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.55s both;
}
html[data-splash=skip] .ofs-splash { display: none; }
`;

/* Slide-up starts 1.0 s and ends 1.55 s after the panel first paints */
const SLIDE_MS = 1000;
const END_MS = 1550;
/* Hard ceiling from the moment JavaScript takes over */
const MAX_MS = 1700;

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  /* Stable ref so effects don't need onComplete in their deps */
  const cb = useRef(onComplete);
  useEffect(() => { cb.current = onComplete; }, [onComplete]);

  const panel = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const finish = () => {
    if (done.current) return;
    done.current = true;
    markIntroDone(); // heavy work (WebGL, ticker, hero entrance) starts now
    cb.current();    // removes the panel from the DOM
  };

  useEffect(() => {
    /* Lock body scroll while the panel is still up */
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    /* Safety net in case animationend never arrives (background tab, old browser):
       finish when the CSS slide-up should have ended, measured from when it actually
       started painting; if hydration was already that late, finish right away.
       Even without any JavaScript the panel ends hidden (keyframe sets visibility). */
    let left = MAX_MS;
    let slideLeft = SLIDE_MS;
    const anim = panel.current?.getAnimations?.().find(
      (a) => (a as CSSAnimation).animationName === "ofs-splash-out"
    );
    if (anim && typeof anim.startTime === "number") {
      // startTime is on the same clock as performance.now(); the 1 s delay comes after it
      left = Math.min(MAX_MS, anim.startTime + END_MS + 50 - performance.now());
      slideLeft = anim.startTime + SLIDE_MS - performance.now();
    }
    const t = setTimeout(finish, Math.max(0, left));
    // backup for the animationstart event below
    const ts = setTimeout(markIntroSlideStart, Math.max(0, Math.min(slideLeft, left)));
    return () => {
      clearTimeout(t);
      clearTimeout(ts);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={panel}
      className="ofs-splash"
      onAnimationStart={(e) => {
        if (e.animationName === "ofs-splash-out") markIntroSlideStart(); // the hero globe starts now
      }}
      onAnimationEnd={(e) => {
        if (e.animationName === "ofs-splash-out") finish();
      }}
      style={{
        position:       "fixed",
        inset:          0,
        background:     "#000000",
        display:        "flex",
        flexDirection:  "column",
        alignItems:     "center",
        justifyContent: "center",
        zIndex:         9999,
        overflow:       "hidden",
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: SPLASH_CSS }} />

      {/* Film grain overlay: fractalNoise SVG tiled at 200 x 200 px, 4.5% opacity, screen blend */}
      <div
        aria-hidden
        style={{
          position:        "absolute",
          inset:           0,
          backgroundImage: GRAIN_URI,
          backgroundSize:  "200px 200px",
          opacity:         0.045,
          mixBlendMode:    "screen",
          pointerEvents:   "none",
        }}
      />

      {/* ORDERFLOW SOCIETY: blur-in, letter-spacing tight to wide, 0.5 px R / B chromatic split */}
      <span
        className="ofs-splash-text"
        style={{
          fontFamily:    "var(--font-inter),-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
          fontSize:      "clamp(0.65rem, 1.8vw, 0.95rem)",
          fontWeight:    800,
          color:         "#ffffff",
          textTransform: "uppercase",
          textAlign:     "center",
          whiteSpace:    "nowrap",
          userSelect:    "none",
          position:      "relative",
          zIndex:        1,
          textShadow:    "-0.5px 0 rgba(255,50,50,0.18), 0.5px 0 rgba(50,50,255,0.18)",
        }}
      >
        Orderflow Society
      </span>

      {/* Thin hairline below text */}
      <div
        className="ofs-splash-line"
        style={{
          marginTop:       "1.5rem",
          width:           "2rem",
          height:          "1px",
          background:      "rgba(255,255,255,0.2)",
          transformOrigin: "center",
          position:        "relative",
          zIndex:          1,
        }}
      />
    </div>
  );
}
