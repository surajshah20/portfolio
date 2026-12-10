"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { profile } from "@/data/content";

const HalftonePortrait = dynamic(
  () => import("@/components/halftone/HalftonePortrait"),
  {
    ssr: false,
    loading: () => <div className="w-full h-full bg-paper" aria-hidden="true" />,
  }
);

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-[100svh] lg:h-[100svh] w-full overflow-hidden bg-paper text-ink pt-16 flex flex-col justify-between"
    >
      {/* Top editorial metadata bar */}
      <div className="editorial-container relative z-20 pt-4 md:pt-6 flex items-center justify-between">
        <span className="editorial-eyebrow">[00] — INDEX / 2026</span>
        <span className="editorial-eyebrow hidden sm:inline-flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 bg-accent" aria-hidden="true" />
          AVAILABLE FOR SELECT WORK
        </span>
      </div>

      {/* Center/Bottom stage: Portrait sits on the hairline, headline overlaps bottom-left */}
      <div className="relative flex-1 w-full editorial-container flex flex-col justify-end pb-6 md:pb-8">
        {/* Halftone Portrait Canvas — anchored to the bottom hairline */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative z-10 w-full max-w-[540px] lg:max-w-[600px] h-[44svh] sm:h-[52svh] lg:h-[64svh] mx-auto lg:mr-16 lg:ml-auto"
        >
          <HalftonePortrait
            src="/images/suraj.png"
            fallbackSrcs={["/images/suraj.jpg", "/profile-placeholder.png"]}
            dotSpacing={8}
            minDotRadius={0.55}
            maxDotRadius={3.6}
            gamma={0.85}
            contrast={1.18}
            shadowLift={0.12}
            pointerRadius={120}
            inkColor="#0B0B0B"
            alt={`Halftone portrait of ${profile.name}`}
          />
        </motion.div>

        {/* Bottom anchored editorial row: overlaps/touches bottom-left of portrait */}
        <div className="relative z-20 -mt-6 sm:-mt-10 lg:-mt-16 pt-4 border-t border-stone">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-end">
            {/* Bottom-left: Massive condensed display headline sized against vw and vh */}
            <div className="lg:col-span-8">
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
                className="font-display uppercase tracking-[-0.02em] leading-[0.86] text-ink text-[clamp(3.25rem,min(13vw,15vh),10.5rem)] select-none"
              >
                I&apos;M SURAJ<span className="text-accent">.</span>
              </motion.h1>
            </div>

            {/* Bottom-right: Small mono caption + work anchor */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
              className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col justify-between lg:items-end gap-3 lg:text-right"
            >
              <div className="font-mono text-[11px] leading-relaxed tracking-[0.12em] uppercase text-ash space-y-0.5">
                <p className="text-ink font-medium">{profile.tagline}</p>
                <p>{profile.location}</p>
                <p className="text-accent">AVAILABLE FOR SELECT WORK</p>
              </div>

              <a
                href="#projects"
                className="group inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-ink border-b border-ink pb-0.5 transition-colors duration-200 hover:text-accent hover:border-accent w-fit"
              >
                <span>SELECTED WORK</span>
                <ArrowDownRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
