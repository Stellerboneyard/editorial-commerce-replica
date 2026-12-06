import { computeBundleTotal } from "@/lib/math/pricing";
import type {
  AnatomyManifestDTO,
  LookDTO,
  ProductDTO,
  ScrollyChapterDTO,
} from "@/lib/types/commerce";

const RAW_SHOES: Array<Omit<ProductDTO, "variants"> & { wheelOrder: number }> = [
  {
    id: "prod-shoe-1",
    slug: "air-jordan-12-retro",
    brand: "NIKEY | PASSWORD |",
    title: "Air Jordan 12 Retro",
    category: "footwear",
    priceCents: 14900,
    isNew: true,
    cutoutUrl: "/assets/shoes/shoe-01-cutout.png",
    detailCopy:
      "Full-grain tumbled leather upper paired with visible Air cushioning and sculpted herringbone outsole.",
    wheelOrder: 1,
  },
  {
    id: "prod-shoe-2",
    slug: "luka-5",
    brand: "NIKEY | PASSWORD |",
    title: "Luka 5",
    category: "footwear",
    priceCents: 14900,
    isNew: false,
    cutoutUrl: "/assets/shoes/shoe-02-cutout.png",
    detailCopy:
      "IsoPlate chassis engineering with dual-density foam carrier built for lateral deceleration.",
    wheelOrder: 2,
  },
  {
    id: "prod-shoe-3",
    slug: "tatum-5-orbit",
    brand: "NIKEY | PASSWORD |",
    title: "Tatum 5 Orbit",
    category: "footwear",
    priceCents: 14900,
    isNew: true,
    cutoutUrl: "/assets/shoes/shoe-03-cutout.png",
    detailCopy:
      "Featherweight mesh containment cage over a full-length Air Strobel unit in tonal slate.",
    wheelOrder: 3,
  },
  {
    id: "prod-shoe-4",
    slug: "court-low-monochrome",
    brand: "NIKEY | PASSWORD |",
    title: "Air Jordan 12 Retro Low",
    category: "footwear",
    priceCents: 14900,
    isNew: false,
    cutoutUrl: "/assets/shoes/shoe-04-cutout.png",
    detailCopy:
      "Low-cut monochrome court silhouette with contrast nubuck heel counter and cupsole stitch.",
    wheelOrder: 4,
  },
  {
    id: "prod-shoe-5",
    slug: "tatum-5-stealth",
    brand: "NIKE",
    title: "Tatum 5 Orbit Stealth",
    category: "footwear",
    priceCents: 14900,
    isNew: false,
    cutoutUrl: "/assets/shoes/shoe-05-cutout.png",
    detailCopy:
      "Triple-black matte suede upper with tonal molded overlays and zero-contrast street finish.",
    wheelOrder: 5,
  },
  {
    id: "prod-shoe-6",
    slug: "jordan-retro-cobalt",
    brand: "NIKEY | PASSWORD |",
    title: "Air Jordan 12 Retro Blue",
    category: "footwear",
    priceCents: 14900,
    isNew: false,
    cutoutUrl: "/assets/shoes/shoe-06-cutout.png",
    detailCopy:
      "High-top full-grain leather with deep cobalt overlays and archival crisp white midsole.",
    wheelOrder: 6,
  },
  {
    id: "prod-shoe-7",
    slug: "studio-runner-bone",
    brand: "NIKE",
    title: "Studio Runner Bone",
    category: "footwear",
    priceCents: 14900,
    isNew: true,
    cutoutUrl: "/assets/shoes/shoe-07-cutout.png",
    detailCopy:
      "Organic bone mesh and olive suede overlays balanced atop sculpted EVA rebound geometry.",
    wheelOrder: 7,
  },
];

const RAW_APPAREL: Array<Omit<ProductDTO, "variants">> = [
  {
    id: "prod-hoodie-black",
    slug: "hoodie-black",
    brand: "NIKE",
    title: "Hoodie Black",
    category: "outerwear",
    priceCents: 19900,
    isNew: true,
    cutoutUrl: "/assets/garments/hoodie-black-cutout.png",
    detailCopy:
      "540gsm loopback French terry with dropped shoulders and tonal crest embroidery.",
  },
  {
    id: "prod-tshirt-black",
    slug: "tshirt-black",
    brand: "NIKE",
    title: "Tshirt",
    category: "top",
    priceCents: 19900,
    isNew: false,
    cutoutUrl: "/assets/garments/tshirt-black-cutout.png",
    detailCopy:
      "Boxy heavyweight 310gsm organic combed cotton jersey with structured rib collar.",
  },
  {
    id: "prod-knit-olive",
    slug: "sweatshirt-plus-olive",
    brand: "NIKE",
    title: "Sweatshirt Plus",
    category: "outerwear",
    priceCents: 19900,
    isNew: false,
    cutoutUrl: "/assets/garments/knit-olive-cutout.png",
    detailCopy:
      "Chunky 5-gauge Italian merino-cotton fisherman rib knit in deep forest olive.",
  },
  {
    id: "prod-trousers-brown",
    slug: "wide-corduroy-trousers",
    brand: "NIKE",
    title: "Wide Cord Trousers",
    category: "bottom",
    priceCents: 19900,
    isNew: false,
    cutoutUrl: "/assets/garments/trousers-brown-cutout.png",
    detailCopy:
      "8-wale washed espresso cotton corduroy cut in a relaxed puddle-hem silhouette.",
  },
];

