"use client";

import { useRef, useLayoutEffect, useState } from "react";
import { motion, useMotionValue, useAnimationFrame } from "framer-motion";
import { Quote } from "lucide-react";
import { useIsDark } from "@/lib/use-is-dark";

/* ─── Static constants ────────────────────────────────────────── */
const EASE = [0.16, 1, 0.3, 1] as const;
const MONO = "var(--font-jetbrains),'JetBrains Mono','Fira Code',ui-monospace,monospace";
const SANS = "var(--font-inter),-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
const GOLD = "rgba(201,162,39,";

/* ─── Data ────────────────────────────────────────────────────── */
const FEATURED = {
  name: "1-on-1 Mentorship Student",
  tag:  "1-on-1 Mentorship · Transitioned from ICT",
  text: `When I first met Amrit, I had just started transitioning from one year of studying ICT concepts to order flow trading. He guided me with daily examples of why he would take or avoid a trade.

After 3 months:
• Max drawdown dropped to $180 (down from $400 with ICT)
• Taking 1-2 high-quality trades with real confidence by interpreting institutional data in real-time
• Take-profit targets consistently range from 2.5R to 4–5R
• Improved both technically and psychologically.`,
};

type Review = { name: string; text: string; tag?: string };

const ROW_1: Review[] = [
  { name: "Dhruv",           text: "finally understanding how the tape moves. i used to be so confused but the way u explain delta and footprint is actually simple. best mentor so far." },
  { name: "Nick",            text: "Top tier 1-on-1 mentorship. No fluff, just pure data. If you use ATAS, you need his templates. My execution is much cleaner now.", tag: "ATAS" },
  { name: "Harry S.",        text: "Really organized guy. The sessions are intense but clear. I appreciate that he always stops to ask if i have doubts. Feeling confident for the first time." },
  { name: "Amrit Randhawa",  text: "Great experience learning order flow from Amrit. Helped me set up ATAS, templates, footprint, gamma levels, and tight SL execution. Takes time to answer every doubt.", tag: "1-on-1 Mentorship" },
  { name: "Laksamana",       text: "Learnt AMT, VWAP, DOM, and time & sales workflow framework. His Loom videos and heatmap analysis clearly show market destination.", tag: "Framework & Heatmap" },
];

const ROW_2: Review[] = [
  { name: "Akhi",     text: "had the first session and it was very informative. he talks about building a foundation and telling you to do things which makes you a trader. not just some random strategy." },
  { name: "Zaid",     text: "shoutout to amrit for the atas templates. saved me so much time. now i can actually see where the big orders are sitting on the heatmap. solid.", tag: "ATAS" },
  { name: "Harpreet", text: "i just want to start by saying thank u for everything you're doing. the level of support u give is honestly not something u find everywhere. every time i have a problem or don't understand something, i can just text u and you're always available.", tag: "1-on-1 Mentorship" },
  { name: "dineshv",  text: "Was confused by free stuff everywhere. Amrit provided structured order flow learning from basics, plus full ATAS setup.", tag: "Structured Learning" },
  { name: "Jeremiah", text: "Amrit is a great mentor and unbiased. Helped me a lot when I was new — you can consult him without any stress.", tag: "Community" },
];

/* ─── Theme token pack ────────────────────────────────────────── */
interface Tokens {
  em:          string;  /* rgba prefix, e.g. "rgba(0,255,65," */
  cardBg:      string;
  cardBorder:  (a: number) => string;
  cardShadow:  (hov: boolean) => string;
  textBody:    string;
  textName:    string;
  dotColor:    string;
  label:       string;
  hint:        string;
  head1:       string;
  grad2:       string;  /* "no filters." gradient */
  dropShadow2: string;
  featBg:      string;
  featText:    string;
  featName:    string;
}

