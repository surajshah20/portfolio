"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { profile } from "@/data/content";

const EASE = [0.22, 1, 0.36, 1] as const;

const STATS = [
  { value: 55, suffix: "+", label: "Print orders fulfilled" },
  { value: 9, suffix: "", label: "Production projects" },
  { value: 102, suffix: "+", label: "Automated & QA tests" },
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="max-w-[720px] space-y-8"
        >
          <h2 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[0.9] text-ink">
            SYSTEMS FIRST.
            <br />
            PRODUCTS <span className="text-accent">SHIPPED.</span>
          </h2>

          <div className="space-y-5 text-base leading-relaxed text-ink/90">
            <p>
              I&apos;m {profile.name}, a full-stack software engineer in{" "}
              {profile.location} building production web applications with React,
              Node.js, and PostgreSQL. I care about deterministic state, fast
              APIs, and interfaces that hold up under real user load.
            </p>
            <p className="text-ash">
              Recently, I built{" "}
              <span className="text-ink font-medium">BlushBook</span>, a live
              web-to-print photobook SaaS with a Konva.js canvas editor and a
              300 DPI jsPDF print pipeline that has fulfilled 55+ physical
              orders,{" "}
              <span className="text-ink font-medium">Aasan</span> (15,000+
              instanced 3D seats at 60 FPS in Three.js),{" "}
              <span className="text-ink font-medium">Agency OS</span>,{" "}
              <span className="text-ink font-medium">DevGuard AI</span>, and{" "}
              <span className="text-ink font-medium">TenderMero</span>.
            </p>
          </div>

          {/* 3 stats in a row */}
          <div className="pt-8 border-t border-stone grid grid-cols-1 sm:grid-cols-3 gap-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="space-y-1.5">
                <div className="font-display font-normal text-4xl sm:text-5xl text-ink leading-none">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="font-sans text-[13px] text-ash">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