function buildVariants(
  productId: string,
  slug: string,
  category: ProductDTO["category"]
) {
  const sizes =
    category === "footwear"
      ? ["40", "41", "42", "43", "44", "45", "46"]
      : ["S", "M", "L", "XL"];
  return sizes.map((sizeLabel) => ({
    id: `${productId}-sz-${sizeLabel}`,
    sizeLabel,
    sku: `${slug.toUpperCase()}-${sizeLabel}`,
    stockQty: sizeLabel === "46" ? 3 : 14,
  }));
}

export const SHOE_PRODUCTS: ProductDTO[] = RAW_SHOES.map((p) => ({
  id: p.id,
  slug: p.slug,
  brand: p.brand,
  title: p.title,
  category: p.category,
  priceCents: p.priceCents,
  isNew: p.isNew,
  cutoutUrl: p.cutoutUrl,
  detailCopy: p.detailCopy,
  variants: buildVariants(p.id, p.slug, p.category),
}));

export const ALL_PRODUCTS: ProductDTO[] = [
  ...SHOE_PRODUCTS,
  ...RAW_APPAREL.map((p) => ({
    ...p,
    variants: buildVariants(p.id, p.slug, p.category),
  })),
];

const PRODUCT_MAP = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));

const LOOK_DEFS = [
  {
    num: 1,
    title: "The City Edit",
    img: "/assets/looks/look-01.png",
    pieces: [
      { prod: "prod-shoe-3", x: 52, y: 88 },
      { prod: "prod-hoodie-black", x: 50, y: 36 },
      { prod: "prod-trousers-brown", x: 50, y: 63 },
    ],
  },
  {
    num: 2,
    title: "Gallery Opening",
    img: "/assets/looks/look-02.png",
    pieces: [
      { prod: "prod-shoe-1", x: 52, y: 89 },
      { prod: "prod-hoodie-black", x: 49, y: 36 },
      { prod: "prod-tshirt-black", x: 50, y: 58 },
    ],
  },
  {
    num: 3,
    title: "Gallery Opening",
    img: "/assets/looks/look-03.png",
    pieces: [
      { prod: "prod-knit-olive", x: 51, y: 37 },
      { prod: "prod-trousers-brown", x: 50, y: 62 },
      { prod: "prod-shoe-1", x: 49, y: 87 },
    ],
  },
  {
    num: 4,
    title: "Studio Day",
    img: "/assets/looks/look-04.png",
    pieces: [
      { prod: "prod-hoodie-black", x: 50, y: 37 },
      { prod: "prod-shoe-4", x: 52, y: 89 },
      { prod: "prod-tshirt-black", x: 49, y: 60 },
    ],
  },
  {
    num: 5,
    title: "Nocturne Cut",
    img: "/assets/looks/look-05.png",
    pieces: [
      { prod: "prod-knit-olive", x: 50, y: 37 },
      { prod: "prod-trousers-brown", x: 51, y: 63 },
      { prod: "prod-shoe-5", x: 50, y: 88 },
    ],
  },
  {
    num: 6,
    title: "Studio Day",
    img: "/assets/looks/look-06.png",
    pieces: [
      { prod: "prod-tshirt-black", x: 50, y: 38 },
      { prod: "prod-trousers-brown", x: 51, y: 63 },
      { prod: "prod-shoe-7", x: 50, y: 89 },
    ],
  },
];

