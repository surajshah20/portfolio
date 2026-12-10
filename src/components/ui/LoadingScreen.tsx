"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SESSION_KEY = "sks-intro-seen";

export default function LoadingScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }

    setVisible(true);

    const dismiss = () => {
      setVisible(false);
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    };

    const timer = window.setTimeout(dismiss, 1800);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleEnter = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio introduction"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-accent text-ink p-6 md:p-10 select-none"
        >
          {/* Top metadata */}
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] uppercase">
            <span>SURAJ KUMAR SAH</span>
            <span>PORTFOLIO / 2026</span>
          </div>

          {/* Center silhouette + ENTER control */}
          <div className="flex flex-col items-center justify-center gap-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            >
              {/* Minimalist portrait silhouette */}
              <svg
                width="108"
                height="128"
                viewBox="0 0 108 128"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-ink"
              >
                <circle cx="54" cy="36" r="22" fill="currentColor" />
                <path
                  d="M14 124C14 95.2812 31.9086 72 54 72C76.0914 72 94 95.2812 94 124H14Z"
                  fill="currentColor"
                />
              </svg>
            </motion.div>

            <button
              type="button"
              onClick={handleEnter}
              autoFocus
              className="group inline-flex items-center gap-3 border border-ink bg-ink text-paper px-6 py-2.5 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors duration-200 hover:bg-paper hover:text-ink"
            >
              <span>ENTER</span>
              <span
                aria-hidden="true"
                className="inline-block w-1.5 h-1.5 bg-accent transition-transform duration-200 group-hover:scale-125"
              />
            </button>
          </div>

          {/* Bottom bar */}
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] uppercase">
            <span>KATHMANDU, NP</span>
            <span>FULL-STACK ENGINEER</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
