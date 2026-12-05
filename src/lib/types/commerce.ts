export interface ProductVariantDTO {
  id: string;
  sizeLabel: string;
  sku: string;
  stockQty: number;
}

export interface ProductDTO {
  id: string;
  slug: string;
  brand: string;
  title: string;
  category: "footwear" | "outerwear" | "top" | "bottom";
  priceCents: number;
  isNew: boolean;
  cutoutUrl: string;
  detailCopy: string;
  variants: ProductVariantDTO[];
}

export interface LookPieceDTO {
  id: string;
  sortOrder: number;
  pinXPct: number;
  pinYPct: number;
  product: ProductDTO;
}

export interface LookDTO {
  id: string;
  lookNumber: number;
  title: string;
  modelImgUrl: string;
  bundleDiscountBps: number;
  originalTotalCents: number;
  bundleTotalCents: number;
  pieces: LookPieceDTO[];
}

export interface CartItemDTO {
  id: string;
  variantId: string;
  productId: string;
  title: string;
  brand: string;
  sizeLabel: string;
  cutoutUrl: string;
  quantity: number;
  unitPriceCents: number;
  bundleLookId: string | null;
}

export interface CartSummaryDTO {
  items: CartItemDTO[];
  totalCount: number;
  subtotalCents: number;
  discountCents: number;
  finalTotalCents: number;
}

export interface ScrollyChapterDTO {
  id: string;
  chapterNum: number;
  eyebrow: string;
  headline: string;
  bodyCopy: string | null;
  specLabel: string | null;
  specValue: string | null;
  align: "center" | "left" | "right";
  progressStart: number;
  progressEnd: number;
}

export interface AnatomyManifestDTO {
  experienceSlug: string;
  totalFrames: number;
  fps: number;
  framePattern: string;
  strideBootstrap: number;
  chapters: ScrollyChapterDTO[];
}