export const LOOKS_CATALOG: LookDTO[] = LOOK_DEFS.map((l) => {
  const id = `look-0${l.num}`;
  const pieces = l.pieces.map((pc, idx) => ({
    id: `${id}-piece-${idx + 1}`,
    sortOrder: idx + 1,
    pinXPct: pc.x,
    pinYPct: pc.y,
    product: PRODUCT_MAP.get(pc.prod)!,
  }));
  const pricing = computeBundleTotal(
    pieces.map((pc) => pc.product.priceCents),
    1000
  );
  return {
    id,
    lookNumber: l.num,
    title: l.title,
    modelImgUrl: l.img,
    bundleDiscountBps: 1000,
    originalTotalCents: pricing.originalTotalCents,
    bundleTotalCents: pricing.bundleTotalCents,
    pieces,
  };
});

export const ANATOMY_CHAPTERS: ScrollyChapterDTO[] = [
  {
    id: "octaboot-ch-0",
    chapterNum: 0,
    eyebrow: "OCTABOOT · BESPOKE SINCE MCMXCV",
    headline: "The Anatomy of a Suit",
    bodyCopy: null,
    specLabel: null,
    specValue: null,
    align: "center",
    progressStart: 0.0,
    progressEnd: 0.07,
  },
  {
    id: "octaboot-ch-1",
    chapterNum: 1,
    eyebrow: "THE FOUNDATION",
    headline: "A Shirt of Pure Cotton",
    bodyCopy: null,
    specLabel: "CLOTH",
    specValue: "EGYPTIAN TWO-PLY POPLIN, 120S",
    align: "left",
    progressStart: 0.085,
    progressEnd: 0.2,
  },
  {
    id: "octaboot-ch-2",
    chapterNum: 2,
    eyebrow: "THE WAISTCOAT",
    headline: "Structure, Held Close",
    bodyCopy:
      "The waistcoat draws the line of the body inward. Five buttons, a silk-backed rear, and a tie cut on the bias so the knot falls true and never twists.",
    specLabel: "SILK",
    specValue: "MULBERRY, WOVEN IN COMO",
    align: "right",
    progressStart: 0.225,
    progressEnd: 0.34,
  },
  {
    id: "octaboot-ch-3",
    chapterNum: 3,
    eyebrow: "THE CANVAS",
    headline: "Built on Full Canvas",
    bodyCopy: null,
    specLabel: "CONSTRUCTION",
    specValue: "HAND-PADDED FULL CANVAS",
    align: "left",
    progressStart: 0.365,
    progressEnd: 0.48,
  },
  {
    id: "octaboot-ch-4",
    chapterNum: 4,
    eyebrow: "THE CUT",
    headline: "The Complete Silhouette",
    bodyCopy: null,
    specLabel: "CLOTH",
    specValue: "SUPER 150'S MERINO, 240G",
    align: "right",
    progressStart: 0.505,
    progressEnd: 0.62,
  },
  {
    id: "octaboot-ch-5",
    chapterNum: 5,
    eyebrow: "THE MAN",
    headline: "Made to Be Worn",
    bodyCopy: null,
    specLabel: "FIT",
    specValue: "INDIVIDUALLY MADE TO MEASURE",
    align: "left",
    progressStart: 0.645,
    progressEnd: 0.76,
  },
  {
    id: "octaboot-ch-6",
    chapterNum: 6,
    eyebrow: "THE PROCESSION",
    headline: "A Language of Colour",
    bodyCopy: null,
    specLabel: "PALETTE",
    specValue: "FOUR SIGNATURE TONES",
    align: "right",
    progressStart: 0.78,
    progressEnd: 0.88,
  },
  {
    id: "octaboot-ch-7",
    chapterNum: 7,
    eyebrow: "THE DETAIL",
    headline: "The Last Quarter-Inch",
    bodyCopy:
      "Functioning surgeon's cuffs. Horn buttons, each hand-shanked. Pick-stitching you will only ever find by touch.",
    specLabel: "FINISH",
    specValue: "WORKING SURGEON'S CUFFS",
    align: "left",
    progressStart: 0.895,
    progressEnd: 0.955,
  },
  {
    id: "octaboot-ch-8",
    chapterNum: 8,
    eyebrow: "THE HOUSE OF FASHION",
    headline: "Tailoring for the few.",
    bodyCopy:
      "Every Octaboot suit is cut to one man and one man only. Begin with a conversation, a measure, and a single bolt of cloth chosen for you alone.",
    specLabel: null,
    specValue: null,
    align: "center",
    progressStart: 0.96,
    progressEnd: 1.0,
  },
];

export const ANATOMY_MANIFEST: AnatomyManifestDTO = {
  experienceSlug: "octaboot-anatomy",
  totalFrames: 652,
  fps: 24,
  framePattern: "/frames/desktop/frame_{index}.webp",
  strideBootstrap: 8,
  chapters: ANATOMY_CHAPTERS,
};
