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
      <div className="editorial-container flex-1 flex flex-col justify-between pb-6 md:pb-8">
        {/* Upper stage above the hairline */}
        <div className="relative flex-1 grid grid-cols-1 min-[900px]:grid-cols-12 items-end gap-6 min-[900px]:gap-12 pt-4 min-[900px]:pt-6">
          {/* Left column: caption + single SELECTED WORK link */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease: EASE }}
            className="order-3 min-[600px]:order-2 min-[900px]:order-1 min-[900px]:col-span-5 relative z-20 pb-2 min-[900px]:pb-10 space-y-5"
          >
            <p className="font-sans text-[15px] leading-relaxed text-ink/75 max-w-[320px]">
              {profile.heroCaption}
            </p>

            <div>
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-ink border-b border-ink pb-0.5 transition-colors duration-200 hover:text-accent hover:border-accent"
              >
                <span>SELECTED WORK</span>
                <ArrowDownRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </motion.div>

          {/* Mobile / Tablet Headline (<900px) */}
          <div className="order-2 min-[600px]:order-1 min-[900px]:hidden pt-2">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
              className="font-display font-normal uppercase tracking-[-0.02em] leading-[0.9] text-ink text-[clamp(3.5rem,15vw,6.5rem)] select-none"
            >
              I&apos;M SURAJ<span className="text-accent">.</span>
            </motion.h1>
          </div>

          {/* Halftone Portrait: anchored bottom-0 right-0 inside editorial-container margins */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="order-1 min-[600px]:order-3 min-[900px]:order-2 w-full h-[42svh] min-[600px]:h-[44svh] min-[900px]:absolute min-[900px]:bottom-0 min-[900px]:right-0 min-[900px]:w-[min(46vw,520px)] min-[900px]:h-[calc(100%-0.5rem)] z-10 pointer-events-auto"
          >
            <HalftonePortrait
              src="/images/suraj.png"
              fallbackSrcs={["/images/suraj.jpg", "/profile-placeholder.png"]}
              dotSpacing={7}
              minDotRadius={0.65}
              maxDotRadius={2.9}
              gamma={0.8}
              contrast={1.32}
              shadowLift={0.16}
              pointerRadius={115}
              inkColor="#0B0B0B"
              alt={`Halftone portrait of ${profile.name}`}
            />
          </motion.div>
        </div>

        {/* Hairline + Desktop Bottom Row (z-30 sits cleanly above portrait bottom) */}
        <div className="relative z-30 bg-paper border-t border-stone pt-4">
          <div className="hidden min-[900px]:block">
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="font-display font-normal uppercase tracking-[-0.02em] leading-[0.9] text-ink text-[clamp(4rem,min(11.5vw,14.5vh),10.25rem)] select-none"
            >
              I&apos;M SURAJ<span className="text-accent">.</span>
            </motion.h1>
          </div>
        </div>
      </div>
    </section>
  );
}
