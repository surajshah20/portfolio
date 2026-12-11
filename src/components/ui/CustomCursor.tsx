"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || reduced) return;

    setEnabled(true);

    let mouseX = -200;
    let mouseY = -200;
    let ringX = -200;
    let ringY = -200;
    let hovering = false;
    let hasMoved = false;
    let rafId = 0;

    const setOpacity = (val: string) => {
      if (dotRef.current) dotRef.current.style.opacity = val;
      if (ringRef.current) ringRef.current.style.opacity = val;
    };

    const onMove = (e: PointerEvent) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      mouseX = Math.max(0, Math.min(vw, e.clientX));
      mouseY = Math.max(0, Math.min(vh, e.clientY));

      if (!hasMoved) {
        hasMoved = true;
        ringX = mouseX;
        ringY = mouseY;
        setOpacity("1");
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target as HTMLElement | null;
      const isInteractive = !!target?.closest(
        'a, button, input, textarea, select, [role="button"]'
      );
      if (isInteractive !== hovering) {
        hovering = isInteractive;
        if (ringRef.current) {
          ringRef.current.dataset.hover = isInteractive ? "true" : "false";
        }
      }
    };

    const onLeave = () => {
      hasMoved = false;
      setOpacity("0");
    };

    const tick = () => {
      if (hasMoved) {
        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120] overflow-hidden">
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-ink will-change-transform transition-opacity duration-150"
        style={{ opacity: 0, transform: "translate3d(-200px, -200px, 0)" }}
      />
      <div
        ref={ringRef}
        data-hover="false"
        className="fixed top-0 left-0 h-6 w-6 rounded-full border border-ink/40 transition-[width,height,border-color,opacity] duration-200 ease-editorial will-change-transform data-[hover=true]:h-10 data-[hover=true]:w-10 data-[hover=true]:border-accent"
        style={{ opacity: 0, transform: "translate3d(-200px, -200px, 0)" }}
      />
    </div>
  );
}
