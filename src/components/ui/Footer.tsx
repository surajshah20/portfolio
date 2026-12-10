"use client";

import { ArrowUp } from "lucide-react";
import { profile } from "@/data/content";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-stone bg-paper text-ink py-8">
      <div className="editorial-container flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-xs text-ash">
          <span className="text-ink font-medium">{profile.name}</span>
          <span>·</span>
          <span>© 2026</span>
          <span>·</span>
          <span>{profile.location}</span>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-ink hover:text-accent transition-colors"
        >
          <span>BACK TO TOP</span>
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
