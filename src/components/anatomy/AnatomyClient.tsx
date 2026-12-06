"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import { DustParticleCanvas } from "@/components/anatomy/DustParticleCanvas";
import { FittingModal } from "@/components/anatomy/FittingModal";
import { ScrollyCanvasEngine } from "@/components/anatomy/ScrollyCanvasEngine";
import type { AnatomyManifestDTO, ScrollyChapterDTO } from "@/lib/types/commerce";

interface AnatomyClientProps {
  manifest: AnatomyManifestDTO;
}

function computeChapterOpacity(
  p: number,
  ch: ScrollyChapterDTO,
  isLast: boolean
): number {
  const fade = 0.028;
  if (p < ch.progressStart - fade || (!isLast && p > ch.progressEnd + fade)) {
    return 0;
  }
  if (p < ch.progressStart + fade) {
    return Math.max(0, Math.min(1, (p - (ch.progressStart - fade)) / (fade * 2)));
  }
  if (!isLast && p > ch.progressEnd - fade) {
    return Math.max(0, Math.min(1, (ch.progressEnd + fade - p) / (fade * 2)));
  }
  return 1;
}

export function AnatomyClient({ manifest }: AnatomyClientProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [scrollVel, setScrollVel] = useState(0);
  const [fittingOpen, setFittingOpen] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    let raf = 0;
    let lastScroll = window.scrollY;

    const updateProgress = () => {
      if (runwayRef.current) {
        const rect = runwayRef.current.getBoundingClientRect();
        const maxScroll = Math.max(1, runwayRef.current.offsetHeight - window.innerHeight);
        const current = Math.max(0, Math.min(maxScroll, -rect.top));
        const p = current / maxScroll;
        progressRef.current = p;
        setProgress(p);
      }
      const curY = window.scrollY;
      const v = Math.max(-30, Math.min(30, curY - lastScroll));
      lastScroll = curY;
      setScrollVel((prev) => prev * 0.76 + v * 0.32);
    };

    const loop = (time: number) => {
      lenis.raf(time);
      updateProgress();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  const activeChapter =
    manifest.chapters.find(
      (c) => progress >= c.progressStart - 0.02 && progress <= c.progressEnd + 0.02
    ) ?? manifest.chapters[0];

  const displayNum = activeChapter
    ? `0${Math.min(7, activeChapter.chapterNum)}`
    : "00";

  return (
    <div className="relative bg-[#03060C] text-[#F5F7FA]">
      {/* Subtle Top-Left Return Link to Experience A */}
      <div className="fixed left-6 top-5 z-40">
        <Link
          href="/"
          className="border border-white/20 bg-black/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-white/80 backdrop-blur-md transition hover:border-white hover:text-white"
        >
          ← Lookbook & Wheel
        </Link>
      </div>

      {/* 1200vh Scroll Runway for ultra-smooth 24fps Veo frame scrubbing */}
      <div ref={runwayRef} className="relative h-[1200vh] w-full">
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#03060C]">
          {/* Layer 1: Pre-Decoded Veo MP4 -> WebP Sequence Canvas */}
          <ScrollyCanvasEngine
            totalFrames={manifest.totalFrames}
            framePattern={manifest.framePattern}
            strideBootstrap={manifest.strideBootstrap}
            progressRef={progressRef}
          />

          {/* Subtle Atmospheric Gradient Vignette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(3,6,12,0.72)_100%)]" />

          {/* Layer 2: Ambient Dust Motes */}
          <DustParticleCanvas />

          {/* Layer 3: Synchronized Narrative Chapters (00 .. 08) */}
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 md:px-14">
            {manifest.chapters.map((ch, idx) => {
              const isLast = idx === manifest.chapters.length - 1;
              const opacity = computeChapterOpacity(progress, ch, isLast);
              if (opacity <= 0.01) return null;

              const translateY = (1 - opacity) * 14;

              if (ch.chapterNum === 0) {
                return (
                  <div
                    key={ch.id}
                    style={{
                      opacity,
                      transform: `translate3d(0, ${translateY}px, 0)`,
                    }}
                    className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
                  >
                    <p className="text-[10px] uppercase tracking-[0.32em] text-[#9FB0C7]">
                      {ch.eyebrow}
                    </p>
                    <h1 className="font-serif-editorial mt-4 max-w-xl text-5xl font-normal leading-[0.98] tracking-[-0.015em] text-white md:text-7xl">
                      The
                      <br />
                      Anatomy
                      <br />
                      of a Suit
                    </h1>
                  </div>
                );
              }

              if (isLast) {
                return (
                  <div
                    key={ch.id}
                    style={{
                      opacity,
                      transform: `translate3d(0, ${translateY}px, 0)`,
                    }}
                    className="pointer-events-auto absolute inset-0 flex flex-col justify-between bg-[#03060C]/70 px-8 pb-8 pt-20 backdrop-blur-[2px] md:px-16"
                  >
                    <div />
                    <div className="mx-auto flex max-w-lg flex-col items-center text-center">
                      <div className="mb-3 h-4 w-4 rotate-45 border border-white/50" />
                      <p className="text-[10px] uppercase tracking-[0.28em] text-[#8A96A8]">
                        {ch.eyebrow}
                      </p>
                      <div className="relative">
                        <h2
                          aria-hidden="true"
                          style={{
                            transform: `translate3d(0, ${scrollVel * 0.9}px, 0)`,
                            opacity: Math.min(0.28, Math.abs(scrollVel) * 0.03),
                          }}
                          className="font-serif-editorial pointer-events-none absolute inset-0 mt-3 text-5xl font-normal leading-[1.02] text-white blur-[0.5px] md:text-6xl"
                        >
                          {ch.headline}
                        </h2>
                        <h2 className="font-serif-editorial relative mt-3 text-5xl font-normal leading-[1.02] text-white md:text-6xl">
                          {ch.headline}
                        </h2>
                      </div>
                      <p className="mt-4 max-w-md text-xs leading-relaxed text-[#B8C2D0] md:text-[13px]">
                        {ch.bodyCopy}
                      </p>
                      <button
                        type="button"
                        onClick={() => setFittingOpen(true)}
                        className="mt-7 border border-white/60 px-7 py-3 text-[10px] font-medium uppercase tracking-[0.24em] text-white transition hover:bg-white hover:text-black"
                      >
                        BOOK A PRIVATE FITTING
                      </button>
                    </div>

                    {/* 3-Column Bespoke Atelier Footer */}
                    <footer className="w-full border-t border-white/10 pt-8">
                      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
                        <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.28em] text-white/90">
                          <span className="inline-block h-2 w-2 rotate-45 bg-white/80" />
                          <span>OCTABOOT</span>
                        </div>
                        <div className="grid grid-cols-3 gap-10 text-[11px] md:gap-16">
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.22em] text-[#6E7C90]">
                              ATELIER
                            </p>
                            <ul className="mt-2.5 space-y-1.5 text-[#B8C2D0]">
                              <li>The House</li>
                              <li>Full Canvas</li>
                              <li>The Cloth Library</li>
                            </ul>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.22em] text-[#6E7C90]">
                              WARDROBE
                            </p>
                            <ul className="mt-2.5 space-y-1.5 text-[#B8C2D0]">
                              <li>Suits</li>
                              <li>Shirting</li>
                              <li>Accessories</li>
                            </ul>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.22em] text-[#6E7C90]">
                              VISIT
                            </p>
                            <ul className="mt-2.5 space-y-1.5 text-[#B8C2D0]">
                              <li>Mayfair · London</li>
                              <li>
                                <button
                                  type="button"
                                  onClick={() => setFittingOpen(true)}
                                  className="underline-offset-4 hover:underline"
                                >
                                  By Appointment
                                </button>
                              </li>
                              <li>Contact</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      <div className="mt-6 border-t border-white/10 pt-4 text-[10px] tracking-wide text-[#6E7C90]">
                        © 2026 Octaboot Bespoke — Made by hand, for a lifetime.
                      </div>
                    </footer>
                  </div>
                );
              }

              const alignClasses =
                ch.align === "right"
                  ? "right-8 md:right-16 text-right items-end"
                  : "left-8 md:left-16 text-left items-start";

              return (
                <div
                  key={ch.id}
                  style={{
                    opacity,
                    transform: `translate3d(0, ${translateY}px, 0)`,
                  }}
                  className={`absolute top-1/2 flex max-w-sm -translate-y-1/2 flex-col ${alignClasses}`}
                >
                  <span className="font-serif-editorial text-xs italic text-[#8A96A8]">
                    0{ch.chapterNum}
                  </span>
                  <p className="mt-2 text-[10px] uppercase tracking-[0.24em] text-[#8A96A8]">
                    {ch.eyebrow}
                  </p>
                  <h2 className="font-serif-editorial mt-2 text-4xl font-normal leading-[1.04] tracking-[-0.01em] text-white md:text-[3.1rem]">
                    {ch.headline}
                  </h2>

                  {ch.bodyCopy && (
                    <p className="mt-3.5 text-xs leading-relaxed text-[#B8C2D0] md:text-[13px]">
                      {ch.bodyCopy}
                    </p>
                  )}

                  {ch.specLabel && ch.specValue && (
                    <div className="mt-5 w-full border-t border-white/15 pt-3 text-[9px] uppercase tracking-[0.2em]">
                      <span className="mr-3 text-[#6E7C90]">{ch.specLabel}</span>
                      <span className="text-[#C7D2E0]">{ch.specValue}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right-Edge Vertical Scroll Track HUD */}
          <div className="pointer-events-none absolute right-4 top-1/2 z-30 h-28 w-[2px] -translate-y-1/2 bg-white/15">
            <div
              style={{ top: `${progress * 78}%` }}
              className="absolute left-0 h-6 w-full bg-[#8CC2FF]"
            />
          </div>

          {/* Bottom Hairline Chapter Progress Bar & Index */}
          <div className="pointer-events-none absolute bottom-5 left-8 right-8 z-30 flex items-center gap-4">
            <div className="relative h-[1px] flex-1 bg-white/15">
              <div
                style={{ width: `${Math.max(4, progress * 100)}%` }}
                className="h-full bg-white/65"
              />
            </div>
            <span className="font-serif-editorial text-[11px] italic text-white/60">
              {displayNum}
            </span>
          </div>
        </div>
      </div>

      {/* Private Fitting Reservation Modal */}
      <FittingModal open={fittingOpen} onClose={() => setFittingOpen(false)} />
    </div>
  );
}
