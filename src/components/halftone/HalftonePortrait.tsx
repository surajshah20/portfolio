"use client";

import { useEffect, useRef, useState } from "react";

export interface HalftonePortraitProps {
  /** Primary image path (supports transparent PNG cutout or JPG). */
  src?: string;
  /** Ordered fallback image paths if primary fails to load. */
  fallbackSrcs?: string[];
  /** Grid spacing between dot centers in CSS pixels. */
  dotSpacing?: number;
  /** Minimum dot radius in CSS pixels for brightest highlights. */
  minDotRadius?: number;
  /** Maximum dot radius in CSS pixels for darkest shadows. */
  maxDotRadius?: number;
  /** Gamma exponent (~0.8-0.9 preserves facial midtones). */
  gamma?: number;
  /** Mild contrast multiplier around mid-gray (e.g. 1.0 - 1.5). */
  contrast?: number;
  /** Shadow lift (0 - 0.35) so dark clothing keeps dot-size variation. */
  shadowLift?: number;
  /** Radius of pointer interaction influence in CSS pixels. */
  pointerRadius?: number;
  /** Fill color for halftone dots. */
  inkColor?: string;
  /** Accessible label for the portrait canvas. */
  alt?: string;
  className?: string;
}

interface DotPoint {
  x: number;
  y: number;
  baseRadius: number;
}

