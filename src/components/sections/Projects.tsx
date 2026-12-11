"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { projects, type Project } from "@/data/content";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null);
  const [hovered, setHovered] = useState<Project | null>(null);
  const [showAll, setShowAll] = useState(false);

  const visibleProjects = showAll ? projects : projects.slice(0, 4);

  return (
    <section
      id="projects"
      className="py-24 md:py-32 border-t border-stone bg-paper text-ink relative"
    >
      <div className="editorial-container">
        <div className="flex items-end justify-between gap-8 mb-12 min-h-[112px]">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[0.9]"
          >
            BUILT &amp; <span className="text-accent">SHIPPED</span>
          </motion.h2>

          {/* Header right-side monochrome preview (never covers any row's Outcome or tags) */}
          <AnimatePresence mode="wait">
            {hovered && (
              <motion.div
                key={hovered.slug}
                aria-hidden="true"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18, ease: EASE }}
                className="pointer-events-none hidden lg:flex items-center justify-center w-64 h-28 bg-ink text-paper p-5 border border-ink shrink-0"
              >
                <p className="font-display font-normal text-2xl uppercase tracking-tight leading-[0.95] text-center">
                  {hovered.title}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Editorial table header: 12px mono uppercase in ink at 75% */}
        <div className="hidden lg:grid grid-cols-12 gap-6 pb-3 border-b border-ink font-mono text-xs uppercase tracking-widest text-ink/75">
          <div className="col-span-5">PROJECT</div>
          <div className="col-span-4">OUTCOME</div>
          <div className="col-span-3 text-right">STACK / YEAR</div>
        </div>

        {/* Project rows */}
        <div className="border-t border-ink lg:border-t-0">
          {visibleProjects.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index}
              onSelect={() => setSelected(project)}
              onHoverStart={() => setHovered(project)}
              onHoverEnd={() => setHovered(null)}
            />
          ))}
        </div>

        {/* Collapse / Expand toggle */}
        {projects.length > 4 && (
          <div className="pt-10">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center justify-center border border-ink bg-transparent text-ink font-mono text-xs tracking-widest uppercase px-6 py-3 transition-colors duration-200 hover:bg-ink hover:text-paper"
            >
              {showAll
                ? "SHOW TOP 4 PROJECTS"
                : `SHOW ALL ${projects.length} PROJECTS`}
            </button>
          </div>
        )}
      </div>

      {/* Case Study Modal */}
      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
