import { clamp } from "./math";

export interface Point {
  x: number;
  y: number;
}

/** An SVG path that visits every point with straight segments. */
export function polylineToPath(points: readonly Point[]): string {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" ");
}

function polylineLength(points: readonly Point[]): number {
  let length = 0;

  for (let index = 1; index < points.length; index += 1) {
    length += Math.hypot(
      points[index].x - points[index - 1].x,
      points[index].y - points[index - 1].y,
    );
  }

  return length;
}

/**
 * The point a given share of the way along a polyline, from 0 (first point) to 1 (last).
 * Packets use it to ride traces without asking the DOM for path geometry.
 */
export function pointAlongPolyline(points: readonly Point[], fraction: number): Point {
  let remaining = polylineLength(points) * clamp(fraction);

  for (let index = 1; index < points.length; index += 1) {
    const start = points[index - 1];
    const end = points[index];
    const segmentLength = Math.hypot(end.x - start.x, end.y - start.y);

    if (remaining <= segmentLength && segmentLength > 0) {
      const share = remaining / segmentLength;
      return { x: start.x + (end.x - start.x) * share, y: start.y + (end.y - start.y) * share };
    }

    remaining -= segmentLength;
  }

  return points[points.length - 1];
}