function buildTokens(isDark: boolean): Tokens {
  if (isDark) {
    const em = "rgba(0,255,65,";
    return {
      em,
      cardBg:     "rgba(9,9,11,0.5)",
      cardBorder: (a) => `rgba(0,255,65,${a})`,
      cardShadow: (hov) =>
        hov
          ? `0 0 22px rgba(0,255,65,0.18), 0 0 44px rgba(0,255,65,0.06), inset 0 0 18px rgba(0,255,65,0.03)`
          : "0 0 0 transparent",
      textBody:    "rgba(255,255,255,0.45)",
      textName:    "rgba(255,255,255,0.65)",
      dotColor:    "rgba(255,255,255,0.08)",
      label:       `${em}0.55)`,
      hint:        `${em}0.22)`,
      head1:       "#ffffff",
      grad2:       "linear-gradient(90deg, #ffffff 0%, #00FF00 100%)",
      dropShadow2: "drop-shadow(0 0 12px rgba(0,255,0,0.4))",
      featBg:      "rgba(9,9,11,0.6)",
      featText:    "rgba(255,255,255,0.65)",
      featName:    "rgba(255,255,255,0.85)",
    };
  }

  /* ── Light mode ── */
  const em = "rgba(4,120,87,";  /* emerald-700 */
  return {
    em,
    cardBg:     "rgba(255,255,255,0.92)",
    cardBorder: (a) => `rgba(4,120,87,${a})`,
    cardShadow: (hov) =>
      hov
        ? "0 4px 20px rgba(4,120,87,0.12), 0 1px 6px rgba(4,120,87,0.08)"
        : "0 1px 4px rgba(0,0,0,0.06)",
    textBody:    "rgba(0,0,0,0.62)",
    textName:    "rgba(0,0,0,0.78)",
    dotColor:    "rgba(0,0,0,0.06)",
    label:       `${em}0.75)`,
    hint:        `${em}0.5)`,
    head1:       "#000000",
    grad2:       "linear-gradient(90deg, #111111 0%, #065f46 100%)",
    dropShadow2: "drop-shadow(0 0 8px rgba(4,120,87,0.2))",
    featBg:      "rgba(255,255,255,0.95)",
    featText:    "rgba(0,0,0,0.65)",
    featName:    "rgba(0,0,0,0.85)",
  };
}

/* ─── Helper ──────────────────────────────────────────────────── */
function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

