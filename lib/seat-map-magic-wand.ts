import type { SeatMapPoint } from '@/types/ticket';

export const SEAT_MAP_MAX_POLYGON_POINTS = 40;
const MAX_RASTER_WIDTH = 420;
const MIN_FILLED_PIXELS = 15;
const MAX_RAW_FLOOD_RATIO = 0.45;
const MAX_SOLID_AREA_RATIO = 0.55;
const MAX_EDGE_TOUCH_BG_RATIO = 0.25;

export type MagicWandResult =
  | { ok: true; points: SeatMapPoint[] }
  | { ok: false; reason: 'too_small' | 'too_large' | 'no_contour' };

export interface SeatMapRasterData {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export async function loadSeatMapCanvasData(
  imageUrl: string,
): Promise<{ ok: true; raster: SeatMapRasterData } | { ok: false; corsBlocked: boolean }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || img.width;
        const naturalH = img.naturalHeight || img.height;
        if (naturalW <= 0 || naturalH <= 0) {
          resolve({ ok: false, corsBlocked: false });
          return;
        }
        const scale = Math.min(1, MAX_RASTER_WIDTH / naturalW);
        const width = Math.max(1, Math.round(naturalW * scale));
        const height = Math.max(1, Math.round(naturalH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ ok: false, corsBlocked: false });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        resolve({
          ok: true,
          raster: { width, height, data: imageData.data },
        });
      } catch {
        resolve({ ok: false, corsBlocked: true });
      }
    };
    img.onerror = () => {
      resolve({ ok: false, corsBlocked: true });
    };
    img.src = imageUrl;
  });
}

function colorDistanceSq(
  data: Uint8ClampedArray,
  idx: number,
  sr: number,
  sg: number,
  sb: number,
): number {
  const dr = data[idx] - sr;
  const dg = data[idx + 1] - sg;
  const db = data[idx + 2] - sb;
  return dr * dr + dg * dg + db * db;
}

function perpendicularDistance(
  p: SeatMapPoint,
  a: SeatMapPoint,
  b: SeatMapPoint,
): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return Math.hypot(p[0] - a[0], p[1] - a[1]);
  }
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function rdpOpen(points: SeatMapPoint[], epsilon: number): SeatMapPoint[] {
  if (points.length <= 2) return points;
  let maxDist = -1;
  let maxIdx = 0;
  const start = points[0];
  const end = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicularDistance(points[i], start, end);
    if (d > maxDist) {
      maxDist = d;
      maxIdx = i;
    }
  }

  if (maxDist > epsilon) {
    const left = rdpOpen(points.slice(0, maxIdx + 1), epsilon);
    const right = rdpOpen(points.slice(maxIdx), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [start, end];
}

function simplifyClosedLoop(
  contour: SeatMapPoint[],
  maxPoints: number,
): SeatMapPoint[] {
  if (contour.length <= maxPoints) return contour;

  // Split closed ring at point farthest from contour[0]
  let farIdx = 1;
  let farDist = -1;
  for (let i = 1; i < contour.length; i++) {
    const d = Math.hypot(
      contour[i][0] - contour[0][0],
      contour[i][1] - contour[0][1],
    );
    if (d > farDist) {
      farDist = d;
      farIdx = i;
    }
  }

  const firstHalf = contour.slice(0, farIdx + 1);
  const secondHalf = [...contour.slice(farIdx), contour[0]];

  const epsilons = [0.8, 1.2, 1.7, 2.3, 3.1, 4.2, 5.6, 7.5, 10, 14];
  for (const eps of epsilons) {
    const s1 = rdpOpen(firstHalf, eps);
    const s2 = rdpOpen(secondHalf, eps);
    const merged = [...s1.slice(0, -1), ...s2.slice(0, -1)];
    if (merged.length >= 3 && merged.length <= maxPoints) {
      return merged;
    }
  }

  // Fallback: evenly sample points around the contour
  const step = contour.length / Math.min(maxPoints, 36);
  const sampled: SeatMapPoint[] = [];
  for (let i = 0; i < Math.min(maxPoints, 36); i++) {
    sampled.push(contour[Math.floor(i * step)]);
  }
  return sampled;
}

const MOORE_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
];

