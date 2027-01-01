import type {
  SeatMapPoint,
  SeatMapPrimitiveShape,
  SeatMapShape,
} from '@/types/ticket';

export function formatSvgPoints(points: SeatMapPoint[]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

export function isValidPrimitiveShape(
  shape?: SeatMapPrimitiveShape | null,
): shape is SeatMapPrimitiveShape {
  if (!shape) return false;
  if (shape.type === 'polygon') return shape.points.length >= 3;
  if (shape.type === 'rect') return shape.width > 0 && shape.height > 0;
  if (shape.type === 'ellipse') return shape.rx > 0 && shape.ry > 0;
  return false;
}

export function getSeatMapPrimitives(
  shape?: SeatMapShape | null,
): SeatMapPrimitiveShape[] {
  if (!shape) return [];
  if (shape.type === 'group') {
    return shape.shapes.filter((item) => isValidPrimitiveShape(item));
  }
  return isValidPrimitiveShape(shape) ? [shape] : [];
}

export function isValidSeatMapShape(
  shape?: SeatMapShape | null,
): shape is SeatMapShape {
  return getSeatMapPrimitives(shape).length > 0;
}

export function shapeBounds(
  shape: SeatMapPrimitiveShape,
): [number, number, number, number] {
  if (shape.type === 'rect') {
    return [shape.x, shape.y, shape.x + shape.width, shape.y + shape.height];
  }
  if (shape.type === 'ellipse') {
    return [
      shape.cx - shape.rx,
      shape.cy - shape.ry,
      shape.cx + shape.rx,
      shape.cy + shape.ry,
    ];
  }
  let minX = 100;
  let minY = 100;
  let maxX = 0;
  let maxY = 0;
  for (const [x, y] of shape.points) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return [minX, minY, maxX, maxY];
}

export function getPrimitiveArea(shape: SeatMapPrimitiveShape): number {
  if (shape.type === 'rect') return shape.width * shape.height;
  if (shape.type === 'ellipse') return Math.PI * shape.rx * shape.ry;
  const [minX, minY, maxX, maxY] = shapeBounds(shape);
  return Math.max(0, (maxX - minX) * (maxY - minY));
}

export function computePrimitiveCenter(
  shape: SeatMapPrimitiveShape,
): SeatMapPoint {
  if (shape.type === 'rect') {
    return [shape.x + shape.width / 2, shape.y + shape.height / 2];
  }
  if (shape.type === 'ellipse') {
    return [shape.cx, shape.cy];
  }
  if (shape.points.length === 0) return [50, 50];
  const [minX, minY, maxX, maxY] = shapeBounds(shape);
  return [(minX + maxX) / 2, (minY + maxY) / 2];
}

export function computeShapeCenter(shape: SeatMapShape): SeatMapPoint {
  const primitives = getSeatMapPrimitives(shape);
  if (primitives.length === 0) return [50, 50];
  let best = primitives[0];
  let bestArea = getPrimitiveArea(best);
  for (let i = 1; i < primitives.length; i++) {
    const area = getPrimitiveArea(primitives[i]);
    if (area > bestArea) {
      best = primitives[i];
      bestArea = area;
    }
  }
  return computePrimitiveCenter(best);
}

export function isPointInPrimitiveShape(
  point: SeatMapPoint,
  shape: SeatMapPrimitiveShape,
): boolean {
  const [px, py] = point;
  if (shape.type === 'rect') {
    return (
      px >= shape.x &&
      px <= shape.x + shape.width &&
      py >= shape.y &&
      py <= shape.y + shape.height
    );
  }
  if (shape.type === 'ellipse') {
    if (shape.rx <= 0 || shape.ry <= 0) return false;
    const dx = (px - shape.cx) / shape.rx;
    const dy = (py - shape.cy) / shape.ry;
    return dx * dx + dy * dy <= 1;
  }
  const pts = shape.points;
  if (pts.length < 3) return false;
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const intersect =
      yi > py !== yj > py &&
      px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isNearlySameShape(
  a: SeatMapPrimitiveShape,
  b: SeatMapPrimitiveShape,
): boolean {
  const ba = shapeBounds(a);
  const bb = shapeBounds(b);
  return (
    Math.abs(ba[0] - bb[0]) < 2 &&
    Math.abs(ba[1] - bb[1]) < 2 &&
    Math.abs(ba[2] - bb[2]) < 2 &&
    Math.abs(ba[3] - bb[3]) < 2
  );
}

export function clonePrimitive(
  shape: SeatMapPrimitiveShape,
): SeatMapPrimitiveShape {
  if (shape.type === 'polygon') {
    return {
      type: 'polygon',
      points: shape.points.map(([x, y]) => [x, y]),
      color: shape.color,
    };
  }
  return { ...shape };
}

export function toPayloadShape(
  draft: { color: string; shapes: SeatMapPrimitiveShape[] } | undefined,
): SeatMapShape | null {
  if (!draft || draft.shapes.length === 0) return null;
  if (draft.shapes.length === 1) {
    return { ...draft.shapes[0], color: draft.color };
  }
  return {
    type: 'group',
    color: draft.color,
    shapes: draft.shapes.map((shape) => ({ ...shape, color: draft.color })),
  };
}
