"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { computeShoeProjection } from "@/lib/math/carouselArc";
import { formatPrice } from "@/lib/math/pricing";
import type { LookDTO, ProductDTO } from "@/lib/types/commerce";

interface OrbitalWheelStageProps {
  products: ProductDTO[];
  looks: LookDTO[];
  activeLookIndex: number;
  onChangeLookIndex: (idx: number) => void;
  onAddFullLook: (lookId: string) => void;
  onOpenQuickView: (productIndex: number) => void;
  onAddToBag: (variantId: string) => void;
  activeShoeIndex: number;
  onChangeShoeIndex: (idx: number) => void;
}

export function OrbitalWheelStage({
  products,
  looks,
  activeLookIndex,
  onChangeLookIndex,
  onAddFullLook,
  onOpenQuickView,
  onAddToBag,
  activeShoeIndex,
  onChangeShoeIndex,
}: OrbitalWheelStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 1200, h: 760 });
  const [phase, setPhase] = useState(activeShoeIndex);
  const phaseRef = useRef(activeShoeIndex);
  const targetRef = useRef(activeShoeIndex);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastDragXRef = useRef(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  useEffect(() => {
    targetRef.current = activeShoeIndex;
    setSelectedSize(null);
  }, [activeShoeIndex]);

  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      setDims({
        w: containerRef.current.clientWidth,
        h: containerRef.current.clientHeight,
      });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Physics loop for smooth wheel inertia & magnetic snapping
  useEffect(() => {
    let raf = 0;
    const maxIdx = Math.max(0, products.length - 1);

    const step = () => {
      if (isDraggingRef.current) {
        // Apply light velocity decay during drag pauses
        velocityRef.current *= 0.85;
      } else {
        if (Math.abs(velocityRef.current) > 0.002) {
          phaseRef.current = Math.max(
            0,
            Math.min(maxIdx, phaseRef.current + velocityRef.current)
          );
          velocityRef.current *= 0.9;
          targetRef.current = Math.round(phaseRef.current);
        } else {
          const diff = targetRef.current - phaseRef.current;
          if (Math.abs(diff) > 0.001) {
            phaseRef.current += diff * 0.14;
          } else {
            phaseRef.current = targetRef.current;
          }
        }
      }

      const clamped = Math.max(0, Math.min(maxIdx, phaseRef.current));
      phaseRef.current = clamped;
      setPhase(clamped);

      const rounded = Math.round(clamped);
      if (rounded !== activeShoeIndex && !isDraggingRef.current) {
        onChangeShoeIndex(rounded);
      }

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [products.length, activeShoeIndex, onChangeShoeIndex]);

  const handleWheelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    lastDragXRef.current = e.clientX;
    velocityRef.current = 0;
  };

  const handleWheelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastDragXRef.current;
    lastDragXRef.current = e.clientX;
    const deltaPhase = -dx / 55;
    const maxIdx = Math.max(0, products.length - 1);
    phaseRef.current = Math.max(0, Math.min(maxIdx, phaseRef.current + deltaPhase));
    velocityRef.current = deltaPhase * 0.65;
    targetRef.current = Math.round(phaseRef.current);
  };

  const handleWheelPointerUp = () => {
    isDraggingRef.current = false;
    const snapped = Math.max(
      0,
      Math.min(products.length - 1, Math.round(phaseRef.current))
    );
    targetRef.current = snapped;
    onChangeShoeIndex(snapped);
  };

  const wheelRef = useRef<HTMLDivElement>(null);

  // Native non-passive wheel listener ONLY on the wheel control itself so Chrome trackpad back/forward swipe never misfires
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const onNativeWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        const maxIdx = Math.max(0, products.length - 1);
        const next = Math.max(
          0,
          Math.min(maxIdx, phaseRef.current + e.deltaX * 0.008)
        );
        phaseRef.current = next;
        targetRef.current = Math.round(next);
        onChangeShoeIndex(targetRef.current);
      }
    };
    el.addEventListener("wheel", onNativeWheel, { passive: false });
    return () => el.removeEventListener("wheel", onNativeWheel);
  }, [products.length, onChangeShoeIndex]);

  const activeLook = looks[activeLookIndex];
  const displayIndex = Math.max(
    0,
    Math.min(products.length - 1, Math.round(phase))
  );
  const activeShoe = products[displayIndex];
  if (!activeShoe) return null;

  return (
    <section
      ref={containerRef}
      aria-label="3D Orbital Sneaker Showcase"
      className="relative isolate z-10 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden border-t border-black/10 bg-[#ECECEC] text-[#111111]"
    >
      {/* Persistent Top Navigation & Compact Bundle Bar */}
      <div className="relative z-30 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 px-6 py-4 md:px-10">
        <div className="flex flex-1 items-center gap-4 min-w-[260px]">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to lookbook"
            className="text-neutral-700 transition hover:text-black"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="hidden flex-1 items-start gap-2.5 sm:flex max-w-xl">
            {looks.map((look, idx) => {
              const active = idx === activeLookIndex;
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => onChangeLookIndex(idx)}
                  className={`flex flex-col text-left transition-all ${
                    active ? "flex-[2.4]" : "flex-1"
                  }`}
                >
                  <div
                    className={`h-[1.5px] w-full ${
                      active ? "bg-[#111111]" : "bg-black/15"
                    }`}
                  />
                  <span className="mt-1.5 truncate font-mono-tabular text-[10px] text-neutral-600">
                    0{look.lookNumber} {active ? look.title : ""}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-neutral-700">
            <Play className="h-3 w-3 fill-current" />
            <button
              type="button"
              onClick={() =>
                onChangeLookIndex((activeLookIndex + 1) % looks.length)
              }
              aria-label="Next look"
              className="hover:text-black"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {activeLook && (
          <div className="flex items-center gap-5">
            <div className="hidden text-right md:block">
              <p className="text-[10px] text-neutral-500">
                Bundle all {activeLook.pieces.length} and save 10%
              </p>
              <p className="font-mono-tabular text-xs">
                <span className="mr-1.5 text-neutral-400 line-through">
                  {formatPrice(activeLook.originalTotalCents)}
                </span>
                <span className="font-medium text-[#111111]">
                  {formatPrice(activeLook.bundleTotalCents)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAddFullLook(activeLook.id)}
              className="flex items-center gap-2 bg-[#0A0A0A] px-5 py-3 text-xs font-medium text-white transition hover:bg-neutral-800"
            >
              <span>Add full look to bag</span>
              <span>→</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Orbital Stage */}
      <div className="relative flex flex-1 items-center px-6 py-8 md:px-12">
        {/* Subtle Orbital Diagonal Curve Guide SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 700"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <path
            d="M 180 710 Q 520 340 1220 190"
            fill="none"
            stroke="#111111"
            strokeWidth="0.9"
          />
        </svg>

        {/* Left Animated Product Spec Column */}
        <div className="relative z-20 max-w-xs md:max-w-sm">
          <p className="font-mono-tabular text-[11px] tracking-[0.18em] text-[#666666]">
            0{displayIndex + 1} / 0{products.length}
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeShoe.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              <h2 className="mt-2.5 text-4xl font-bold uppercase leading-[0.98] tracking-[-0.03em] md:text-[3.35rem]">
                {activeShoe.title}
              </h2>
              <p className="mt-3 font-mono-tabular text-base font-normal text-[#222222]">
                {formatPrice(activeShoe.priceCents)}
              </p>
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={() => onOpenQuickView(displayIndex)}
            className="mt-4 inline-flex items-center gap-1.5 border-b border-black pb-0.5 text-xs font-medium text-[#111111] transition hover:opacity-65"
          >
            <span>View details</span>
            <span>→</span>
          </button>
        </div>

        {/* 3D Curved Orbital Sneaker Projection */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {products.map((shoe, idx) => {
            const delta = idx - phase;
            if (Math.abs(delta) > 3.4) return null;
            const proj = computeShoeProjection(delta, dims.w, dims.h);
            const isHero = Math.abs(delta) < 0.35;

            return (
              <div
                key={shoe.id}
                onClick={() => {
                  if (isHero) {
                    onOpenQuickView(idx);
                  } else {
                    targetRef.current = idx;
                    onChangeShoeIndex(idx);
                  }
                }}
                style={{
                  transform: `translate3d(${proj.x + dims.w * 0.06}px, ${
                    proj.y
                  }px, 0) scale(${proj.scale}) rotate(${proj.rotateDeg}deg)`,
                  filter: `blur(${proj.blurPx.toFixed(2)}px)`,
                  opacity: proj.opacity,
                  zIndex: proj.zIndex,
                }}
                className="pointer-events-auto absolute flex w-[280px] cursor-pointer flex-col items-center select-none md:w-[390px]"
              >
                <img
                  src={shoe.cutoutUrl}
                  alt={shoe.title}
                  draggable={false}
                  className="w-full object-contain drop-shadow-[0_24px_18px_rgba(0,0,0,0.20)]"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls: "DRAG THE WHEEL" Scrubber + Size Selector Grid */}
      <div className="relative z-30 flex flex-col items-center justify-between gap-6 px-6 pb-8 md:flex-row md:items-end md:px-12">
        <div className="hidden w-52 md:block" />

        {/* Center Tactile Cylindrical Wheel Scrubber */}
        <div className="flex flex-col items-center">
          <div
            ref={wheelRef}
            onPointerDown={handleWheelPointerDown}
            onPointerMove={handleWheelPointerMove}
            onPointerUp={handleWheelPointerUp}
            onPointerCancel={handleWheelPointerUp}
            role="slider"
            aria-label="Drag the wheel to rotate sneakers"
            aria-valuemin={1}
            aria-valuemax={products.length}
            aria-valuenow={displayIndex + 1}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                const next = Math.min(products.length - 1, displayIndex + 1);
                targetRef.current = next;
                onChangeShoeIndex(next);
              } else if (e.key === "ArrowLeft") {
                const prev = Math.max(0, displayIndex - 1);
                targetRef.current = prev;
                onChangeShoeIndex(prev);
              }
            }}
            className="knurled-wheel-track relative h-[18px] w-[240px] cursor-grab overflow-hidden rounded-full border border-[#1A1A1A] active:cursor-grabbing"
          >
            <div
              className="knurled-wheel-ticks h-full w-full"
              style={{
                backgroundPositionX: `${-phase * 38}px`,
              }}
            />
          </div>

          <div className="mt-2 flex w-[240px] items-center justify-between font-mono-tabular text-[9px] uppercase tracking-[0.18em] text-[#555555]">
            <span>01</span>
            <span className="font-sans tracking-[0.2em]">DRAG THE WHEEL</span>
            <span>0{products.length}</span>
          </div>
        </div>

        {/* Bottom-Right Quick EU Size Selector */}
        <div className="flex flex-col items-end gap-2">
          <div className="grid grid-cols-4 gap-1.5">
            {activeShoe.variants.map((v) => {
              const active = selectedSize === v.sizeLabel;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setSelectedSize(v.sizeLabel);
                    onAddToBag(v.id);
                  }}
                  title={`Add size ${v.sizeLabel} to bag`}
                  className={`flex h-9 w-12 items-center justify-center border font-mono-tabular text-[11px] transition ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-black/15 bg-transparent text-[#222222] hover:border-black hover:bg-black/5"
                  }`}
                >
                  {v.sizeLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