function traceOuterContour(
  solid: Uint8Array,
  pw: number,
  ph: number,
): SeatMapPoint[] {
  let startX = -1;
  let startY = -1;
  outer: for (let y = 1; y < ph - 1; y++) {
    for (let x = 1; x < pw - 1; x++) {
      if (solid[y * pw + x] === 1) {
        startX = x;
        startY = y;
        break outer;
      }
    }
  }
  if (startX === -1) return [];

  const points: SeatMapPoint[] = [[startX - 1, startY - 1]];
  let cx = startX;
  let cy = startY;
  let backIdx = 0; // Start searching from West neighbor (-1, 0)
  const maxSteps = pw * ph * 2;

  for (let step = 0; step < maxSteps; step++) {
    let found = false;
    for (let k = 0; k < 8; k++) {
      const idx = (backIdx + k) % 8;
      const [dx, dy] = MOORE_OFFSETS[idx];
      const nx = cx + dx;
      const ny = cy + dy;
      if (solid[ny * pw + nx] === 1) {
        if (nx === startX && ny === startY && step > 1) {
          return points;
        }
        points.push([nx - 1, ny - 1]);
        // New backtrack direction points back toward the previous empty neighbor
        const emptyIdx = (idx + 7) % 8;
        const [ex, ey] = MOORE_OFFSETS[emptyIdx];
        const rx = cx + ex - nx;
        const ry = cy + ey - ny;
        const mapped = MOORE_OFFSETS.findIndex(
          ([ox, oy]) => ox === rx && oy === ry,
        );
        backIdx = mapped >= 0 ? mapped : (idx + 5) % 8;
        cx = nx;
        cy = ny;
        found = true;
        break;
      }
    }
    if (!found) break;
  }

  return points;
}

