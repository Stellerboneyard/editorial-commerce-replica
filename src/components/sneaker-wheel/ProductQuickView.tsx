"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Maximize2, X } from "lucide-react";
import { formatPrice } from "@/lib/math/pricing";
import type { ProductDTO } from "@/lib/types/commerce";

interface ProductQuickViewProps {
  products: ProductDTO[];
  activeIndex: number;
  open: boolean;
  onClose: () => void;
  onSelectIndex: (idx: number) => void;
  onAddToBag: (variantId: string) => void;
}

const FABRIC_SPECS: Record<
  string,
  { composition: string; fit: string; origin: string; care: string }
> = {
  footwear: {
    composition: "Full-grain leather upper, molded EVA & encapsulated Air unit",
    fit: "True to EU sizing — structured heel counter",
    origin: "Engineered Studio Edition",
    care: "Spot clean with damp microfibre cloth",
  },
  outerwear: {
    composition: "540gsm heavyweight combed cotton / Italian merino-cotton knit",
    fit: "Boxy dropped-shoulder editorial block",
    origin: "Milled in Portugal & Northern Italy",
    care: "Cold hand wash or dry clean flat",
  },
  top: {
    composition: "310gsm organic double-jersey cotton with bound rib collar",
    fit: "Relaxed cropped architectural drape",
    origin: "Cut & sewn in Porto",
    care: "Machine wash cold inside-out",
  },
  bottom: {
    composition: "8-wale washed Japanese cotton corduroy, horn button fly",
    fit: "Wide-leg puddle hem with deep front pleats",
    origin: "Woven in Okayama",
    care: "Dry clean or cold delicate cycle",
  },
};

export function ProductQuickView({
  products,
  activeIndex,
  open,
  onClose,
  onSelectIndex,
  onAddToBag,
}: ProductQuickViewProps) {
  const [selectedSizeByProduct, setSelectedSizeByProduct] = useState<
    Record<string, string>
  >({});
  const [showFullDetails, setShowFullDetails] = useState(false);

  useEffect(() => {
    setShowFullDetails(false);
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const product = products[activeIndex];
  if (!product) return null;

  const selectedSize = selectedSizeByProduct[product.id] ?? null;
  const selectedVariant = product.variants.find(
    (v) => v.sizeLabel === selectedSize
  );
  const specs = FABRIC_SPECS[product.category] ?? FABRIC_SPECS.top;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[999] flex flex-col justify-between overflow-y-auto bg-[#ECECEC] px-6 py-7 text-[#111111] md:px-14 md:py-10"
        >
          {/* Top-right Close */}
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#666666]">
              {product.brand} · {product.category.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 text-xs font-medium tracking-wide text-neutral-700 transition hover:text-black"
            >
              <span>Close</span>
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Center 2-column closeup showcase */}
          <div className="mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 py-6 md:grid-cols-12">
            <div className="relative flex flex-col items-center justify-center md:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${product.id}-${showFullDetails ? "zoom" : "std"}`}
                  initial={{ opacity: 0, scale: 0.94, x: 14 }}
                  animate={{
                    opacity: 1,
                    scale: showFullDetails ? 1.12 : 1,
                    x: 0,
                  }}
                  exit={{ opacity: 0, scale: 0.94, x: -14 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex w-full max-w-[520px] flex-col items-center"
                >
                  <img
                    src={product.cutoutUrl}
                    alt={product.title}
                    className="max-h-[44dvh] w-full object-contain drop-shadow-[0_28px_24px_rgba(0,0,0,0.18)]"
                  />
                  <div className="mt-2 h-6 w-3/5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.22)_0%,transparent_72%)]" />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="md:col-span-5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                {product.brand}
              </p>
              <h2 className="mt-1 text-3xl font-bold uppercase tracking-[-0.025em] md:text-4xl">
                {product.title}
              </h2>
              <p className="mt-2 font-mono-tabular text-base text-[#222222]">
                {formatPrice(product.priceCents)}
              </p>

              <div className="mt-7">
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666]">
                  {product.category === "footwear" ? "SHOE SIZE" : "GARMENT SIZE"}
                </p>
                <div className="mt-2.5 grid grid-cols-4 gap-2">
                  {product.variants.map((v) => {
                    const active = selectedSize === v.sizeLabel;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() =>
                          setSelectedSizeByProduct((prev) => ({
                            ...prev,
                            [product.id]: v.sizeLabel,
                          }))
                        }
                        className={`h-10 border font-mono-tabular text-xs transition ${
                          active
                            ? "border-[#111111] bg-[#111111] font-medium text-white"
                            : "border-black/15 bg-transparent text-[#111111] hover:border-black"
                        }`}
                      >
                        {v.sizeLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={!selectedVariant}
                onClick={() => {
                  if (selectedVariant) {
                    onAddToBag(selectedVariant.id);
                  }
                }}
                className={`mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full text-xs font-medium tracking-wide text-white transition ${
                  selectedVariant
                    ? "bg-[#111111] hover:bg-neutral-800 active:scale-[0.99]"
                    : "cursor-not-allowed bg-[#6E7271]/90"
                }`}
              >
                {selectedVariant ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Add to bag — Size {selectedVariant.sizeLabel}</span>
                  </>
                ) : (
                  "Select a size"
                )}
              </button>

              <p className="mt-4 text-xs leading-relaxed text-neutral-700">
                {product.detailCopy}
              </p>

              <button
                type="button"
                onClick={() => setShowFullDetails((v) => !v)}
                className="mt-4 inline-flex items-center gap-1.5 border-b border-black pb-0.5 text-xs font-medium text-[#111111] transition hover:opacity-70"
              >
                <Maximize2 className="h-3 w-3" />
                <span>
                  {showFullDetails ? "Hide closeup specs" : "View full details →"}
                </span>
              </button>

              <AnimatePresence>
                {showFullDetails && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 space-y-2 border-t border-black/10 pt-4 text-[11px] text-neutral-700">
                      <div className="flex justify-between gap-4">
                        <span className="uppercase tracking-wider text-neutral-500">
                          Material
                        </span>
                        <span className="text-right">{specs.composition}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="uppercase tracking-wider text-neutral-500">
                          Silhouette
                        </span>
                        <span className="text-right">{specs.fit}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="uppercase tracking-wider text-neutral-500">
                          Origin
                        </span>
                        <span className="text-right">{specs.origin}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="uppercase tracking-wider text-neutral-500">
                          Care
                        </span>
                        <span className="text-right">{specs.care}</span>
                      </div>
                      {selectedVariant && (
                        <div className="flex justify-between gap-4 font-mono-tabular">
                          <span className="uppercase tracking-wider text-neutral-500">
                            SKU / Stock
                          </span>
                          <span>
                            {selectedVariant.sku} ({selectedVariant.stockQty} left)
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Thumbnail Strip + Counter */}
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 pt-4">
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {products.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectIndex(idx)}
                    title={item.title}
                    className={`flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border bg-[#E6E6E6] p-1.5 transition ${
                      isActive
                        ? "border-[#111111] ring-1 ring-[#111111]"
                        : "border-black/15 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={item.cutoutUrl}
                      alt={item.title}
                      className="h-full w-full object-contain"
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                aria-label="Previous item"
                onClick={() =>
                  onSelectIndex((activeIndex - 1 + products.length) % products.length)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/20 transition hover:bg-black hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono-tabular text-xs tracking-wider text-[#444444]">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(products.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label="Next item"
                onClick={() => onSelectIndex((activeIndex + 1) % products.length)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0A0A0A] text-white transition hover:bg-neutral-800"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
