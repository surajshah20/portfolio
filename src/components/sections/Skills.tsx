"use client";

import { motion } from "framer-motion";
import { skills } from "@/data/content";

const EASE = [0.22, 1, 0.36, 1] as const;

const MARQUEE_ITEMS = [
  "REACT",
  "TYPESCRIPT",
  "NODE.JS",
  "POSTGRESQL",
  "THREE.JS",
  "ZUSTAND",
  "PLAYWRIGHT",
  "NEXT.JS",
];

export default function Skills() {
  return (
    <section
      id="skills"
      className="py-24 md:py-32 border-t border-stone bg-paper text-ink overflow-hidden"
    >
      <div className="editorial-container">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[0.9] mb-12"
        >
          TECHNICAL <span className="text-accent">INDEX</span>
        </motion.h2>
      </div>

      {/* Thin single decorative marquee strip (8 items) */}
      <div
        aria-hidden="true"
        className="border-y border-stone py-3 mb-16 overflow-hidden select-none"
      >
        <div className="flex w-max animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center">
              <span className="font-mono text-xs tracking-widest uppercase text-ink px-6">
                {item}
              </span>
              <span className="w-1.5 h-1.5 bg-accent inline-block" />
            </div>
          ))}
        </div>
      </div>

      {/* 3-column typographic grid on desktop, 14px text, no gray sub-labels */}
      <div className="editorial-container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          {skills.map((group, groupIdx) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: groupIdx * 0.05, ease: EASE }}
              className="border-t-2 border-ink pt-4"
            >
              <h3 className="font-display font-normal text-2xl uppercase tracking-tight leading-[0.95] text-ink mb-5">
                {group.category}
              </h3>

              <ul className="divide-y divide-stone">
                {group.items.map((item) => (
                  <li key={item.name} className="py-2.5">
                    <span className="font-sans text-sm font-medium text-ink leading-snug">
                      {item.name}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}
