"use client";

import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/content";

interface ProjectCardProps {
  project: Project;
  index: number;
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

export default function ProjectCard({
  project,
  index,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: ProjectCardProps) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <article
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      className="group border-b border-stone transition-colors duration-200 hover:border-ink"
    >
      <button
        type="button"
        onClick={onSelect}
        className="w-full py-7 md:py-9 text-left grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-baseline focus-visible:outline-accent"
      >
        {/* Index + Title */}
        <div className="lg:col-span-5 flex items-baseline gap-4">
          <span className="font-mono text-xs tracking-[0.14em] text-ash group-hover:text-accent transition-colors">
            {num}
          </span>
          <div>
            <h3 className="font-display text-3xl sm:text-4xl uppercase tracking-[-0.01em] text-ink group-hover:text-accent transition-colors duration-200">
              {project.title}
            </h3>
            <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-ash mt-1">
              {project.tagline}
            </p>
          </div>
        </div>

        {/* One-line outcome */}
        <div className="lg:col-span-4">
          <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
            {project.outcome}
          </p>
        </div>

        {/* Stack tags + Year + Action */}
        <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-4">
          <div className="flex flex-wrap gap-1.5 lg:justify-end">
            {project.tech.slice(0, 3).map((t) => (
              <span
                key={t}
                className="font-mono text-[10px] tracking-[0.08em] uppercase px-2 py-0.5 border border-stone text-ash"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs text-ash">{project.year}</span>
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center border border-stone text-ink transition-all duration-200 group-hover:bg-ink group-hover:text-paper group-hover:border-ink"
            >
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
