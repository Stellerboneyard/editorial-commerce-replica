import fs from "node:fs";
import path from "node:path";
import {
  ALL_PRODUCTS,
  ANATOMY_MANIFEST,
  LOOKS_CATALOG,
  SHOE_PRODUCTS,
} from "@/lib/catalog";
import type {
  AnatomyManifestDTO,
  CartItemDTO,
  CartSummaryDTO,
  LookDTO,
  ProductDTO,
} from "@/lib/types/commerce";

export interface StoredCartEntry {
  variantId: string;
  quantity: number;
  bundleLookId: string | null;
}

const VARIANT_LOOKUP = new Map<
  string,
  { product: ProductDTO; sizeLabel: string }
>();

for (const product of ALL_PRODUCTS) {
  for (const variant of product.variants) {
    VARIANT_LOOKUP.set(variant.id, { product, sizeLabel: variant.sizeLabel });
  }
}

export function queryLooks(): LookDTO[] {
  return LOOKS_CATALOG;
}

export function queryFootwearWheel(): ProductDTO[] {
  return SHOE_PRODUCTS;
}

export function queryAllProducts(): ProductDTO[] {
  return ALL_PRODUCTS;
}

export function queryAnatomyManifest(): AnatomyManifestDTO {
  try {
    const metaPath = path.join(process.cwd(), "public", "frames", "meta.json");
    if (fs.existsSync(metaPath)) {
      const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
      if (typeof meta?.totalFrames === "number" && meta.totalFrames > 0) {
        return { ...ANATOMY_MANIFEST, totalFrames: meta.totalFrames };
      }
    }
  } catch {
    // fallback to static manifest totalFrames on edge/serverless
  }
  return ANATOMY_MANIFEST;
}

export function buildCartSummary(entries: StoredCartEntry[]): CartSummaryDTO {
  const items: CartItemDTO[] = [];

  for (const entry of entries) {
    const resolved = VARIANT_LOOKUP.get(entry.variantId);
    if (!resolved) continue;
    const { product, sizeLabel } = resolved;
    items.push({
      id: `${entry.variantId}::${entry.bundleLookId ?? "single"}`,
      variantId: entry.variantId,
      productId: product.id,
      title: product.title,
      brand: product.brand,
      sizeLabel,
      cutoutUrl: product.cutoutUrl,
      quantity: entry.quantity,
      unitPriceCents: product.priceCents,
      bundleLookId: entry.bundleLookId,
    });
  }

  const totalCount = items.reduce((s, i) => s + i.quantity, 0);
  const subtotalCents = items.reduce(
    (s, i) => s + i.unitPriceCents * i.quantity,
    0
  );
  const bundleBase = items
    .filter((i) => i.bundleLookId !== null)
    .reduce((s, i) => s + i.unitPriceCents * i.quantity, 0);
  const discountCents = Math.round(bundleBase * 0.1);

  return {
    items,
    totalCount,
    subtotalCents,
    discountCents,
    finalTotalCents: subtotalCents - discountCents,
  };
}

export function mutateCartEntries(
  current: StoredCartEntry[],
  mutation:
    | { action: "add_item"; variantId: string; quantity: number }
    | { action: "add_bundle"; lookId: string }
    | { action: "remove_item"; itemId: string }
): StoredCartEntry[] {
  const next = current.map((e) => ({ ...e }));

  if (mutation.action === "add_item") {
    if (!VARIANT_LOOKUP.has(mutation.variantId)) {
      throw new Error("Variant not found");
    }
    const existing = next.find(
      (e) => e.variantId === mutation.variantId && e.bundleLookId === null
    );
    if (existing) {
      existing.quantity += mutation.quantity;
    } else {
      next.push({
        variantId: mutation.variantId,
        quantity: mutation.quantity,
        bundleLookId: null,
      });
    }
    return next;
  }

  if (mutation.action === "add_bundle") {
    const look = LOOKS_CATALOG.find((l) => l.id === mutation.lookId);
    if (!look) throw new Error("Look not found");

    for (const piece of look.pieces) {
      const firstVariant = piece.product.variants.find((v) => v.stockQty > 0);
      if (!firstVariant) throw new Error("Bundle piece out of stock");
      const existing = next.find(
        (e) =>
          e.variantId === firstVariant.id && e.bundleLookId === mutation.lookId
      );
      if (existing) {
        existing.quantity += 1;
      } else {
        next.push({
          variantId: firstVariant.id,
          quantity: 1,
          bundleLookId: mutation.lookId,
        });
      }
    }
    return next;
  }

  return next.filter(
    (e) => `${e.variantId}::${e.bundleLookId ?? "single"}` !== mutation.itemId
  );
}

export function createFittingAppointment(input: {
  clientName: string;
  clientEmail: string;
  atelierCity: string;
  preferredDate: string;
  clothInterest?: string;
  notes?: string;
}) {
  const id = `fit-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  return {
    id,
    status: "confirmed",
    atelierCity: input.atelierCity,
    preferredDate: input.preferredDate,
    clothInterest: input.clothInterest ?? null,
    createdAt,
  };
}
