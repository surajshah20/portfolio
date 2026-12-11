"use client";

import { useEffect, useRef, useState } from "react";

export interface HalftonePortraitProps {
  /** Primary image path (supports transparent PNG cutout or JPG). */
  src?: string;
  /** Ordered fallback image paths if primary fails to load. */
  fallbackSrcs?: string[];
  /** Grid spacing between dot centers in CSS pixels. */
  dotSpacing?: number;
  /** Minimum dot radius in CSS pixels for brightest subject highlights. */
  minDotRadius?: number;
  /** Maximum dot radius in CSS pixels for darkest subject shadows. */
  maxDotRadius?: number;
  /** Gamma exponent (~0.8-0.9 preserves facial midtones). */
  gamma?: number;
  /** Contrast multiplier around mid-gray. */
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
  dotSpacing = 7,
  minDotRadius = 0.65,
  maxDotRadius = 2.9,
  gamma = 0.8,
  contrast = 1.32,
  shadowLift = 0.16,
  pointerRadius = 115,
  inkColor = "#0B0B0B",
  alt = "Halftone portrait of Suraj Kumar Sah",
  className = "",
}: HalftonePortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string>("");
  const [showTuner, setShowTuner] = useState(false);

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
            "[HalftonePortrait] Using fallback /profile-placeholder.png. Add /public/images/suraj.png (transparent cutout) for best results."
          );
        }
        setLoadedSrc(candidate);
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

      // 1. Read natural image pixels to detect transparency & tight subject bounding box
      const natW = loadedImg.naturalWidth || loadedImg.width;
      const natH = loadedImg.naturalHeight || loadedImg.height;
      const srcCanvas = document.createElement("canvas");
      srcCanvas.width = natW;
      srcCanvas.height = natH;
      const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
      if (!srcCtx) return;

      srcCtx.clearRect(0, 0, natW, natH);
      srcCtx.drawImage(loadedImg, 0, 0, natW, natH);
      const natData = srcCtx.getImageData(0, 0, natW, natH).data;

      // Detect whether image actually has transparent background pixels
      let hasTransparency = false;
      for (let i = 3; i < natData.length; i += 16) {
        if (natData[i] < 128) {
          hasTransparency = true;
          break;
        }
      }

      if (!hasTransparency) {
        console.warn(
          `[HalftonePortrait] "${loadedSrc}" has no transparency; generating subject mask by removing outer frame & light background.`
        );
      }

      // Build boolean mask at natural resolution (downsampled to <= 400px for fast BFS)
      const maskScale = Math.min(1, 360 / Math.max(natW, natH));
      const mW = Math.max(1, Math.round(natW * maskScale));
      const mH = Math.max(1, Math.round(natH * maskScale));
      const mCanvas = document.createElement("canvas");
      mCanvas.width = mW;
      mCanvas.height = mH;
      const mCtx = mCanvas.getContext("2d", { willReadFrequently: true });
      if (!mCtx) return;
      mCtx.drawImage(loadedImg, 0, 0, mW, mH);
      const mData = mCtx.getImageData(0, 0, mW, mH).data;

      // 1 = background (excluded), 0 = subject (kept)
      const bgMask = new Uint8Array(mW * mH);

      if (hasTransparency) {
        for (let i = 0; i < mW * mH; i++) {
          if (mData[i * 4 + 3] < 128) bgMask[i] = 1;
        }
      } else {
        // Flood-fill from top/left/right edges to remove any baked-in outer border frame
        // and light background (lum > 0.82) without touching the centered subject.
        const visited = new Uint8Array(mW * mH);
        const queue = new Int32Array(mW * mH);
        let head = 0;
        let tail = 0;
        const borderMarginX = Math.max(4, Math.round(mW * 0.06));
        const borderMarginY = Math.max(4, Math.round(mH * 0.06));

        const lumAt = (idx: number) => {
          const p = idx * 4;
          return (0.299 * mData[p] + 0.587 * mData[p + 1] + 0.114 * mData[p + 2]) / 255;
        };

        const isOuterFrame = (x: number, y: number, lum: number) =>
          (x < borderMarginX || x >= mW - borderMarginX || y < borderMarginY || y >= mH - borderMarginY) &&
          lum < 0.35;

        const isLightBg = (lum: number) => lum > 0.82;

        const trySeed = (x: number, y: number) => {
          const idx = y * mW + x;
          if (visited[idx]) return;
          const lum = lumAt(idx);
          if (isLightBg(lum) || isOuterFrame(x, y, lum)) {
            visited[idx] = 1;
            bgMask[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < mW; x++) {
          trySeed(x, 0);
          trySeed(x, mH - 1);
        }
        for (let y = 0; y < mH; y++) {
          trySeed(0, y);
          trySeed(mW - 1, y);
        }

        while (head < tail) {
          const curr = queue[head++];
          const cx = curr % mW;
          const cy = (curr - cx) / mW;
          const neighbors = [
            cx > 0 ? curr - 1 : -1,
            cx < mW - 1 ? curr + 1 : -1,
            cy > 0 ? curr - mW : -1,
            cy < mH - 1 ? curr + mW : -1,
          ];
          for (let n = 0; n < 4; n++) {
            const nIdx = neighbors[n];
            if (nIdx < 0 || visited[nIdx]) continue;
            const nx = nIdx % mW;
            const ny = (nIdx - nx) / mW;
            const lum = lumAt(nIdx);
            if (isLightBg(lum) || isOuterFrame(nx, ny, lum)) {
              visited[nIdx] = 1;
              bgMask[nIdx] = 1;
              queue[tail++] = nIdx;
            }
          }
        }
      }

      const isSubjectNorm = (nx: number, ny: number): boolean => {
        const mx = clamp(Math.floor(nx * mW), 0, mW - 1);
        const my = clamp(Math.floor(ny * mH), 0, mH - 1);
        return bgMask[my * mW + mx] === 0;
      };

      // Find tight bounding box of subject pixels in natural coordinates
      let minX = natW;
      let minY = natH;
      let maxX = 0;
      let maxY = 0;

      for (let my = 0; my < mH; my++) {
        for (let mx = 0; mx < mW; mx++) {
          if (bgMask[my * mW + mx] === 0) {
            const x = Math.round((mx / mW) * natW);
            const y = Math.round((my / mH) * natH);
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX <= minX || maxY <= minY) {
        minX = 0;
        minY = 0;
        maxX = natW;
        maxY = natH;
      }

      const cropW = Math.max(1, maxX - minX + 1);
      const cropH = Math.max(1, maxY - minY + 1);

      // 2. Fit cropped subject to container with pointer margin on top/sides and ZERO gap at bottom
      const marginX = 16;
      const marginTop = 12;
      const availW = Math.max(1, width - marginX * 2);
      const availH = Math.max(1, height - marginTop);

      const cropAspect = cropW / cropH;
      const availAspect = availW / availH;

      let drawW = availW;
      let drawH = availH;
      if (cropAspect > availAspect) {
        drawW = availW;
        drawH = availW / cropAspect;
      } else {
        drawH = availH;
        drawW = availH * cropAspect;
      }

      const offsetX = (width - drawW) * 0.5;
      const offsetY = height - drawH; // Flush with bottom hairline

      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!offCtx) return;

      offCtx.clearRect(0, 0, width, height);
      offCtx.drawImage(loadedImg, minX, minY, cropW, cropH, offsetX, offsetY, drawW, drawH);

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
          // Map canvas cell back to natural image normalized coordinates to check subject mask
          if (x < offsetX || x > offsetX + drawW || y < offsetY || y > offsetY + drawH) {
            continue;
          }
          const nx = (minX + ((x - offsetX) / drawW) * cropW) / natW;
          const ny = (minY + ((y - offsetY) / drawH) * cropH) / natH;
          if (!isSubjectNorm(nx, ny)) continue;

          const idx = (y * width + x) * 4;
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

      // Auto-levels from subject pixels only (2nd and 98th percentile)
      const sorted = [...lums].sort((a, b) => a - b);
      const p2 = sorted[Math.floor((sorted.length - 1) * 0.02)];
      const p98 = sorted[Math.floor((sorted.length - 1) * 0.98)];
      const span = Math.max(0.05, p98 - p2);

      const filteredDots: DotPoint[] = [];

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        // Drop isolated dots (no masked neighbor within 2 cells)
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

        // Tone pipeline: normalize -> gamma -> contrast -> shadowLift
        let t = clamp((cell.lum - p2) / span, 0, 1);
        t = Math.pow(t, params.gamma);
        t = clamp((t - 0.5) * params.contrast + 0.5, 0, 1);
        t = params.shadowLift + t * (1 - params.shadowLift);

        const darkness = clamp(1 - t, 0, 1);
        const baseRadius =
          params.minDotRadius + darkness * (params.maxDotRadius - params.minDotRadius);

        // Skip any cell with radius < 0.4px
        if (baseRadius < 0.4) continue;

        filteredDots.push({ x: cell.x, y: cell.y, baseRadius });
      }

      // Shift dots down so bottom-most shoulder dots sit flush on y = height (no gap on hairline)
      if (filteredDots.length > 0) {
        let maxBottom = 0;
        for (let i = 0; i < filteredDots.length; i++) {
          const b = filteredDots[i].y + filteredDots[i].baseRadius;
          if (b > maxBottom) maxBottom = b;
        }
        const bottomGap = height - maxBottom;
        if (bottomGap > 0) {
          for (let i = 0; i < filteredDots.length; i++) {
            filteredDots[i].y += bottomGap;
          }
        }
      }

      dots = filteredDots;
    };

    const renderFrame = (time: number) => {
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

      const parallaxX = reducedMotion ? 0 : pointer.normX * 6;
      const parallaxY = reducedMotion ? 0 : pointer.normY * 4;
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
            radius = Math.max(0.4, d.baseRadius * (1 + wave * 0.12));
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
                d.baseRadius * (1 + eased * 0.5)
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
  }, [loadedImg, loadedSrc, params, inkColor]);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="block w-full h-full"
      />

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
              ["maxDotRadius", "Max Radius", 2, 6, 0.1],
              ["gamma", "Gamma", 0.5, 1.4, 0.05],
              ["contrast", "Contrast", 0.8, 1.8, 0.05],
              ["shadowLift", "Shadow Lift", 0, 0.35, 0.02],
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