/* ─── Marquee card ────────────────────────────────────────────── */
function ReviewCard({ review, tk, fluid = false }: { review: Review; tk: Tokens; fluid?: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      style={{
        flexShrink:           0,
        width:                fluid ? "100%" : "clamp(240px, 28vw, 340px)",
        height:               fluid ? "100%" : undefined,
        background:           tk.cardBg,
        border:               `1px solid ${tk.cardBorder(hovered ? 0.55 : 0.18)}`,
        borderRadius:         "14px",
        padding:              "1.25rem",
        backdropFilter:       "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        boxShadow:            tk.cardShadow(hovered),
        transition:           "border-color 0.18s ease, box-shadow 0.18s ease",
        cursor:               "default",
        userSelect:           "none",
        position:             "relative",
        overflow:             "hidden",
      }}
    >
      {/* Top-edge glow beam */}
      <div
        aria-hidden
        style={{
          position:      "absolute",
          top:           0,
          left:          "10%",
          right:         "10%",
          height:        "1px",
          background:    `linear-gradient(90deg, transparent, ${tk.cardBorder(0.9)}, transparent)`,
          opacity:       hovered ? 1 : 0,
          transition:    "opacity 0.18s ease",
          pointerEvents: "none",
        }}
      />

      {/* Name row */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.75rem" }}>
        {/* Avatar */}
        <div style={{
          width:          28,
          height:         28,
          borderRadius:   "50%",
          background:     tk.cardBorder(0.1),
          border:         `1px solid ${tk.cardBorder(0.22)}`,
          display:        "flex",
          alignItems:     "center",
          justifyContent: "center",
          flexShrink:     0,
        }}>
          <span style={{ fontFamily: MONO, fontSize: "0.55rem", fontWeight: 700, color: tk.cardBorder(0.8) }}>
            {initials(review.name)}
          </span>
        </div>

        {/* Name */}
        <span style={{
          fontFamily:    MONO,
          fontSize:      "0.67rem",
          fontWeight:    700,
          letterSpacing: "0.1em",
          color:         tk.textName,
          textTransform: "uppercase",
          flex:          1,
        }}>
          {review.name}
        </span>

        {/* Tag */}
        {review.tag && (
          <span style={{
            fontFamily:    MONO,
            fontSize:      "0.52rem",
            fontWeight:    600,
            letterSpacing: "0.08em",
            color:         tk.cardBorder(0.75),
            textTransform: "uppercase",
            padding:       "0.18rem 0.5rem",
            borderRadius:  "999px",
            background:    tk.cardBorder(0.08),
            border:        `1px solid ${tk.cardBorder(0.18)}`,
            whiteSpace:    "nowrap",
          }}>
            {review.tag}
          </span>
        )}
      </div>

      {/* Body */}
      <p className="m-body" style={{
        fontFamily: SANS,
        fontSize:   "0.84rem",
        color:      tk.textBody,
        lineHeight: 1.65,
        margin:     0,
      }}>
        {review.text}
      </p>
    </motion.div>
  );
}

/* ─── Infinite marquee track ──────────────────────────────────── */
function MarqueeTrack({
  reviews,
  direction,
  speed = 55,
  tk,
}: {
  reviews: Review[];
  direction: "left" | "right";
  speed?: number;
  tk: Tokens;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const x        = useMotionValue(0);
  const paused   = useRef(false);
  const setWidth = useRef(0);

  const tripled = [...reviews, ...reviews, ...reviews];

  useLayoutEffect(() => {
    if (!trackRef.current) return;
    setWidth.current = trackRef.current.scrollWidth / 3;
    if (direction === "right") x.set(-setWidth.current);
  }, [direction, x]);

  useAnimationFrame((_, delta) => {
    if (paused.current || setWidth.current === 0) return;
    const sign = direction === "left" ? -1 : 1;
    let next = x.get() + (sign * speed * delta) / 1000;
    if (next <= -setWidth.current) next += setWidth.current;
    if (next >= 0)                  next -= setWidth.current;
    x.set(next);
  });

  return (
    <div
      className="overflow-hidden"
      style={{ paddingBlock: "10px" }}
      onMouseEnter={() => { paused.current = true;  }}
      onMouseLeave={() => { paused.current = false; }}
    >
      <motion.div
        ref={trackRef}
        style={{ x, display: "flex", gap: "0.875rem", width: "max-content" }}
      >
        {tripled.map((r, i) => <ReviewCard key={i} review={r} tk={tk} />)}
      </motion.div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════ */

export default function StudentSuccess() {
  const isDark = useIsDark();
  const [featOpen, setFeatOpen] = useState(false);
  const tk     = buildTokens(isDark);

  return (
    <section
      id="student-success"
      className="py-12 md:py-28 relative overflow-hidden"
      style={{ background: "var(--background)" }}
    >
      {/* Dot grid */}
      <div
        className="fade-y absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${tk.dotColor} 1px, transparent 1px)`,
          backgroundSize:  "28px 28px",
        }}
      />
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 90% 65% at 50% 50%, transparent 20%, var(--background) 100%)",
        }}
      />
      {/* Ambient bloom */}
      {isDark && (
        <div
          className="fade-y absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 55% 35% at 50% 72%, rgba(0,255,65,0.025) 0%, transparent 70%)",
          }}
        />
      )}

      {/* ── Header + Featured ── */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65, ease: EASE }}
          className="mb-8 md:mb-14"
        >
          <p className="section-label">
            Student Success
          </p>

          <div
            className="m-h2"
            style={{
              fontSize:      "clamp(2.4rem, 5vw, 4rem)",
              fontWeight:    800,
              lineHeight:    1.05,
              letterSpacing: "-0.04em",
            }}
          >
            {/* Line 1 */}
            <span style={{ color: tk.head1, display: "block" }}>
              what they&apos;re saying.
            </span>

            {/* Line 2 — "no filters." gradient */}
            <div style={{ filter: tk.dropShadow2 }}>
              <span
                style={{
                  display:              "block",
                  background:           tk.grad2,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor:  "transparent",
                  backgroundClip:       "text",
                }}
              >
                no filters.
              </span>
            </div>
          </div>
        </motion.div>

        {/* ── Harpreet — Lead Testimonial ── */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-6 md:mb-14 m-card"
          style={{
            background:           tk.featBg,
            border:               `1px solid ${GOLD}0.25)`,
            borderRadius:         "18px",
            padding:              "clamp(1.5rem, 3vw, 2.25rem)",
            backdropFilter:       "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            boxShadow:            isDark
              ? `0 0 80px ${GOLD}0.06), inset 0 0 40px ${GOLD}0.02)`
              : `0 4px 24px rgba(201,162,39,0.08)`,
            position:             "relative",
            overflow:             "hidden",
          }}
        >
          {/* Gold corner bloom */}
          <div aria-hidden style={{
            position:      "absolute",
            top:           0,
            right:         0,
            width:         260,
            height:        260,
            background:    `radial-gradient(circle at top right, ${GOLD}${isDark ? "0.1" : "0.06"}) 0%, transparent 65%)`,
            pointerEvents: "none",
          }} />
          {/* Gold top-edge beam */}
          <div aria-hidden style={{
            position:   "absolute",
            top:        0,
            left:       "15%",
            right:      "15%",
            height:     "1px",
            background: `linear-gradient(90deg, transparent, ${GOLD}0.7), transparent)`,
          }} />

          <Quote size={24} style={{ color: `${GOLD}0.4)`, marginBottom: "1rem" }} strokeWidth={1.5} />

          <p
            className={`m-body ${featOpen ? "" : "m-clamp"}`}
            style={{
            fontFamily:   SANS,
            fontSize:     "clamp(0.975rem, 1.4vw, 1.1rem)",
            color:        tk.featText,
            lineHeight:   1.82,
            marginBottom: "1.5rem",
            maxWidth:     "72ch",
            whiteSpace:   "pre-line",
          }}>
            {FEATURED.text}
          </p>
          <button
            type="button"
            onClick={() => setFeatOpen((o) => !o)}
            className="md:hidden -mt-3 mb-5 underline underline-offset-4"
            style={{ fontSize: "0.875rem", color: `${GOLD}0.8)` }}
          >
            {featOpen ? "Show less" : "Read full review"}
          </button>

          {/* Footer row */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{
              width:          40,
              height:         40,
              borderRadius:   "50%",
              background:     `${GOLD}0.12)`,
              border:         `1px solid ${GOLD}0.3)`,
              display:        "flex",
              alignItems:     "center",
              justifyContent: "center",
              flexShrink:     0,
            }}>
              <span style={{ fontFamily: MONO, fontSize: "0.68rem", fontWeight: 800, color: `${GOLD}0.9)` }}>
                {initials(FEATURED.name)}
              </span>
            </div>

            <div>
              <span style={{
                fontFamily:    MONO,
                fontSize:      "0.72rem",
                fontWeight:    700,
                letterSpacing: "0.12em",
                color:         tk.featName,
                textTransform: "uppercase",
                display:       "block",
              }}>
                {FEATURED.name}
              </span>
              <span style={{
                fontFamily:    MONO,
                fontSize:      "0.58rem",
                letterSpacing: "0.08em",
                color:         `${GOLD}0.55)`,
                textTransform: "uppercase",
              }}>
                {FEATURED.tag}
              </span>
            </div>

            <div style={{ marginLeft: "auto", display: "flex", gap: "2px" }}>
              {[0,1,2,3,4].map((i) => (
                <span key={i} style={{ color: "#c9a227", fontSize: "0.85rem", lineHeight: 1 }}>★</span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Phones: one swipe row (scroll-snap) instead of two auto-scrolling rows ── */}
      <div
        className="md:hidden relative z-10 flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 pb-1"
        style={{ scrollPaddingLeft: 16 }}
      >
        {[...ROW_1, ...ROW_2].map((r) => (
          <div key={r.name} className="snap-start shrink-0 w-[82vw] max-w-[320px]">
            <ReviewCard review={r} tk={tk} fluid />
          </div>
        ))}
      </div>

      {/* ── Infinite wheel — full bleed (tablet and desktop) ── */}
      <div className="relative hidden md:block">
        <div className="flex flex-col gap-5">
          <MarqueeTrack reviews={ROW_1} direction="left"  speed={55} tk={tk} />
          <MarqueeTrack reviews={ROW_2} direction="right" speed={46} tk={tk} />
        </div>

        {/* Edge fades */}
        <div
          className="absolute inset-y-0 left-0 pointer-events-none z-10"
          style={{
            width:      "clamp(3rem, 8vw, 8rem)",
            background: "linear-gradient(90deg, var(--background) 0%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-y-0 right-0 pointer-events-none z-10"
          style={{
            width:      "clamp(3rem, 8vw, 8rem)",
            background: "linear-gradient(270deg, var(--background) 0%, transparent 100%)",
          }}
        />
      </div>

      {/* ── Hint ── */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 mt-5 md:mt-8 relative z-10">
        <p
          className="label-mono text-center"
          style={{ color: tk.hint, letterSpacing: "0.14em" }}
        >
          <span className="md:hidden">swipe for more · all reviews are real</span>
          <span className="hidden md:inline">hover to pause · all reviews are real</span>
        </p>
      </div>
    </section>
  );
}