const DEFAULT_FALLBACKS = ["/images/suraj.jpg", "/profile-placeholder.png"];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export default function HalftonePortrait({
  src = "/images/suraj.png",
  fallbackSrcs = DEFAULT_FALLBACKS,
  dotSpacing = 8,
  minDotRadius = 0.55,
  maxDotRadius = 3.6,
  gamma = 0.85,
  contrast = 1.18,
  shadowLift = 0.12,
  pointerRadius = 120,
  inkColor = "#0B0B0B",
  alt = "Halftone portrait of Suraj Kumar Sah",
  className = "",
}: HalftonePortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [showTuner, setShowTuner] = useState(false);

  // Live-tunable parameters (active when ?tune=1 in dev)
  const [params, setParams] = useState({
    dotSpacing,
    minDotRadius,
    maxDotRadius,
    gamma,
    contrast,
    shadowLift,
    pointerRadius,
  });

  useEffect(() => {
    setParams({
      dotSpacing,
      minDotRadius,
      maxDotRadius,
      gamma,
      contrast,
      shadowLift,
      pointerRadius,
    });
  }, [dotSpacing, minDotRadius, maxDotRadius, gamma, contrast, shadowLift, pointerRadius]);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const search = new URLSearchParams(window.location.search);
    if (search.get("tune") === "1") {
      setShowTuner(true);
    }
  }, []);

  // Load primary image with ordered fallbacks
  useEffect(() => {
    let cancelled = false;
    const candidates = [src, ...fallbackSrcs.filter((s) => s !== src)];
    let index = 0;

    const tryNext = () => {
      if (cancelled || index >= candidates.length) return;
      const candidate = candidates[index];
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (cancelled) return;
        if (candidate.includes("profile-placeholder.png")) {
          console.warn(
            "[HalftonePortrait] Using fallback /profile-placeholder.png. Add /public/images/suraj.png (transparent cutout) or /public/images/suraj.jpg for your portrait."
          );
        }
        setLoadedImg(img);
      };
      img.onerror = () => {
        index += 1;
        tryNext();
      };
      img.src = candidate;
    };

    tryNext();
    return () => {
      cancelled = true;
    };
  }, [src, fallbackSrcs]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || !loadedImg) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots: DotPoint[] = [];
    let rafId = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      active: false,
      strength: 0,
      normX: 0,
      normY: 0,
      targetNormX: 0,
      targetNormY: 0,
    };

    const sampleImage = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!offCtx) return;

      // Contain-fit image anchored to bottom-center so subject sits on the hairline
      const imgAspect = loadedImg.width / loadedImg.height;
      const boxAspect = width / height;
      let drawW = width;
      let drawH = height;
      if (imgAspect > boxAspect) {
        drawW = width;
        drawH = width / imgAspect;
      } else {
        drawH = height;
        drawW = height * imgAspect;
      }
      const offsetX = (width - drawW) * 0.5;
      const offsetY = height - drawH;

      offCtx.clearRect(0, 0, width, height);
      offCtx.drawImage(loadedImg, offsetX, offsetY, drawW, drawH);

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const step = Math.max(4, Math.round(params.dotSpacing));

      interface RawCell {
        gx: number;
        gy: number;
        x: number;
        y: number;
        lum: number;
      }

      const cells: RawCell[] = [];
      const occupied = new Set<string>();
      const lums: number[] = [];

      for (let gy = 0, y = Math.floor(step / 2); y < height; gy++, y += step) {
        for (let gx = 0, x = Math.floor(step / 2); x < width; gx++, x += step) {
          const idx = (y * width + x) * 4;
          const alpha = imageData[idx + 3];

          // Alpha used strictly as shape mask: ignore pixels with alpha < 0.5
          if (alpha < 128) continue;

          const r = imageData[idx];
          const g = imageData[idx + 1];
          const b = imageData[idx + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          cells.push({ gx, gy, x, y, lum });
          occupied.add(`${gx},${gy}`);
          lums.push(lum);
        }
      }

      if (lums.length === 0) {
        dots = [];
        return;
      }

      // Auto-levels using 2nd and 98th percentile
      const sorted = [...lums].sort((a, b) => a - b);
      const p2 = sorted[Math.floor((sorted.length - 1) * 0.02)];
      const p98 = sorted[Math.floor((sorted.length - 1) * 0.98)];
      const span = Math.max(0.05, p98 - p2);

      const filteredDots: DotPoint[] = [];

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        // Drop isolated stray dots (no neighbor within 2 grid cells)
        let hasNeighbor = false;
        for (let dy = -2; dy <= 2 && !hasNeighbor; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (occupied.has(`${cell.gx + dx},${cell.gy + dy}`)) {
              hasNeighbor = true;
              break;
            }
          }
        }
        if (!hasNeighbor) continue;

        // Tone pipeline: normalize -> gamma -> mild contrast -> shadow lift
        let t = clamp((cell.lum - p2) / span, 0, 1);
        t = Math.pow(t, params.gamma);
        t = clamp((t - 0.5) * params.contrast + 0.5, 0, 1);
        t = params.shadowLift + t * (1 - params.shadowLift);

        const darkness = clamp(1 - t, 0, 1);
        const baseRadius =
          params.minDotRadius + darkness * (params.maxDotRadius - params.minDotRadius);

        if (baseRadius > 0.15) {
          filteredDots.push({ x: cell.x, y: cell.y, baseRadius });
        }
      }

      dots = filteredDots;
    };

    const renderFrame = (time: number) => {
      // Smoothly interpolate pointer state and snap cleanly to 0 at rest
      const targetStrength = pointer.active ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * 0.14;
      if (!pointer.active && pointer.strength < 0.001) pointer.strength = 0;

      if (pointer.active) {
        pointer.x += (pointer.targetX - pointer.x) * 0.18;
        pointer.y += (pointer.targetY - pointer.y) * 0.18;
      }

      pointer.normX += (pointer.targetNormX - pointer.normX) * 0.1;
      pointer.normY += (pointer.targetNormY - pointer.normY) * 0.1;
      if (!pointer.active && Math.abs(pointer.normX) < 0.001) pointer.normX = 0;
      if (!pointer.active && Math.abs(pointer.normY) < 0.001) pointer.normY = 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = inkColor;

      const parallaxX = reducedMotion ? 0 : pointer.normX * 7;
      const parallaxY = reducedMotion ? 0 : pointer.normY * 5;
      const pRadius = params.pointerRadius;
      const pRadiusSq = pRadius * pRadius;

      ctx.beginPath();
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let drawX = d.x + parallaxX;
        let drawY = d.y + parallaxY;
        let radius = d.baseRadius;

        if (!reducedMotion) {
          if (isTouchDevice) {
            const wave = Math.sin(time * 0.0018 + d.x * 0.015 + d.y * 0.012);
            radius = Math.max(0.2, d.baseRadius * (1 + wave * 0.12));
          } else if (pointer.strength > 0) {
            const dx = drawX - pointer.x;
            const dy = drawY - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < pRadiusSq && distSq > 0.001) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / pRadius;
              const eased = falloff * falloff * pointer.strength;

              const push = eased * 11;
              drawX += (dx / dist) * push;
              drawY += (dy / dist) * push;
              radius = Math.min(
                params.maxDotRadius * 1.35,
                d.baseRadius * (1 + eased * 0.55)
              );
            }
          }
        }

        ctx.moveTo(drawX + radius, drawY);
        ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
      }
      ctx.fill();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isTouchDevice || reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Only activate repulsion when pointer is inside the canvas bounds
      const inside = x >= 0 && x <= width && y >= 0 && y <= height;
      if (inside) {
        if (!pointer.active) {
          pointer.x = x;
          pointer.y = y;
        }
        pointer.targetX = x;
        pointer.targetY = y;
        pointer.active = true;
        pointer.targetNormX = (x / Math.max(1, width) - 0.5) * 2;
        pointer.targetNormY = (y / Math.max(1, height) - 0.5) * 2;
      } else if (pointer.active) {
        pointer.active = false;
        pointer.targetNormX = 0;
        pointer.targetNormY = 0;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.targetNormX = 0;
      pointer.targetNormY = 0;
    };

    sampleImage();
    if (reducedMotion) {
      renderFrame(0);
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    const resizeObserver = new ResizeObserver(() => {
      sampleImage();
      if (reducedMotion) renderFrame(0);
    });
    resizeObserver.observe(container);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [loadedImg, params, inkColor]);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="block w-full h-full"
      />

      {/* Dev-only live tuner (?tune=1) */}
      {showTuner && (
        <div className="fixed bottom-4 right-4 z-[110] w-64 border border-ink bg-paper/95 p-4 font-mono text-[11px] text-ink space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between border-b border-stone pb-1.5 font-medium">
            <span>HALFTONE TUNER</span>
            <button
              type="button"
              onClick={() => setShowTuner(false)}
              className="text-accent hover:underline"
            >
              CLOSE
            </button>
          </div>

          {(
            [
              ["dotSpacing", "Spacing", 4, 14, 1],
              ["minDotRadius", "Min R", 0.2, 1.5, 0.05],
              ["maxDotRadius", "Max R", 2, 6, 0.1],
              ["gamma", "Gamma", 0.5, 1.4, 0.05],
              ["contrast", "Contrast", 0.8, 1.8, 0.05],
              ["shadowLift", "Shadow Lift", 0, 0.35, 0.02],
              ["pointerRadius", "Pointer R", 60, 220, 10],
            ] as const
          ).map(([key, label, min, max, step]) => (
            <label key={key} className="block">
              <div className="flex justify-between text-[10px] text-ash">
                <span>{label}</span>
                <span className="text-ink">{params[key]}</span>
              </div>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={params[key]}
                onChange={(e) =>
                  setParams((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                }
                className="w-full accent-accent"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
