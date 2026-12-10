"use client";

import { useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { projects, type Project } from "@/data/content";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null);
  const [hovered, setHovered] = useState<{ project: Project; index: number } | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 260, damping: 28 });
  const springY = useSpring(mouseY, { stiffness: 260, damping: 28 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    mouseX.set(e.clientX + 24);
    mouseY.set(e.clientY - 90);
  };

  return (
    <section
      id="projects"
      onMouseMove={handleMouseMove}
      className="py-24 md:py-32 border-t border-stone bg-paper text-ink relative"
    >
      <div className="editorial-container">
        <div className="mb-10 flex items-center justify-between">
          <span className="editorial-eyebrow">[03] — SELECTED WORK</span>
          <span className="editorial-eyebrow hidden sm:inline">
            {String(projects.length).padStart(2, "0")} CASE STUDIES
          </span>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-[-0.01em] leading-[0.95] mb-12"
        >
          BUILT &amp; <span className="text-accent">SHIPPED</span>
        </motion.h2>

        {/* Editorial table header */}
        <div className="hidden lg:grid grid-cols-12 gap-6 pb-3 border-b border-ink font-mono text-[10px] tracking-[0.16em] uppercase text-ash">
          <div className="col-span-5">NO. / PROJECT</div>
          <div className="col-span-4">OUTCOME</div>
          <div className="col-span-3 text-right">STACK / YEAR</div>
        </div>

        {/* Alternating/editorial project rows */}
        <div className="border-t border-ink lg:border-t-0">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index}
              onSelect={() => setSelected(project)}
              onHoverStart={() => setHovered({ project, index })}
              onHoverEnd={() => setHovered(null)}
            />
          ))}
        </div>
      </div>

      {/* Cursor-following editorial preview card (desktop only) */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            key={hovered.project.slug}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2, ease: EASE }}
            style={{
              left: springX,
              top: springY,
            }}
            className="pointer-events-none fixed z-40 hidden lg:flex flex-col justify-between w-72 h-44 bg-ink text-paper p-5 border border-ink"
          >
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
              <span>CASE {String(hovered.index + 1).padStart(2, "0")}</span>
              <span className="text-accent">{hovered.project.status}</span>
            </div>

            <div>
              <p className="font-display text-2xl uppercase tracking-tight leading-none">
                {hovered.project.title}
              </p>
              <p className="font-mono text-[10px] text-paper/70 mt-1.5 line-clamp-2">
                {hovered.project.tagline}
              </p>
            </div>

            <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-paper/60">
              CLICK TO INSPECT →
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Case Study Modal */}
      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
