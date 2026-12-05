"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import { ShoppingBag } from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";
import { LookbookStage } from "@/components/lookbook/LookbookStage";
import { ManifestoAndHero } from "@/components/manifesto/ManifestoAndHero";
import { OrbitalWheelStage } from "@/components/sneaker-wheel/OrbitalWheelStage";
import { ProductQuickView } from "@/components/sneaker-wheel/ProductQuickView";
import type {
  CartSummaryDTO,
  LookDTO,
  ProductDTO,
} from "@/lib/types/commerce";

interface ExperienceAClientProps {
  initialLooks: LookDTO[];
  initialShoes: ProductDTO[];
  allProducts: ProductDTO[];
  initialCart: CartSummaryDTO;
}

export function ExperienceAClient({
  initialLooks,
  initialShoes,
  allProducts,
  initialCart,
}: ExperienceAClientProps) {
  const [activeLookIndex, setActiveLookIndex] = useState(2); // Starts on Look 03 Gallery Opening
  const [activeShoeIndex, setActiveShoeIndex] = useState(1); // Starts on Luka 5 (02 / 07)
  const [quickViewIndex, setQuickViewIndex] = useState(1);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [cart, setCart] = useState<CartSummaryDTO>(initialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  }, []);

  const handleAddPiece = useCallback(
    async (variantId: string) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "add_item", variantId, quantity: 1 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to add piece");
        setCart(data.cart);
        showToast("Added piece to bag");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not add piece");
      }
    },
    [showToast]
  );

  const handleAddFullLook = useCallback(
    async (lookId: string) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "add_bundle", lookId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to bundle look");
        setCart(data.cart);
        setCartOpen(true);
        showToast("Full look bundled — 10% savings applied");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Bundle failed");
      }
    },
    [showToast]
  );

  const handleRemoveItem = useCallback(async (itemId: string) => {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove_item", itemId }),
    });
    const data = await res.json();
    if (res.ok) setCart(data.cart);
  }, []);

  const handleInspectProduct = useCallback(
    (productId: string) => {
      const idx = allProducts.findIndex((p) => p.id === productId);
      if (idx !== -1) {
        setQuickViewIndex(idx);
        setQuickViewOpen(true);
      }
    },
    [allProducts]
  );

  return (
    <div className="relative min-h-screen bg-[#ECECEC] text-[#111111]">
      {/* Subtle Top-Center Floating Switcher & Bag Trigger */}
      <div className="pointer-events-none fixed right-6 top-4 z-40 flex items-center gap-2.5 lg:right-[410px]">
        <Link
          href="/anatomy"
          className="pointer-events-auto border border-black/15 bg-white/75 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#111111] backdrop-blur-md transition hover:border-black hover:bg-[#111111] hover:text-white"
        >
          Octaboot Anatomy ↗
        </Link>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="pointer-events-auto flex items-center gap-1.5 border border-black/15 bg-white/75 px-3 py-1.5 font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[#111111] backdrop-blur-md transition hover:border-black hover:bg-[#111111] hover:text-white"
        >
          <ShoppingBag className="h-3 w-3" />
          <span>Bag ({cart.totalCount})</span>
        </button>
      </div>

      {/* Section 1: Try the Look */}
      <LookbookStage
        looks={initialLooks}
        activeLookIndex={activeLookIndex}
        onChangeLookIndex={setActiveLookIndex}
        onAddPiece={handleAddPiece}
        onAddFullLook={handleAddFullLook}
        onInspectProduct={handleInspectProduct}
      />

      {/* Section 2: Orbital Sneaker Wheel */}
      <OrbitalWheelStage
        products={initialShoes}
        looks={initialLooks}
        activeLookIndex={activeLookIndex}
        onChangeLookIndex={setActiveLookIndex}
        onAddFullLook={handleAddFullLook}
        onOpenQuickView={(idx) => {
          setActiveShoeIndex(idx);
          const shoe = initialShoes[idx];
          const qIdx = shoe
            ? allProducts.findIndex((p) => p.id === shoe.id)
            : -1;
          setQuickViewIndex(qIdx !== -1 ? qIdx : 0);
          setQuickViewOpen(true);
        }}
        onAddToBag={handleAddPiece}
        activeShoeIndex={activeShoeIndex}
        onChangeShoeIndex={setActiveShoeIndex}
      />

      {/* Section 3: OBSESSED. & Lumina Slider Hero */}
      <ManifestoAndHero />

      {/* Product Quick View Modal (Supports ALL Apparel & Footwear Items) */}
      <ProductQuickView
        products={allProducts}
        activeIndex={quickViewIndex}
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        onSelectIndex={setQuickViewIndex}
        onAddToBag={(variantId) => {
          handleAddPiece(variantId);
          setCartOpen(true);
        }}
      />

      {/* Slide-over Bag Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onRemoveItem={handleRemoveItem}
      />

      {/* Floating Feedback Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 bg-[#0A0A0A] px-5 py-2.5 text-xs tracking-wide text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
