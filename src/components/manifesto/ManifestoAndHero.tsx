"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function ManifestoAndHero() {
  const [scrollEchoOffset, setScrollEchoOffset] = useState(0);

  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;

    const tick = () => {
      const y = window.scrollY;
      const vel = Math.max(-24, Math.min(24, y - lastY));
      lastY = y;
      setScrollEchoOffset((prev) => prev * 0.78 + vel * 0.35);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      {/* Editorial Statement ("OBSESSED.") with scroll-velocity optical echo */}
      <section className="relative flex min-h-[54dvh] flex-col items-center justify-center border-t border-black/10 bg-[#ECECEC] px-6 py-24 text-center text-[#111111]">
        <div className="relative inline-block">
          <h2
            aria-hidden="true"
            style={{
              transform: `translate3d(0, ${scrollEchoOffset * 1.4}px, 0)`,
              opacity: Math.min(0.22, Math.abs(scrollEchoOffset) * 0.03),
            }}
            className="pointer-events-none absolute inset-0 text-5xl font-black uppercase tracking-[-0.04em] text-[#111111] blur-[1px] md:text-6xl"
          >
            OBSESSED.
          </h2>
          <h2 className="relative text-5xl font-black uppercase tracking-[-0.04em] text-[#111111] md:text-6xl">
            OBSESSED.
          </h2>
        </div>

        <p className="mt-4 max-w-md text-xs leading-relaxed text-[#4A4A4A] md:text-[13px]">
          We make things that work better and last longer. Our products solve
          real problems with clean design and honest materials
        </p>
      </section>

      {/* Full-Bleed Dark Portrait Banner ("Lumina Slider") */}
      <section className="relative flex min-h-[88dvh] w-full items-end overflow-hidden bg-[#181B20] text-white">
        <img
          src="/assets/hero/lumina-hero.png"
          alt="Lumina Slider eyewear campaign"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        <div className="relative z-10 flex w-full flex-col justify-between gap-8 px-8 pb-14 pt-20 md:flex-row md:items-end md:px-14">
          <div>
            <h3 className="font-serif-editorial text-5xl font-normal tracking-[-0.015em] text-white md:text-7xl">
              Lumina Slider
            </h3>
            <p className="mt-2.5 text-xs tracking-wide text-white/80 md:text-sm">
              A soft, radiant light that illuminates the soul
            </p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="mt-6 inline-block border-b border-white/80 pb-1 text-[11px] font-medium uppercase tracking-[0.22em] text-white transition hover:border-white hover:opacity-75"
            >
              SHOP NOW
            </button>
          </div>

          {/* Seamless Cross-Experience Link to Experience B */}
          <Link
            href="/anatomy"
            className="inline-flex items-center gap-3 self-start border border-white/40 bg-black/35 px-6 py-3.5 text-[11px] uppercase tracking-[0.22em] text-white backdrop-blur-sm transition hover:border-white hover:bg-white hover:text-black md:self-end"
          >
            <span>Enter Octaboot Suit Anatomy</span>
            <span>→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
