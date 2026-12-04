"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Users, Video, LineChart, MessageCircle, LayoutTemplate } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLive } from "@/lib/use-live";

function BeamBorder({ speed = 4 }: { speed?: number }) {
  // spins only while on screen and the tab is visible; rests at 0deg (its start) otherwise
  const ref = useRef<HTMLDivElement>(null);
  const live = useLive(ref);
  return (
    <motion.div
      ref={ref}
      aria-hidden
      animate={{ rotate: live ? 360 : 0 }}
      transition={live ? { duration: speed, repeat: Infinity, ease: "linear" } : { duration: 0 }}
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "inherit",
        background:
          "conic-gradient(from 0deg, transparent 58%, rgba(var(--foreground-rgb),0.9) 74%, rgba(255,255,255,0.85) 80%, rgba(var(--foreground-rgb),0.9) 84%, transparent 90%)",
        WebkitMaskImage: "linear-gradient(#fff,#fff), linear-gradient(#fff,#fff)",
        WebkitMaskSize: "calc(100% - 2px) calc(100% - 2px)",
        WebkitMaskPosition: "center",
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskComposite: "xor",
        maskImage: "linear-gradient(#fff,#fff), linear-gradient(#fff,#fff)",
        maskSize: "calc(100% - 2px) calc(100% - 2px)",
        maskPosition: "center",
        maskRepeat: "no-repeat",
        maskComposite: "exclude",
        pointerEvents: "none",
        zIndex: 40,
      }}
    />
  );
}

const EASE = [0.16, 1, 0.3, 1] as const;
const vp   = { once: true, margin: "-80px" } as const;

const APPLICATION_URL = "https://forms.gle/RC7TY65MEQDLE6Tp9";

/* ── Scarcity badge with subtle pulse ── */
function ScarcityBadge() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useLive(ref);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={vp}
      transition={{ duration: 0.45, ease: EASE }}
      className="flex justify-center mb-6 md:mb-10"
    >
      <motion.span
        animate={{ scale: live ? [1, 1.025, 1] : 1 }}
        transition={live ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
        className="m-pill inline-flex items-center gap-2 relative overflow-hidden"
        style={{
          borderRadius: "9999px",
          padding: "10px 18px",
          background: "rgba(245,200,66,0.07)",
          border: "1px solid rgba(245,200,66,0.28)",
        }}
      >
        <style>{`
          @keyframes scarcity-sweep {
            0%   { transform: translateX(-200%) skewX(-20deg); opacity: 0; }
            6%   { opacity: 1; }
            94%  { opacity: 1; }
            100% { transform: translateX(300%) skewX(-20deg); opacity: 0; }
          }
          .scarcity-sweep { animation: scarcity-sweep 4s ease-in-out infinite 1s; }
        `}</style>
        <span
          aria-hidden
          className="scarcity-sweep absolute inset-y-0 w-1/3 pointer-events-none"
          style={{
            animationPlayState: live ? "running" : "paused",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(245,200,66,0.22) 50%, transparent 100%)",
          }}
        />
        <Users
          width={16} height={16}
          className="relative z-10 flex-shrink-0 h-[14px] w-[14px] md:h-4 md:w-4"
          style={{ color: "#f5c842" }}
          strokeWidth={2.5}
        />
        <span
          className="relative z-10 whitespace-nowrap text-[10px] md:text-[14px] tracking-[0.04em] md:tracking-[0.14em] font-semibold uppercase"
          style={{
            fontFamily: '"SF Mono", "JetBrains Mono", "Fira Code", ui-monospace, monospace',
            color: "#f5c842",
          }}
        >
          LIMITED TO 5 STUDENTS PER MONTH
        </span>
      </motion.span>
    </motion.div>
  );
}

/* ── Shimmer CTA button ── */
function ShimmerButton({ href, children }: { href: string; children: React.ReactNode }) {
  // the sweep loop pauses (keeping its position) while the button is off screen
  const ref = useRef<HTMLAnchorElement>(null);
  const live = useLive(ref);
  return (
    <>
      <style>{`
        @keyframes btn-shimmer {
          0%, 58%  { transform: translateX(-220%) skewX(-18deg); opacity: 0; }
          63%      { opacity: 1; }
          95%      { opacity: 1; }
          100%     { transform: translateX(220%) skewX(-18deg); opacity: 0; }
        }
        .btn-shimmer-sweep { animation: btn-shimmer 5s ease-in-out infinite; }
      `}</style>
      <motion.a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{
          boxShadow:
            "0 0 24px rgba(var(--foreground-rgb),0.25), 0 0 50px rgba(var(--foreground-rgb),0.10)",
          scale: 1.018,
        }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative w-full overflow-hidden font-semibold m-btn"
        style={{
          background: "var(--foreground)",
          color: "var(--background)",
          borderRadius: "9999px",
          padding: "1.1rem",
          fontSize: "1rem",
          letterSpacing: "-0.01em",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.55rem",
          textDecoration: "none",
          cursor: "pointer",
        }}
      >
        <span
          aria-hidden
          className="btn-shimmer-sweep absolute inset-y-0 w-1/3 pointer-events-none"
          style={{
            animationPlayState: live ? "running" : "paused",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(var(--background-rgb),0.32) 50%, transparent 100%)",
          }}
        />
        <span className="relative z-10 flex items-center gap-2">
          {children}
        </span>
      </motion.a>
    </>
  );
}

