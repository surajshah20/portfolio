"use client";

import { useEffect, useRef, useState } from "react";

export interface HalftonePortraitProps {
  /** Primary image path (supports transparent PNG cutout or JPG). */
  src?: string;
  /** Ordered fallback image paths if primary fails to load. */
  fallbackSrcs?: string[];
  /** Grid spacing between dot centers in CSS pixels. */
  dotSpacing?: number;
  /** Maximum dot radius in CSS pixels for darkest luminance. */
  maxRadius?: number;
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

export default function HalftonePortrait({
  src = "/images/suraj.png",
  fallbackSrcs = DEFAULT_FALLBACKS,
  dotSpacing = 8,
  maxRadius = 3.6,
  pointerRadius = 120,
  inkColor = "#0B0B0B",
  alt = "Halftone portrait of Suraj Kumar Sah",
  className = "",
}: HalftonePortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);

  // Load primary image with ordered fallbacks
  useEffect(() => {
    let cancelled = false;
    const candidates = [src, ...fallbackSrcs.filter((s) => s !== src)];
    let index = 0;

    const tryNext = () => {
      if (cancelled || index >= candidates.length) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!cancelled) setLoadedImg(img);
      };
      img.onerror = () => {
        index += 1;
        tryNext();
      };
      img.src = candidates[index];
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

      // Offscreen canvas to sample pixel luminance & alpha at CSS pixel resolution
      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!offCtx) return;

      // Contain-fit image anchored to bottom-center so subject sits cleanly on paper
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
      const nextDots: DotPoint[] = [];
      const step = Math.max(4, dotSpacing);

      for (let y = Math.floor(step / 2); y < height; y += step) {
        for (let x = Math.floor(step / 2); x < width; x += step) {
          const idx = (y * width + x) * 4;
          const alpha = imageData[idx + 3];

          // Skip transparent background pixels so PNG cutouts sit directly on paper
          if (alpha === 0) continue;

          const r = imageData[idx];
          const g = imageData[idx + 1];
          const b = imageData[idx + 2];

          // Perceptual luminance (0 = black, 1 = white)
          const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const darkness = Math.max(0, 1 - luminance);
          const alphaFactor = alpha / 255;
          const baseRadius = Math.pow(darkness, 1.15) * maxRadius * alphaFactor;

          if (baseRadius > 0.25) {
            nextDots.push({ x, y, baseRadius });
          }
        }
      }

      dots = nextDots;
    };

    const renderFrame = (time: number) => {
      // Smoothly interpolate pointer state
      pointer.x += (pointer.targetX - pointer.x) * 0.14;
      pointer.y += (pointer.targetY - pointer.y) * 0.14;
      pointer.normX += (pointer.targetNormX - pointer.normX) * 0.08;
      pointer.normY += (pointer.targetNormY - pointer.normY) * 0.08;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = inkColor;

      // Subtle subject parallax
      const parallaxX = reducedMotion ? 0 : pointer.normX * 8;
      const parallaxY = reducedMotion ? 0 : pointer.normY * 6;
      const pRadiusSq = pointerRadius * pointerRadius;

      ctx.beginPath();
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let drawX = d.x + parallaxX;
        let drawY = d.y + parallaxY;
        let radius = d.baseRadius;

        if (!reducedMotion) {
          if (isTouchDevice) {
            // Gentle idle wave on touch devices
            const wave = Math.sin(time * 0.0018 + d.x * 0.015 + d.y * 0.012);
            radius = Math.max(0.2, d.baseRadius * (1 + wave * 0.14));
          } else if (pointer.active) {
            const dx = drawX - pointer.x;
            const dy = drawY - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < pRadiusSq && distSq > 0.001) {
              const dist = Math.sqrt(distSq);
              const strength = 1 - dist / pointerRadius;
              const eased = strength * strength;

              // Repel slightly and scale dots near pointer
              const push = eased * 12;
              drawX += (dx / dist) * push;
              drawY += (dy / dist) * push;
              radius = Math.min(maxRadius * 1.45, d.baseRadius * (1 + eased * 0.65));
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
      pointer.targetX = x;
      pointer.targetY = y;
      pointer.active = true;
      pointer.targetNormX = (x / Math.max(1, width) - 0.5) * 2;
      pointer.targetNormY = (y / Math.max(1, height) - 0.5) * 2;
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
  }, [loadedImg, dotSpacing, maxRadius, pointerRadius, inkColor]);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="block w-full h-full"
      />
    </div>
  );
}
