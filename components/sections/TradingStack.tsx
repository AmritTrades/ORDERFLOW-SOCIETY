"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WarpCarousel, type WarpCard } from "@/components/ui/warp-carousel";

const EASE = [0.16, 1, 0.3, 1] as const;
const vp   = { once: true, margin: "-80px" } as const;

const fadeUp = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

const stagger = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

/* Site tokens (app/globals.css): background #000, foreground #f5f5f5, muted #a0a0a0 */
const STAGE_BG  = "#000000";
const SITE_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';


/**
 * 42-colour brand-tinted mesh (6 x 7 grid): starts near-black and blends towards each
 * blob's colour by weight * exp(-distance^2 / radius^2), so the card stays dark with soft colour.
 */
type Blob = { color: string; x: number; y: number; r: number; w: number };
function hexRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function tintMesh(base: string, blobs: Blob[]): string[] {
  const b = hexRgb(base);
  const cols = blobs.map((bl) => hexRgb(bl.color));
  const out: string[] = [];
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 6; i++) {
      let c: [number, number, number] = [b[0], b[1], b[2]];
      blobs.forEach((bl, k) => {
        const d2 = ((i - bl.x) ** 2 + (j - bl.y) ** 2) / (bl.r * bl.r);
        const a = Math.min(1, bl.w * Math.exp(-d2));
        c = [0, 1, 2].map((ch) => c[ch] + (cols[k][ch] - c[ch]) * a) as [number, number, number];
      });
      out.push("#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join(""));
    }
  }
  return out;
}

const NUMERAL: [string, string] = ["#ffffff", "#a1a1a1"];

/* ATAS: deep purple/blue with a hint of pink in the bottom-left corner */
const ATAS_MESH = tintMesh("#07061a", [
  { color: "#1a1440", x: 2.5, y: 3.0, r: 3.2, w: 0.9 },
  { color: "#2a1f6b", x: 4.2, y: 1.6, r: 2.0, w: 0.8 },
  { color: "#4C49F6", x: 5.0, y: 0.4, r: 1.3, w: 0.45 },
  { color: "#F34D7F", x: 0.0, y: 6.0, r: 1.2, w: 0.3 },
]);

/* MRKT AI: deep navy with a soft sky-blue highlight in the top-right corner */
const MRKT_MESH = tintMesh("#04070f", [
  { color: "#0a1a33", x: 2.5, y: 3.0, r: 3.2, w: 0.9 },
  { color: "#0f2a52", x: 1.4, y: 4.6, r: 2.0, w: 0.8 },
  { color: "#38BDF8", x: 5.0, y: 0.0, r: 1.2, w: 0.3 },
]);

/* IQ Capital: deep green with a mint highlight in the bottom-right corner */
const IQ_MESH = tintMesh("#040a07", [
  { color: "#0d2a1f", x: 2.5, y: 3.0, r: 3.2, w: 0.9 },
  { color: "#14513a", x: 1.2, y: 1.8, r: 2.0, w: 0.75 },
  { color: "#8FEDB8", x: 5.0, y: 6.0, r: 1.2, w: 0.32 },
]);

const cards: WarpCard[] = [
  { title: "ATAS\nOrderflow", value: "01", footer: "Verified partner",   detail: "wave",   numeral: NUMERAL, accent: "#8b7bff", glow: "#5d52c4", mesh: ATAS_MESH,               logo: "/logos/atas.png" },
  { title: "Market\nIntelligence", value: "02", footer: "Market news & bias", detail: "ring", numeral: NUMERAL, accent: "#38BDF8", glow: "#4a9cc8", mesh: MRKT_MESH, logo: "/logos/mrkt.png", logoBox: [96, 36] },
  { title: "IQ\nCapital",     value: "03", footer: "Prop firm I use",    detail: "slider", numeral: NUMERAL, accent: "#8FEDB8", glow: "#5fae86", mesh: IQ_MESH,                 logo: "/logos/iqcapital.png", labels: ["Eval", "Funded"] },
];

/* Soft edge fades so the full-width stage melts into the page */
const EDGE_MASK =
  "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)";

const tools = [
  {
    name: "ATAS Orderflow",
    description: "The platform I use daily for footprint, DOM and heatmap.",
    link: "https://atas.net/pricing/?rs=partners_oft269464",
  },
  {
    name: "MRKT AI",
    description: "AI-powered market intelligence engine. Tracks macro releases, capital flows, headlines, and economic data in real-time.",
    link: "https://www.mrktedge.ai/?ref=amritpal",
  },
  {
    name: "IQ Capital",
    description: "The prop firm I trade with.",
    link: "https://checkout.iqcapital.io/products?aff=apsim",
  },
];