export function traceMagicWandPolygon(
  raster: SeatMapRasterData,
  seedXPercent: number,
  seedYPercent: number,
  tolerance: number,
): MagicWandResult {
  const { width, height, data } = raster;
  const totalPixels = width * height;
  const sx = Math.min(
    width - 1,
    Math.max(0, Math.floor((seedXPercent / 100) * width)),
  );
  const sy = Math.min(
    height - 1,
    Math.max(0, Math.floor((seedYPercent / 100) * height)),
  );

  const seedOffset = (sy * width + sx) * 4;
  const sr = data[seedOffset];
  const sg = data[seedOffset + 1];
  const sb = data[seedOffset + 2];
  // Scale RGB distance threshold (~sqrt(3) factor)
  const thresholdSq = tolerance * tolerance * 3;

  const pw = width + 2;
  const ph = height + 2;
  const mask = new Uint8Array(pw * ph);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;
  let touchesTop = false;
  let touchesBottom = false;
  let touchesLeft = false;
  let touchesRight = false;

  mask[(sy + 1) * pw + (sx + 1)] = 1;
  queue[tail++] = sy * width + sx;

  while (head < tail) {
    const pos = queue[head++];
    const x = pos % width;
    const y = (pos - x) / width;

    if (y === 0) touchesTop = true;
    if (y === height - 1) touchesBottom = true;
    if (x === 0) touchesLeft = true;
    if (x === width - 1) touchesRight = true;

    const neighbors: Array<[number, number]> = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ];

    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const pIdx = (ny + 1) * pw + (nx + 1);
      if (mask[pIdx] === 1) continue;
      const dIdx = (ny * width + nx) * 4;
      if (data[dIdx + 3] < 20) continue; // Ignore transparent background
      if (colorDistanceSq(data, dIdx, sr, sg, sb) <= thresholdSq) {
        mask[pIdx] = 1;
        queue[tail++] = ny * width + nx;
      }
    }
  }

  if (tail < MIN_FILLED_PIXELS) {
    return { ok: false, reason: 'too_small' };
  }

  if (tail / totalPixels > MAX_RAW_FLOOD_RATIO) {
    return { ok: false, reason: 'too_large' };
  }

  // Mark exterior pixels by flooding from (0, 0) on padded grid -> fills inner text/holes automatically
  const exterior = new Uint8Array(pw * ph);
  const extQueue = new Int32Array(pw * ph);
  let eHead = 0;
  let eTail = 0;
  exterior[0] = 1;
  extQueue[eTail++] = 0;

  while (eHead < eTail) {
    const pIdx = extQueue[eHead++];
    const x = pIdx % pw;
    const y = (pIdx - x) / pw;

    if (x > 0) {
      const ni = pIdx - 1;
      if (mask[ni] === 0 && exterior[ni] === 0) {
        exterior[ni] = 1;
        extQueue[eTail++] = ni;
      }
    }
    if (x < pw - 1) {
      const ni = pIdx + 1;
      if (mask[ni] === 0 && exterior[ni] === 0) {
        exterior[ni] = 1;
        extQueue[eTail++] = ni;
      }
    }
    if (y > 0) {
      const ni = pIdx - pw;
      if (mask[ni] === 0 && exterior[ni] === 0) {
        exterior[ni] = 1;
        extQueue[eTail++] = ni;
      }
    }
    if (y < ph - 1) {
      const ni = pIdx + pw;
      if (mask[ni] === 0 && exterior[ni] === 0) {
        exterior[ni] = 1;
        extQueue[eTail++] = ni;
      }
    }
  }

  const solid = new Uint8Array(pw * ph);
  let solidPixels = 0;
  for (let i = 0; i < solid.length; i++) {
    if (exterior[i] === 0) {
      solid[i] = 1;
      solidPixels += 1;
    }
  }

  const solidRatio = solidPixels / totalPixels;
  const touchesAllEdges =
    touchesTop && touchesBottom && touchesLeft && touchesRight;
  if (
    solidRatio > MAX_SOLID_AREA_RATIO ||
    (touchesAllEdges && solidRatio > MAX_EDGE_TOUCH_BG_RATIO)
  ) {
    return { ok: false, reason: 'too_large' };
  }

  // Dilate 1px (8-neighbor) so anti-aliased JPEG/PNG edges are covered cleanly
  const dilated = new Uint8Array(pw * ph);
  for (let y = 1; y < ph - 1; y++) {
    for (let x = 1; x < pw - 1; x++) {
      const idx = y * pw + x;
      if (
        solid[idx] === 1 ||
        solid[idx - 1] === 1 ||
        solid[idx + 1] === 1 ||
        solid[idx - pw] === 1 ||
        solid[idx + pw] === 1 ||
        solid[idx - pw - 1] === 1 ||
        solid[idx - pw + 1] === 1 ||
        solid[idx + pw - 1] === 1 ||
        solid[idx + pw + 1] === 1
      ) {
        dilated[idx] = 1;
      }
    }
  }

  const contourPx = traceOuterContour(dilated, pw, ph);
  if (contourPx.length < 3) {
    return { ok: false, reason: 'no_contour' };
  }

  const simplifiedPx = simplifyClosedLoop(
    contourPx,
    SEAT_MAP_MAX_POLYGON_POINTS,
  );
  if (simplifiedPx.length < 3) {
    return { ok: false, reason: 'no_contour' };
  }

  return {
    ok: true,
    points: simplifiedPx.map(([px, py]) => [
      Number(Math.min(100, Math.max(0, ((px + 0.5) / width) * 100)).toFixed(2)),
      Number(Math.min(100, Math.max(0, ((py + 0.5) / height) * 100)).toFixed(2)),
    ]),
  };
}
