/**
 * True 2:1 isometric projection utilities for Pipeline Kingdom (40x40 world grid).
 */

export const ISO_ORIGIN_X = 950;
export const ISO_ORIGIN_Y = 30;
export const TILE_W = 24;
export const TILE_H = 12;

export interface IsoPoint {
  x: number;
  y: number;
}

export function iso(gx: number, gy: number, elev = 0): IsoPoint {
  return {
    x: Number((ISO_ORIGIN_X + (gx - gy) * TILE_W).toFixed(1)),
    y: Number((ISO_ORIGIN_Y + (gx + gy) * TILE_H - elev).toFixed(1)),
  };
}

export function pts(points: IsoPoint[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(' ');
}

export function isoBoxFaces(
  gx: number,
  gy: number,
  dx: number,
  dy: number,
  h: number,
  z0 = 0
): {
  top: string;
  left: string;
  right: string;
  shadow: string;
} {
  const b1 = iso(gx + dx, gy, z0);
  const b2 = iso(gx + dx, gy + dy, z0);
  const b3 = iso(gx, gy + dy, z0);

  const t0 = iso(gx, gy, z0 + h);
  const t1 = iso(gx + dx, gy, z0 + h);
  const t2 = iso(gx + dx, gy + dy, z0 + h);
  const t3 = iso(gx, gy + dy, z0 + h);

  const sOff = Math.min(1.5, Math.max(0.35, h * 0.024));
  const s1 = iso(gx + dx + sOff, gy + sOff * 0.55, z0);
  const s2 = iso(gx + dx + sOff, gy + dy + sOff * 0.55, z0);
  const s3 = iso(gx + sOff * 0.4, gy + dy + sOff * 0.55, z0);

  return {
    top: pts([t0, t1, t2, t3]),
    left: pts([b3, b2, t2, t3]),
    right: pts([b1, b2, t2, t1]),
    shadow: pts([b1, s1, s2, s3, b3, b2]),
  };
}

export function isoPyramidFaces(
  gx: number,
  gy: number,
  dx: number,
  dy: number,
  peakH: number,
  z0: number
): {
  leftFace: string;
  rightFace: string;
  backLeftFace: string;
  backRightFace: string;
} {
  const c0 = iso(gx, gy, z0);
  const c1 = iso(gx + dx, gy, z0);
  const c2 = iso(gx + dx, gy + dy, z0);
  const c3 = iso(gx, gy + dy, z0);
  const apex = iso(gx + dx / 2, gy + dy / 2, z0 + peakH);

  return {
    leftFace: pts([c3, c2, apex]),
    rightFace: pts([c1, c2, apex]),
    backLeftFace: pts([c0, c3, apex]),
    backRightFace: pts([c0, c1, apex]),
  };
}

export function isoDiamond(gx: number, gy: number, dx: number, dy: number, z = 0): string {
  return pts([
    iso(gx, gy, z),
    iso(gx + dx, gy, z),
    iso(gx + dx, gy + dy, z),
    iso(gx, gy + dy, z),
  ]);
}