const navBtn =
  "grid h-11 w-11 md:h-9 md:w-9 place-items-center rounded-full transition-colors hover:bg-[rgba(var(--foreground-rgb),0.06)]";

/* ══════════════════════════════════════════════════════════════════ */
export default function TradingStack() {
  const [index, setIndex] = useState(0); // carousel target (prev/next drive this)
  const [front, setFront] = useState(0); // card visually in front (drives the text below)
  const tool = tools[front];
  const go = (d: number) => setIndex((i) => (i + d + tools.length) % tools.length);

  // Desktop (768px+) runs with no lens warp so the side cards don't stretch; mobile keeps 0.2
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <section
      id="tools"
      className="py-12 md:py-28"
      style={{ background: "var(--background)" }}
    >
      <div className="px-4 md:px-6 lg:px-8">
      <div className="max-w-4xl md:max-w-[1100px] mx-auto">

        {/* Section header */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={vp}
          className="mb-6 md:mb-10"
        >
          <motion.p variants={fadeUp} className="section-label">
            Partner Tools
          </motion.p>
          <motion.h2
            variants={fadeUp}
            style={{
              fontSize: "clamp(2rem, 4vw, 3rem)",
              fontWeight: 700,
              color: "var(--foreground)",
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
            }}
          >
            My Trading Stack
          </motion.h2>
        </motion.div>

        {/* Carousel stage: full screen width on mobile, inside the 1100px container on desktop.
            Fixed height so nothing shifts while it loads */}
        <div
          className="relative left-1/2 w-screen -translate-x-1/2 md:left-0 md:w-full md:translate-x-0 h-[380px] md:h-[520px] overflow-hidden"
          style={{
            maskImage: EDGE_MASK,
            WebkitMaskImage: EDGE_MASK,
            maskComposite: "intersect",
            WebkitMaskComposite: "source-in",
          }}
        >
          <div className="relative h-full w-[150%] -ml-[25%] md:w-full md:ml-0">
          <WarpCarousel
            cards={cards}
            index={index}
            onIndexChange={setIndex}
            onFrontChange={setFront}
            autoplay={false} /* starts and stays on ATAS until the visitor moves it */
            background={STAGE_BG}
            glowFalloff={[1.2, 1.2, 1.2]}
            warp={isDesktop ? 0 : 0.2}
            font={SITE_FONT}
            ariaLabel="My trading stack"
            style={{ width: "100%", height: "100%", minHeight: 0, aspectRatio: "auto" }}
          />
          </div>
        </div>

        {/* Front card details + link */}
        <div className="mt-4 md:mt-8 flex flex-col items-center text-center">
          <div className="min-h-[11rem] sm:min-h-[9rem] w-full max-w-xl">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tool.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col items-center"
              >
                <h3 style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--foreground)", letterSpacing: "-0.02em" }}>
                  {tool.name}
                </h3>
                <p style={{ fontSize: "0.9375rem", color: "var(--muted-foreground)", lineHeight: 1.6, marginTop: "0.4rem", marginBottom: "1.25rem" }}>
                  {tool.description}
                </p>
                <a
                  href={tool.link}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex w-full md:w-auto min-h-[52px] md:min-h-0 justify-center items-center gap-2 rounded-full font-semibold transition-opacity hover:opacity-90"
                  style={{
                    background: "var(--foreground)",
                    color: "var(--background)",
                    padding: "0.8rem 1.9rem",
                    fontSize: "0.9375rem",
                    letterSpacing: "-0.015em",
                  }}
                >
                  Access Tool <span aria-hidden>→</span>
                </a>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Prev / counter / next */}
          <div className="mt-4 md:mt-6 flex items-center gap-4" style={{ color: "var(--muted-foreground)" }}>
            <button
              type="button"
              aria-label="Previous tool"
              onClick={() => go(-1)}
              className={navBtn}
              style={{ border: "1px solid var(--border-bright)" }}
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <span className="label-mono tabular-nums" aria-live="polite">
              {front + 1} / {tools.length}
            </span>
            <button
              type="button"
              aria-label="Next tool"
              onClick={() => go(1)}
              className={navBtn}
              style={{ border: "1px solid var(--border-bright)" }}
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

      </div>
      </div>
    </section>
  );
}
