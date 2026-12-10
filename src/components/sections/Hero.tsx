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
      className="relative min-h-[100svh] min-[900px]:h-[100svh] w-full overflow-hidden bg-paper text-ink pt-16 flex flex-col"
    >
      {/* Desktop (>=900px): 12-col non-overlapping stage above the hairline + headline row below */}
      <div className="editorial-container flex-1 flex flex-col justify-between pb-6 md:pb-8">
        {/* Upper stage */}
        <div className="relative flex-1 grid grid-cols-1 min-[900px]:grid-cols-12 items-end gap-6 pt-4 min-[900px]:pt-8">
          {/* Below 600px: portrait full width above headline (order-1) */}
          {/* 600px..899px: headline (order-1), caption (order-2), portrait (order-3) */}
          {/* >=900px: Left caption (col-span-5) + Center-right portrait (absolute bottom-0 left-[57%]) */}

          {/* Caption + HIRE ME / SELECTED WORK link */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease: EASE }}
            className="order-3 min-[600px]:order-2 min-[900px]:order-1 min-[900px]:col-span-4 relative z-20 pb-4 min-[900px]:pb-10 space-y-4"
          >
            <p className="font-body text-[15px] leading-relaxed text-ink/75 max-w-[320px]">
              {profile.heroCaption}
            </p>

            <div className="flex items-center gap-5">
              <a
                href="#contact"
                className="inline-flex items-center justify-center bg-ink text-paper font-mono text-[11px] tracking-[0.14em] uppercase px-4 py-2.5 transition-colors duration-200 hover:bg-accent"
              >
                HIRE ME
              </a>
              <a
                href="#projects"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-ink border-b border-ink pb-0.5 transition-colors duration-200 hover:text-accent hover:border-accent"
              >
                <span>SELECTED WORK</span>
              </a>
            </div>
          </motion.div>

          {/* Mobile / Tablet Headline (<900px) — hidden on >=900px where it sits under the hairline */}
          <div className="order-2 min-[600px]:order-1 min-[900px]:hidden pt-2">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
              className="font-display uppercase tracking-[-0.02em] leading-[0.86] text-ink text-[clamp(3.5rem,15vw,6.5rem)] select-none"
            >
              I&apos;M SURAJ<span className="text-accent">.</span>
            </motion.h1>
          </div>

          {/* Halftone Portrait — Desktop: position:absolute bottom:0 centered at ~57% from left, sits on hairline */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="order-1 min-[600px]:order-3 min-[900px]:order-2 w-full h-[42svh] min-[600px]:h-[44svh] min-[900px]:absolute min-[900px]:bottom-0 min-[900px]:left-[57%] min-[900px]:-translate-x-1/2 min-[900px]:w-[480px] lg:w-[540px] min-[900px]:h-[calc(100%-0.5rem)] z-10 pointer-events-auto"
          >
            <HalftonePortrait
              src="/images/suraj.png"
              fallbackSrcs={["/images/suraj.jpg", "/profile-placeholder.png"]}
              dotSpacing={7}
              minDotRadius={0.55}
              maxDotRadius={2.9}
              gamma={0.85}
              contrast={1.18}
              shadowLift={0.18}
              pointerRadius={115}
              inkColor="#0B0B0B"
              alt={`Halftone portrait of ${profile.name}`}
            />
          </motion.div>
        </div>

        {/* Hairline + Desktop Bottom Row (z-30 sits cleanly above portrait bottom) */}
        <div className="relative z-30 bg-paper border-t border-stone pt-4">
          <div className="grid grid-cols-1 min-[900px]:grid-cols-12 items-end gap-4">
            {/* Desktop Bottom-left: Massive condensed display headline */}
            <div className="hidden min-[900px]:block min-[900px]:col-span-9">
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
                className="font-display uppercase tracking-[-0.02em] leading-[0.84] text-ink text-[clamp(4rem,min(11.5vw,14.5vh),10.25rem)] select-none"
              >
                I&apos;M SURAJ<span className="text-accent">.</span>
              </motion.h1>
            </div>

            {/* Right edge: small mono action link only, no paragraph text */}
            <div className="min-[900px]:col-span-3 flex justify-end">
              <a
                href="#projects"
                className="group inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-ink hover:text-accent transition-colors"
              >
                <span>SELECTED WORK</span>
                <ArrowDownRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