/* ── Check icon ── */
const INSTAGRAM_DM_URL = "https://ig.me/m/amrittrades";
const DISCORD_URL      = "https://discord.gg/bZ2hVCrCMw";

const points = [
  { icon: Video,          title: "10 live 1-on-1 sessions", sub: "Footprint, DOM & heatmap, on your charts" },
  { icon: LineChart,      title: "Daily trade reviews",     sub: "I go through your trades every day" },
  { icon: MessageCircle,  title: "Direct chat with me",     sub: "Ask anything between sessions" },
  { icon: LayoutTemplate, title: "My full ATAS setup",      sub: "Templates, workspace & trade archive" },
];

/* Card stagger variants */
const cardVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
};
const rowVariant = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

const muted = "var(--muted-foreground)";

/* ══════════════════════════════════════════════════ */
/* Top of an element in page coordinates, ignoring transforms (the reveal animations
   shift things by a few px until they have played) */
function pageTop(el: HTMLElement): number {
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  return y;
}

const NAV_CLEARANCE = 76; // same as section[id] scroll-margin-top in globals.css
const MOBILE_LABEL_TOP = 84; // phones: label lands ~16px below the floating navbar (which ends ~68px)

export default function PricingSection() {
  const [beam, setBeam] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  /* Links to #mentorship (hero button, navbar, footer). Phones: the label and heading
     always land fully below the floating navbar. Desktop: top of the section, or far
     enough to show the whole price card on short windows. */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href="#mentorship"]');
      const section = sectionRef.current;
      const card = cardRef.current;
      if (!link || !section || !card) return;
      let target: number;
      const label = section.querySelector<HTMLElement>(".section-label");
      if (window.innerWidth < 768 && label) {
        // phones: the "Apply for mentorship" label lands ~84px from the top, so the
        // label and heading are always fully clear of the floating navbar
        target = pageTop(label) - MOBILE_LABEL_TOP;
      } else {
        const sectionTarget = pageTop(section) - NAV_CLEARANCE;
        const cardTop = pageTop(card);
        const cardBottom = cardTop + card.offsetHeight;
        const vh = window.innerHeight;
        target = sectionTarget;
        if (cardBottom + 16 > sectionTarget + vh) {
          target = Math.min(cardBottom + 16 - vh, cardTop - NAV_CLEARANCE);
        }
      }
      e.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.max(0, target), behavior: reduce ? "auto" : "smooth" });
      if (location.hash !== "#mentorship") history.pushState(null, "", "#mentorship");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="mentorship"
      className="py-12 md:py-24 relative overflow-hidden"
      style={{ background: "var(--background)" }}
    >
      {/* Radial center lift */}
      <div
        className="fade-y absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 85% 70% at 50% 50%, var(--surface-2) 0%, transparent 65%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">

        {/* 1. Label */}
        <motion.p
          className="section-label m-lbl12 text-center"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={vp}
          transition={{ duration: 0.55, ease: EASE }}
        >
          Apply for Mentorship
        </motion.p>

        {/* 2. Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={vp}
          transition={{ duration: 0.6, delay: 0.06, ease: EASE }}
          className="m-h30 text-center mb-5 md:mb-6"
          style={{
            fontSize: "clamp(2rem, 3.2vw, 2.75rem)",
            fontWeight: 700,
            color: "var(--foreground)",
            letterSpacing: "-0.04em",
            lineHeight: 1.1,
          }}
        >
          1-on-1 Orderflow Mentorship
        </motion.h2>

        {/* 3. Gold scarcity pill */}
        <ScarcityBadge />

        {/* 4. Price card */}
        <div className="flex justify-center">
          <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={vp}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
            whileHover={{
              scale: 1.01,
              transition: { type: "spring", stiffness: 280, damping: 30 },
            }}
            onHoverStart={() => setBeam(true)}
            onHoverEnd={() => setBeam(false)}
            className="relative overflow-hidden m-mcard"
            style={{
              width: "100%",
              maxWidth: "35rem",
              borderRadius: "1.5rem",
              border: "1px solid var(--border-bright)",
              background: "rgba(var(--background-rgb),0.6)",
              backdropFilter: "blur(28px)",
              WebkitBackdropFilter: "blur(28px)",
              padding: "2.25rem",
              boxShadow:
                "0 0 40px rgba(var(--foreground-rgb),0.06), 0 0 80px rgba(var(--foreground-rgb),0.03), inset 0 1px 0 rgba(var(--foreground-rgb),0.08)",
            }}
          >
            <AnimatePresence>
              {beam && (
                <motion.div key="beam" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  <BeamBorder />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Top accent line */}
            <div
              className="absolute top-0 left-0 right-0 h-px pointer-events-none"
              style={{
                borderRadius: "1.5rem 1.5rem 0 0",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(var(--foreground-rgb),0.4) 50%, transparent 100%)",
              }}
            />

            <motion.div
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={vp}
              className="flex flex-col"
            >
              {/* Price */}
              <motion.div variants={rowVariant}>
                <p className="flex items-baseline gap-2 flex-wrap">
                  <span
                    className="m-price"
                    style={{ fontSize: "3rem", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.04em", lineHeight: 1 }}
                  >
                    $999
                  </span>
                  <span className="m-t17" style={{ fontSize: "1.0625rem", color: muted }}>· 10 sessions</span>
                </p>
                <p className="m-split" style={{ fontSize: "0.875rem", color: muted, marginTop: "0.5rem" }}>
                  or $500 now, $500 after session 4
                </p>
              </motion.div>

              {/* Divider */}
              <motion.div
                variants={rowVariant}
                className="my-[14px] md:my-6"
                style={{ height: "1px", background: "var(--border)" }}
              />

              {/* What you get: list on phones, 2 x 2 on desktop */}
              <motion.ul variants={rowVariant} className="grid grid-cols-1 md:grid-cols-2 gap-[10px] md:gap-x-5 md:gap-y-4">
                {points.map(({ icon: Icon, title, sub }) => (
                  <li key={title} className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="grid h-[32px] w-[32px] md:h-8 md:w-8 flex-shrink-0 place-items-center rounded-lg"
                      style={{
                        background: "rgba(var(--foreground-rgb),0.05)",
                        border: "1px solid var(--border-bright)",
                      }}
                    >
                      <Icon className="h-[17px] w-[17px] md:h-4 md:w-4" strokeWidth={1.75} style={{ color: "rgba(var(--foreground-rgb),0.8)" }} />
                    </span>
                    <span className="flex flex-col">
                      <span className="m-t16" style={{ fontSize: "0.9375rem", fontWeight: 600, lineHeight: 1.3, color: "var(--foreground)" }}>
                        {title}
                      </span>
                      <span className="m-t12" style={{ fontSize: "0.8125rem", lineHeight: 1.4, color: "#9a9a9a", marginTop: "2px" }}>
                        {sub}
                      </span>
                    </span>
                  </li>
                ))}
              </motion.ul>

              <motion.p
                variants={rowVariant}
                className="m-t12 m-mt14 whitespace-nowrap"
                style={{ fontSize: "0.8125rem", color: muted, marginTop: "1.25rem", letterSpacing: "-0.01em" }}
              >
                <span className="md:hidden">Flexible booking, any time zone</span>
                <span className="hidden md:inline">Flexible booking · sessions scheduled around your time zone</span>
              </motion.p>

              {/* Apply */}
              <motion.div variants={rowVariant} className="mt-[14px] md:mt-6">
                <ShimmerButton href={APPLICATION_URL}>
                  Apply (takes 2 minutes)
                  <ExternalLink className="w-4 h-4" strokeWidth={2} />
                </ShimmerButton>
                <p className="m-t13" style={{ fontSize: "0.8125rem", color: muted, textAlign: "center", marginTop: "0.75rem" }}>
                  I reply within 24 hours
                </p>
                <p
                  className="m-t14 flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
                  style={{ fontSize: "0.8125rem", color: muted, marginTop: "0.75rem" }}
                >
                  <a
                    href={INSTAGRAM_DM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 transition-opacity hover:opacity-80"
                    style={{ color: "var(--foreground)" }}
                  >
                    DM me on Instagram
                  </a>
                  <span aria-hidden>·</span>
                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 transition-opacity hover:opacity-80"
                    style={{ color: "var(--foreground)" }}
                  >
                    Join free Discord
                  </a>
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
