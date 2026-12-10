"use client";

import { motion } from "framer-motion";
import { skills } from "@/data/content";

const EASE = [0.22, 1, 0.36, 1] as const;

const MARQUEE_ITEMS = [
  "REACT",
  "NEXT.JS",
  "TYPESCRIPT",
  "NODE.JS",
  "EXPRESS.JS",
  "POSTGRESQL",
  "ZUSTAND",
  "KONVA.JS",
  "PLAYWRIGHT",
  "ESLINT AST",
  "GITHUB ACTIONS",
  "TAILWIND CSS",
];

export default function Skills() {
  return (
    <section id="skills" className="py-24 md:py-32 border-t border-stone bg-paper text-ink overflow-hidden">
      <div className="editorial-container">
        <div className="mb-10 flex items-center justify-between">
          <span className="editorial-eyebrow">[02] — CAPABILITIES</span>
          <span className="editorial-eyebrow hidden sm:inline">CORE STACK</span>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-[-0.01em] leading-[0.95] mb-12"
        >
          TECHNICAL <span className="text-accent">INDEX</span>
        </motion.h2>
      </div>

      {/* Minimal horizontal marquee strip (affectui pattern) */}
      <div
        aria-hidden="true"
        className="border-y border-stone py-4 mb-16 overflow-hidden select-none"
      >
        <div className="flex w-max animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center">
              <span className="font-mono text-xs tracking-[0.2em] uppercase text-ink px-6">
                {item}
              </span>
              <span className="w-1.5 h-1.5 bg-accent inline-block" />
            </div>
          ))}
        </div>
      </div>

      {/* Typographic 5-group grid */}
      <div className="editorial-container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-x-8 gap-y-12">
          {skills.map((group, groupIdx) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: groupIdx * 0.06, ease: EASE }}
              className="border-t-2 border-ink pt-4"
            >
              <div className="flex items-baseline justify-between mb-5">
                <h3 className="font-display text-xl uppercase tracking-tight text-ink">
                  {group.category}
                </h3>
                <span className="font-mono text-[10px] tracking-[0.14em] text-accent">
                  0{groupIdx + 1}
                </span>
              </div>

              <ul className="divide-y divide-stone">
                {group.items.map((item) => (
                  <li
                    key={item.name}
                    className="py-2.5 flex items-baseline justify-between gap-2"
                  >
                    <span className="text-sm font-medium text-ink leading-snug">
                      {item.name}
                    </span>
                    {item.note && (
                      <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-ash shrink-0">
                        {item.note}
                      </span>
                    )}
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
