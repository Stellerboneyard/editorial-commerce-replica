"use client";

import { useEffect, useRef } from "react";

interface ScrollyCanvasEngineProps {
  totalFrames: number;
  framePattern: string;
  strideBootstrap?: number;
  progressRef: React.MutableRefObject<number>;
}

function formatFrameUrl(
  pattern: string,
  oneBasedIndex: number,
  isMobile: boolean
): string {
  const padded = String(oneBasedIndex).padStart(4, "0");
  const resolvedPattern = isMobile
    ? pattern.replace("/desktop/", "/mobile/")
    : pattern;
  return resolvedPattern.replace("{index}", padded);
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const scale = Math.max(canvasW / iw, canvasH / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (canvasW - dw) * 0.5;
  const dy = (canvasH - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

export function ScrollyCanvasEngine({
  totalFrames,
  framePattern,
  strideBootstrap = 8,
  progressRef,
}: ScrollyCanvasEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>([]);
  const smoothedProgressRef = useRef(0);
  const lastDrawnIdxRef = useRef(-1);

  useEffect(() => {
    framesRef.current = new Array(totalFrames).fill(null);
    let cancelled = false;
    const isMobile =
      typeof window !== "undefined" && window.innerWidth < 768;

    const loadFrame = (zeroIdx: number): Promise<void> => {
      if (zeroIdx < 0 || zeroIdx >= totalFrames || framesRef.current[zeroIdx]) {
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = formatFrameUrl(framePattern, zeroIdx + 1, isMobile);
        img.onload = async () => {
          try {
            if (typeof img.decode === "function") {
              await img.decode();
            }
          } catch {
            // fallback to decoded onload buffer
          }
          if (!cancelled) {
            framesRef.current[zeroIdx] = img;
          }
          resolve();
        };
        img.onerror = () => {
          // If mobile tier does not exist yet, gracefully fall back to desktop frame
          if (isMobile && img.src.includes("/mobile/")) {
            img.src = formatFrameUrl(framePattern, zeroIdx + 1, false);
            return;
          }
          resolve();
        };
      });
    };

    const runMultiPassLoad = async () => {
      const pass1Indices: number[] = [];
      for (let i = 0; i < Math.min(12, totalFrames); i++) pass1Indices.push(i);
      for (let i = 0; i < totalFrames; i += strideBootstrap) {
        if (!pass1Indices.includes(i)) pass1Indices.push(i);
      }
      await Promise.all(pass1Indices.map(loadFrame));
      if (cancelled) return;

      const pass2: number[] = [];
      for (let i = 0; i < totalFrames; i += 2) {
        if (!framesRef.current[i]) pass2.push(i);
      }
      for (let i = 0; i < pass2.length; i += 6) {
        if (cancelled) return;
        await Promise.all(pass2.slice(i, i + 6).map(loadFrame));
      }

      const pass3: number[] = [];
      for (let i = 1; i < totalFrames; i += 2) {
        if (!framesRef.current[i]) pass3.push(i);
      }
      for (let i = 0; i < pass3.length; i += 6) {
        if (cancelled) return;
        await Promise.all(pass3.slice(i, i + 6).map(loadFrame));
      }
    };

    runMultiPassLoad();

    return () => {
      cancelled = true;
    };
  }, [totalFrames, framePattern, strideBootstrap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      lastDrawnIdxRef.current = -1;
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const render = () => {
      const target = progressRef.current;
      smoothedProgressRef.current +=
        (target - smoothedProgressRef.current) * 0.11;
      const clamped = Math.max(0, Math.min(1, smoothedProgressRef.current));
      const targetIdx = Math.min(
        totalFrames - 1,
        Math.max(0, Math.round(clamped * (totalFrames - 1)))
      );

      let drawIdx = targetIdx;
      if (!framesRef.current[drawIdx]) {
        for (let offset = 1; offset < totalFrames; offset++) {
          if (targetIdx - offset >= 0 && framesRef.current[targetIdx - offset]) {
            drawIdx = targetIdx - offset;
            break;
          }
          if (
            targetIdx + offset < totalFrames &&
            framesRef.current[targetIdx + offset]
          ) {
            drawIdx = targetIdx + offset;
            break;
          }
        }
      }

      const img = framesRef.current[drawIdx];
      if (img && drawIdx !== lastDrawnIdxRef.current) {
        ctx.fillStyle = "#03060C";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawImageCover(ctx, img, canvas.width, canvas.height);
        lastDrawnIdxRef.current = drawIdx;
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [totalFrames, progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block h-full w-full bg-[#03060C]"
    />
  );
}
