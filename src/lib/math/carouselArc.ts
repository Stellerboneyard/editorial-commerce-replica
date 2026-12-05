export interface ModelProjection {
  translateX: number;
  scale: number;
  blurPx: number;
  opacity: number;
  zIndex: number;
}

/**
 * Optical shallow-depth-of-field projection for the 6-model studio lookbook carousel.
 */
export function computeModelProjection(
  signedDelta: number,
  slotWidthPx: number
): ModelProjection {
  const absDelta = Math.abs(signedDelta);
  const clampedCurvature = Math.min(absDelta, 2.2);
  const translateX = signedDelta * slotWidthPx * (1 - 0.085 * clampedCurvature);
  const scale = Math.max(0.68, 1 - 0.125 * absDelta);
  const blurPx = absDelta < 0.06 ? 0 : Math.min(8, 2.7 * Math.pow(absDelta, 1.15));
  const opacity = Math.max(0.24, 1 - 0.22 * absDelta);
  const zIndex = 100 - Math.round(absDelta * 12);

  return { translateX, scale, blurPx, opacity, zIndex };
}

export interface ShoeProjection {
  x: number;
  y: number;
  scale: number;
  rotateDeg: number;
  blurPx: number;
  opacity: number;
  zIndex: number;
}

/**
 * Parametric diagonal-curved 3D orbital projection for the 7-sneaker showcase.
 */
export function computeShoeProjection(
  delta: number,
  viewportW: number,
  viewportH: number
): ShoeProjection {
  const absDelta = Math.abs(delta);
  const x =
    delta * (viewportW * 0.195) +
    Math.pow(absDelta, 1.32) * Math.sign(delta) * 20;
  const y =
    -delta * (viewportH * 0.165) + Math.pow(delta, 2) * (viewportH * 0.028);

  const scale = Math.max(0.22, 1.0 - absDelta * 0.265 + (delta < 0 ? 0.02 : 0));
  const rotateDeg = -delta * 4.2;
  const blurPx = absDelta < 0.06 ? 0 : Math.min(4.5, absDelta * 1.25);
  const opacity = Math.max(0, 1 - Math.pow(absDelta / 3.2, 1.85));
  const zIndex = 50 - Math.round(absDelta * 10);

  return { x, y, scale, rotateDeg, blurPx, opacity, zIndex };
}
