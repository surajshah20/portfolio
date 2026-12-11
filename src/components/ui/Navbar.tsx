"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { id: "projects", label: "WORK" },
  { id: "about", label: "ABOUT" },
  { id: "journey", label: "JOURNEY" },
  { id: "contact", label: "CONTACT" },
];

export default function Navbar() {
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    const sectionIds = ["home", "about", "skills", "projects", "journey", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      observer.disconnect();
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ease-editorial ${
        scrolled || mobileOpen
          ? "bg-paper/95 backdrop-blur-sm border-b border-stone"
          : "bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="editorial-container flex h-16 items-center justify-between"
      >
        {/* Brand mark */}
        <a
          href="#home"
          className="font-display font-normal uppercase text-2xl tracking-tight leading-[0.9] text-ink flex items-baseline gap-0.5"
        >
          SKS<span className="text-accent">.</span>
        </a>

        {/* Desktop links + CTA */}
        <div className="hidden md:flex items-center gap-7">
          <ul className="flex items-center gap-6 font-mono text-xs tracking-widest uppercase">
            {NAV_LINKS.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`relative py-1 transition-colors duration-200 ${
                      isActive ? "text-ink font-medium" : "text-ash hover:text-ink"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-accent"
                      />
                    )}
                  </a>
                </li>
              );
            })}
            <li>
              <a
                href="/resume/Suraj-Kumar-Sah-Resume.pdf"
                download
                className="inline-flex items-center gap-1 py-1 text-ash hover:text-ink transition-colors duration-200"
              >
                RESUME
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </li>
          </ul>

          <a
            href="#contact"
            className="inline-flex items-center justify-center bg-ink text-paper font-mono text-xs tracking-widest uppercase px-4 py-2.5 transition-colors duration-200 hover:bg-accent"
          >
            HIRE ME
          </a>
        </div>

        {/* Mobile menu toggle */}
        <div className="flex md:hidden items-center gap-3">
          <a
            href="#contact"
            className="inline-flex items-center justify-center bg-ink text-paper font-mono text-xs tracking-widest uppercase px-3 py-2 transition-colors duration-200 hover:bg-accent"
          >
            HIRE ME
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 text-ink hover:text-accent transition-colors"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden bg-paper border-b border-stone px-6 py-6"
          >
            <ul className="flex flex-col gap-4 font-mono text-xs tracking-widest uppercase">
              {NAV_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={`block py-1 transition-colors ${
                      active === item.id ? "text-accent font-medium" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-2 border-t border-stone">
                <a
                  href="/resume/Suraj-Kumar-Sah-Resume.pdf"
                  download
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 py-1 text-ash hover:text-ink"
                >
                  DOWNLOAD RESUME
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
