export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function computeBundleTotal(
  piecePricesCents: number[],
  discountBps: number
): { originalTotalCents: number; bundleTotalCents: number; savingsCents: number } {
  const originalTotalCents = piecePricesCents.reduce((sum, p) => sum + p, 0);
  const savingsCents = Math.round((originalTotalCents * discountBps) / 10000);
  const bundleTotalCents = originalTotalCents - savingsCents;
  return { originalTotalCents, bundleTotalCents, savingsCents };
}
