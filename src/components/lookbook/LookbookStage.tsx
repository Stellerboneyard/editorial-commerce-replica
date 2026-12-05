"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pause, Play, Plus, Search, X } from "lucide-react";
import { computeModelProjection } from "@/lib/math/carouselArc";
import { formatPrice } from "@/lib/math/pricing";
import type { LookDTO } from "@/lib/types/commerce";

interface LookbookStageProps {
  looks: LookDTO[];
  activeLookIndex: number;
  onChangeLookIndex: (index: number) => void;
  onAddPiece: (variantId: string) => void;
  onAddFullLook: (lookId: string) => void;
  onInspectProduct?: (productId: string) => void;
}

export function LookbookStage({
  looks,
  activeLookIndex,
  onChangeLookIndex,
  onAddPiece,
  onAddFullLook,
  onInspectProduct,
}: LookbookStageProps) {
  const [mode, setMode] = useState<"browse" | "inspect">("browse");
  const [zoomed, setZoomed] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [highlightedPieceId, setHighlightedPieceId] = useState<string | null>(null);
  const [floatIndex, setFloatIndex] = useState(activeLookIndex);
  const floatRef = useRef(activeLookIndex);
  const targetRef = useRef(activeLookIndex);
  const stageRef = useRef<HTMLDivElement>(null);
  const [slotWidth, setSlotWidth] = useState(215);

  useEffect(() => {
    targetRef.current = activeLookIndex;
  }, [activeLookIndex]);

  useEffect(() => {
    const updateWidth = () => {
      const w = stageRef.current?.clientWidth ?? 960;
      setSlotWidth(Math.max(150, Math.min(235, w * 0.22)));
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Continuous spring-like rAF interpolation for optical blur/scale depth of field
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const diff = targetRef.current - floatRef.current;
      if (Math.abs(diff) > 0.001) {
        floatRef.current += diff * 0.14;
        setFloatIndex(floatRef.current);
      } else if (floatRef.current !== targetRef.current) {
        floatRef.current = targetRef.current;
        setFloatIndex(targetRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Optional auto-play cycle in browse mode
  useEffect(() => {
    if (!isAutoPlaying || mode !== "browse") return;
    const timer = setInterval(() => {
      onChangeLookIndex((activeLookIndex + 1) % looks.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [isAutoPlaying, mode, activeLookIndex, looks.length, onChangeLookIndex]);

  const activeLook = looks[activeLookIndex];
  if (!activeLook) return null;

  const handlePrev = () => {
    setIsAutoPlaying(false);
    onChangeLookIndex((activeLookIndex - 1 + looks.length) % looks.length);
  };

  const handleNext = () => {
    setIsAutoPlaying(false);
    onChangeLookIndex((activeLookIndex + 1) % looks.length);
  };

  return (
    <section
      aria-label="Try the Look interactive lookbook"
      className="relative isolate z-10 flex min-h-[100dvh] w-full flex-col bg-[#ECECEC] text-[#111111] lg:h-[100dvh] lg:flex-row lg:overflow-hidden"
    >
      {/* LEFT / MAIN STUDIO STAGE */}
      <div
        ref={stageRef}
        className="relative flex min-h-[66dvh] flex-1 flex-col justify-between overflow-hidden px-6 pb-7 pt-8 md:px-12 md:pt-11 lg:h-full"
      >
        {/* Top-left header swaps cleanly between Browse and Inspect mode */}
        <div className="relative z-20 flex items-start justify-between">
          <AnimatePresence mode="wait">
            {mode === "browse" ? (
              <motion.div
                key="browse-hdr"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="text-[2.1rem] font-normal tracking-[-0.035em] leading-[1.06] md:text-[2.75rem]">
                  Try the Look.
                </h1>
                <p className="mt-2 text-xs text-[#666666] md:text-[13px]">
                  Six looks, styled head to toe. Tap a pin to see the piece.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={`inspect-hdr-${activeLook.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <p className="font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                  LOOK 0{activeLook.lookNumber}
                </p>
                <h2 className="mt-1 text-2xl font-normal tracking-[-0.025em] md:text-[1.75rem]">
                  {activeLook.title}
                </h2>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Inspect mode top-right controls (Close X + Zoom) */}
          <AnimatePresence>
            {mode === "inspect" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMode("browse");
                    setZoomed(false);
                    setHighlightedPieceId(null);
                  }}
                  aria-label="Exit look inspect mode"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 bg-white/40 text-[#111111] backdrop-blur-sm transition hover:bg-black hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label="Toggle look zoom"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                    zoomed
                      ? "border-black bg-black text-white"
                      : "border-black/15 bg-white/40 text-[#111111] hover:border-black/40"
                  }`}
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Center Optical Depth-of-Field Model Stage */}
        <div className="relative my-auto flex h-[54dvh] w-full items-center justify-center lg:h-[66dvh]">
          {looks.map((look, idx) => {
            const delta = idx - floatIndex;
            const proj = computeModelProjection(delta, slotWidth);
            const isActive = idx === activeLookIndex;
            const hideInInspect = mode === "inspect" && !isActive;

            return (
              <div
                key={look.id}
                onClick={() => {
                  if (mode === "browse") {
                    if (isActive) {
                      setMode("inspect");
                      setIsAutoPlaying(false);
                    } else {
                      setIsAutoPlaying(false);
                      onChangeLookIndex(idx);
                    }
                  }
                }}
                style={{
                  transform: `translate3d(${
                    mode === "inspect" && isActive ? 0 : proj.translateX
                  }px, 0, 0) scale(${
                    mode === "inspect" && isActive
                      ? zoomed
                        ? 1.24
                        : 1.06
                      : proj.scale
                  })`,
                  filter:
                    mode === "inspect" && isActive
                      ? "blur(0px)"
                      : `blur(${proj.blurPx.toFixed(2)}px)`,
                  opacity: hideInInspect ? 0 : proj.opacity,
                  zIndex: proj.zIndex,
                  pointerEvents: hideInInspect ? "none" : "auto",
                }}
                className="absolute flex h-full w-[260px] cursor-pointer select-none items-center justify-center transition-[opacity] duration-300 ease-out md:w-[330px]"
              >
                <div className="relative h-full w-full">
                  <img
                    src={look.modelImgUrl}
                    alt={`Look 0${look.lookNumber} — ${look.title}`}
                    draggable={false}
                    className="h-full w-full object-contain"
                  />

                  {/* Hotspot Pins in Inspect Mode */}
                  {mode === "inspect" && isActive && (
                    <div className="pointer-events-none absolute inset-0">
                      {look.pieces.map((piece) => {
                        const isSelected = highlightedPieceId === piece.id;
                        return (
                          <button
                            key={piece.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setHighlightedPieceId(piece.id);
                              if (onInspectProduct) {
                                onInspectProduct(piece.product.id);
                              }
                            }}
                            style={{
                              left: `${piece.pinXPct}%`,
                              top: `${piece.pinYPct}%`,
                            }}
                            className={`hotspot-pin pointer-events-auto absolute flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-medium transition ${
                              isSelected
                                ? "border-black bg-black text-white scale-110"
                                : "border-black/25 bg-white/95 text-[#111111] shadow-md hover:scale-110"
                            }`}
                          >
                            {piece.sortOrder}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Floating Circular VIEW Trigger (Browse Mode) */}
          {mode === "browse" && (
            <button
              type="button"
              onClick={() => {
                setIsAutoPlaying(false);
                setMode("inspect");
              }}
              className="z-[120] ml-28 mt-14 flex h-[68px] w-[68px] items-center justify-center rounded-full border border-black/28 bg-[#ECECEC]/75 text-[10px] font-medium uppercase tracking-[0.22em] text-[#111111] backdrop-blur-[2px] transition duration-200 hover:scale-105 hover:border-black hover:bg-white md:ml-44"
            >
              VIEW
            </button>
          )}
        </div>

        {/* Bottom Scrubber (Browse Mode) or Instruction (Inspect Mode) */}
        <div className="relative z-20">
          {mode === "inspect" ? (
            <p className="text-center text-[10px] uppercase tracking-[0.22em] text-[#666666]">
              TAP A DOT TO SHOP THE PIECE
            </p>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous look"
                className="flex h-8 w-8 shrink-0 items-center justify-center text-neutral-700 transition hover:text-black"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              {/* 6-Look Segmented Timeline */}
              <div className="flex flex-1 items-start gap-2.5 md:gap-4">
                {looks.map((look, idx) => {
                  const active = idx === activeLookIndex;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() => {
                        setIsAutoPlaying(false);
                        onChangeLookIndex(idx);
                      }}
                      className={`group flex flex-col text-left transition-all duration-300 ${
                        active ? "flex-[2.6]" : "flex-1"
                      }`}
                    >
                      <div className="relative h-[1.5px] w-full bg-black/15">
                        {active && (
                          <motion.div
                            layoutId="look-active-bar"
                            className="absolute inset-0 bg-[#111111]"
                            transition={{
                              type: "spring",
                              stiffness: 340,
                              damping: 32,
                            }}
                          />
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-2 font-mono-tabular text-[10px] tracking-wider">
                        <span
                          className={
                            active
                              ? "font-medium text-[#111111]"
                              : "text-neutral-500 group-hover:text-neutral-800"
                          }
                        >
                          0{look.lookNumber}
                        </span>
                        {active && (
                          <span className="truncate font-sans text-[11px] font-normal tracking-normal text-[#111111]">
                            {look.title}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((p) => !p)}
                  aria-label={isAutoPlaying ? "Pause lookbook" : "Play lookbook"}
                  className="flex h-7 w-7 items-center justify-center text-neutral-700 transition hover:text-black"
                >
                  {isAutoPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next look"
                  className="flex h-8 w-8 items-center justify-center text-neutral-700 transition hover:text-black"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SIDEBAR: "In this look" Dynamic Drawer */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-t border-black/10 bg-[#ECECEC] lg:h-full lg:w-[360px] lg:border-l lg:border-t-0 xl:w-[395px]">
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <h2 className="text-[15px] font-normal tracking-tight">
            In this look
          </h2>
          <span className="font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[#666666]">
            {activeLook.pieces.length} PIECES
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeLook.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="flex-1 divide-y divide-black/10 overflow-y-auto px-6"
          >
            {activeLook.pieces.map((piece) => {
              const isHighlighted = highlightedPieceId === piece.id;
              const defaultVariant = piece.product.variants[0];
              return (
                <div
                  key={piece.id}
                  onMouseEnter={() => setHighlightedPieceId(piece.id)}
                  onMouseLeave={() => setHighlightedPieceId(null)}
                  onClick={() => {
                    if (onInspectProduct) {
                      onInspectProduct(piece.product.id);
                    }
                  }}
                  className={`group flex cursor-pointer items-center gap-4 py-5 transition ${
                    isHighlighted ? "bg-black/[0.03] -mx-3 px-3" : ""
                  }`}
                >
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center bg-[#E4E4E4]/70 p-2">
                    {piece.product.isNew && (
                      <span className="absolute left-0 top-0 bg-[#111111] px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-white">
                        NEW
                      </span>
                    )}
                    <span className="absolute right-1.5 top-1 font-mono-tabular text-[9px] text-neutral-500">
                      {piece.sortOrder}
                    </span>
                    <img
                      src={piece.product.cutoutUrl}
                      alt={piece.product.title}
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] uppercase tracking-[0.16em] text-[#777777]">
                      {piece.product.brand}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] font-medium text-[#111111]">
                      {piece.product.title}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xs text-[#444444]">
                      {formatPrice(piece.product.priceCents)}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Add ${piece.product.title} to bag`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (defaultVariant) {
                        onAddPiece(defaultVariant.id);
                      }
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center text-neutral-600 transition hover:bg-black hover:text-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Sticky Bundle Footer */}
        <div className="border-t border-black/10 px-6 py-5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[13px] font-normal text-[#111111]">
                Complete the look
              </p>
              <p className="mt-0.5 text-[11px] text-[#666666]">
                Bundle all {activeLook.pieces.length} and save 10%
              </p>
            </div>
            <div className="text-right font-mono-tabular">
              <span className="mr-2 text-[11px] text-neutral-400 line-through">
                {formatPrice(activeLook.originalTotalCents)}
              </span>
              <span className="text-sm font-medium text-[#111111]">
                {formatPrice(activeLook.bundleTotalCents)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAddFullLook(activeLook.id)}
            className="mt-4 flex w-full items-center justify-center gap-2.5 bg-[#0A0A0A] px-5 py-3.5 text-xs font-medium tracking-wide text-white transition hover:bg-neutral-800 active:scale-[0.99]"
          >
            <span>Add full look to bag</span>
            <span>→</span>
          </button>
        </div>
      </aside>
    </section>
  );
}
