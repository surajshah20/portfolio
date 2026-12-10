"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useInView } from "framer-motion";
import { profile } from "@/data/content";

const HalftonePortrait = dynamic(
  () => import("@/components/halftone/HalftonePortrait"),
  {
    ssr: false,
    loading: () => <div className="w-full h-full bg-paper" aria-hidden="true" />,
  }
);

const EASE = [0.22, 1, 0.36, 1] as const;

const STATS = [
  { value: 30, suffix: "+", label: "PRINT ORDERS FULFILLED" },
  { value: 6, suffix: "", label: "PRODUCTION PROJECTS" },
  { value: 102, suffix: "+", label: "AUTOMATED & QA TESTS" },
];

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplay(value);
      return;
    }

    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export default function About() {
  return (
    <section id="about" className="py-24 md:py-32 border-t border-stone bg-paper text-ink">
      <div className="editorial-container">
        <div className="mb-12 flex items-center justify-between">
          <span className="editorial-eyebrow">[01] — ABOUT</span>
          <span className="editorial-eyebrow hidden sm:inline">KATHMANDU / NEPAL</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Editorial headline, concrete bio, and stat row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="lg:col-span-7 space-y-8"
          >
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-[-0.01em] leading-[0.95] text-ink">
              SYSTEMS FIRST.
              <br />
              PRODUCTS <span className="text-accent">SHIPPED.</span>
            </h2>

            <div className="space-y-5 text-base sm:text-lg leading-relaxed text-ink/90 max-w-2xl">
              <p>
                I&apos;m {profile.name}, a full-stack software engineer in Kathmandu
                building production web applications with React, Node.js, and
                PostgreSQL. I care about deterministic state, fast APIs, and
                interfaces that hold up under real user load.
              </p>
              <p className="text-ash">
                Recently, I built{" "}
                <span className="text-ink font-medium">BlushBook</span>—a live
                web-to-print photobook SaaS with a Konva.js canvas editor and a
                300 DPI jsPDF print pipeline that has fulfilled 30+ physical
                orders—and{" "}
                <span className="text-ink font-medium">DevGuard AI</span>, an
                autonomous code-security reviewer combining ESLint AST analysis
                with Google Gemini to generate unified git patches.
              </p>
            </div>

            {/* Side Stat Row */}
            <div className="pt-8 border-t border-stone grid grid-cols-3 gap-6">
              {STATS.map((stat) => (
                <div key={stat.label} className="space-y-1.5">
                  <div className="font-display text-3xl sm:text-4xl lg:text-5xl text-ink leading-none">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-ash">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Duotone / Halftone figure treatment */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="lg:col-span-5"
          >
            <figure className="border border-stone bg-paper p-4">
              <div className="relative h-[320px] sm:h-[360px] w-full overflow-hidden bg-paper">
                <HalftonePortrait
                  src="/images/suraj.png"
                  fallbackSrcs={["/images/suraj.jpg", "/profile-placeholder.png"]}
                  dotSpacing={7}
                  maxDotRadius={3.1}
                  pointerRadius={90}
                  inkColor="#0B0B0B"
                  alt="Halftone detail of Suraj Kumar Sah"
                />
              </div>
              <figcaption className="mt-4 pt-3 border-t border-stone flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-ash">
                <span>FIG. 01 — ENGINEER</span>
                <span className="text-accent">BSc (HONS) CSE</span>
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
