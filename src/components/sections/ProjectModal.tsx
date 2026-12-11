"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowUpRight, Github } from "lucide-react";
import type { Project } from "@/data/content";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/70 p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl bg-paper text-ink border border-ink p-6 sm:p-10 max-h-[90vh] overflow-y-auto"
          >
            {/* Header bar */}
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-stone">
              <div>
                <div className="flex items-center gap-3 font-sans text-[13px] text-ash mb-2">
                  <span>{project.year}</span>
                  <span>/</span>
                  <span className="text-accent font-medium">{project.status}</span>
                </div>
                <h2
                  id="modal-project-title"
                  className="font-display font-normal text-4xl sm:text-5xl uppercase tracking-tight leading-[0.9] text-ink"
                >
                  {project.title}
                </h2>
                <p className="font-sans text-sm text-ash mt-2">
                  {project.tagline}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="p-2 border border-stone text-ink transition-colors hover:bg-ink hover:text-paper hover:border-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="py-6 space-y-8">
              <div>
                <h3 className="font-sans text-[13px] font-semibold text-ash mb-2">
                  Overview
                </h3>
                <p className="text-base leading-relaxed text-ink/90">
                  {project.description}
                </p>
              </div>

              <div>
                <h3 className="font-sans text-[13px] font-semibold text-ash mb-3">
                  Key engineering &amp; outcomes
                </h3>
                <ul className="space-y-3">
                  {project.features.map((feat, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-base leading-relaxed text-ink/90"
                    >
                      <span className="font-mono text-xs text-accent mt-1.5 shrink-0">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-sans text-[13px] font-semibold text-ash mb-3">
                  Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="font-sans text-xs px-2.5 py-1 border border-stone text-ink"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer links */}
            <div className="pt-6 border-t border-stone flex flex-wrap items-center gap-4">
              {project.links.demo && (
                <a
                  href={project.links.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-ink text-paper font-mono text-xs tracking-widest uppercase px-5 py-3 transition-colors hover:bg-accent"
                >
                  <span>LIVE DEPLOYMENT</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              {project.links.github && (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-ink text-ink font-mono text-xs tracking-widest uppercase px-5 py-3 transition-colors hover:bg-ink hover:text-paper"
                >
                  <Github className="w-4 h-4" aria-hidden="true" />
                  <span>SOURCE CODE</span>
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
