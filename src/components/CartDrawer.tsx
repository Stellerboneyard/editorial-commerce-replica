"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { formatPrice } from "@/lib/math/pricing";
import type { CartSummaryDTO } from "@/lib/types/commerce";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartSummaryDTO;
  onRemoveItem: (itemId: string) => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  onRemoveItem,
}: CartDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[998] bg-black/35 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed right-0 top-0 z-[999] flex h-full w-full max-w-md flex-col border-l border-black/10 bg-[#F4F4F4] text-[#111111] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4" />
                <span className="text-sm font-medium tracking-tight">
                  Your Bag
                </span>
                <span className="font-mono-tabular text-[11px] uppercase tracking-widest text-neutral-500">
                  ({cart.totalCount})
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 transition hover:bg-black hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-black/10 px-6">
              {cart.items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="text-sm text-neutral-600">Your bag is empty.</p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Tap any piece or bundle a full look to save 10%.
                  </p>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 py-4"
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-[#EAEAEA] p-1.5">
                      <img
                        src={item.cutoutUrl}
                        alt={item.title}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-[0.14em] text-neutral-500">
                          {item.brand}
                        </span>
                        {item.bundleLookId && (
                          <span className="bg-neutral-900 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-white">
                            Look Bundle -10%
                          </span>
                        )}
                      </div>
                      <p className="truncate text-sm font-medium">
                        {item.title}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-xs text-neutral-500">
                        Size {item.sizeLabel} · Qty {item.quantity} ·{" "}
                        {formatPrice(item.unitPriceCents * item.quantity)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="p-2 text-neutral-400 transition hover:text-neutral-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-black/10 bg-white/60 px-6 py-5">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-neutral-500">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatPrice(cart.subtotalCents)}
                  </span>
                </div>
                {cart.discountCents > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Complete the Look (10% Bundle Savings)</span>
                    <span className="tabular-nums">
                      -{formatPrice(cart.discountCents)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 text-sm font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatPrice(cart.finalTotalCents)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={cart.items.length === 0}
                onClick={onClose}
                className="mt-4 flex w-full items-center justify-between bg-[#0A0A0A] px-5 py-3.5 text-xs font-medium tracking-wide text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-400"
              >
                <span>Proceed to Checkout</span>
                <span>→</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
