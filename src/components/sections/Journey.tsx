"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { timeline } from "@/data/content";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Journey() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 75%", "end 75%"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section id="journey" className="py-24 md:py-32 border-t border-stone bg-paper text-ink">
      <div className="editorial-container">
        <div className="mb-10 flex items-center justify-between">
          <span className="editorial-eyebrow">[04] — TIMELINE</span>
          <span className="editorial-eyebrow hidden sm:inline">2023 — 2026</span>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-[-0.01em] leading-[0.95] mb-16"
        >
          EXPERIENCE &amp; <span className="text-accent">EDUCATION</span>
        </motion.h2>

        <div ref={trackRef} className="relative pl-8 sm:pl-12 max-w-4xl">
          {/* Static hairline track */}
          <div
            aria-hidden="true"
            className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-px bg-stone"
          />

          {/* Scroll-linked Signal Vermilion progress line */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY, transformOrigin: "top" }}
            className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-[2px] -ml-[0.5px] bg-accent motion-reduce:hidden"
          />

          <ol className="space-y-14">
            {timeline.map((item, idx) => (
              <motion.li
                key={`${item.date}-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: idx * 0.05, ease: EASE }}
                className="relative"
              >
                {/* Node marker */}
                <span
                  aria-hidden="true"
                  className="absolute -left-8 sm:-left-12 top-1.5 flex h-4 w-4 sm:h-6 sm:w-6 items-center justify-center bg-paper border border-ink"
                >
                  <span className="h-1.5 w-1.5 bg-accent" />
                </span>

                <div className="space-y-2">
                  <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-accent block">
                    {item.date}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="font-mono text-xs tracking-[0.08em] uppercase text-ash">
                    {item.org}
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed text-ink/85 pt-2 max-w-2xl">
                    {item.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
