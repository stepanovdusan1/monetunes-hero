import type { Point } from "../../lib/polyline";

/** The hero network's own coordinate space; the SVG and the HTML layers both scale from it. */
export const NETWORK_WIDTH = 600;
export const NETWORK_HEIGHT = 440;
export const NETWORK_CORE = { x: 300, y: 215, size: 140 } as const;
/** The orbit the societies ride, seen at an angle: wider than it is tall. */
export const NETWORK_ORBIT = { radiusX: 235, radiusY: 150 } as const;
export const NETWORK_NODE_DIAMETER = 92;
/** The first society sits at the upper left; each next one is a sixth of a turn clockwise,
 * so no society sits straight above or below the core. */
export const FIRST_NODE_ANGLE = 240;
export const NODE_ANGLE_STEP = 60;

export interface NetworkNodeLayout {
  position: Point;
  /** Societies at the back of the orbit look smaller, those at the front larger. */
  depthScale: number;
  /** A straight spoke from the society's centre to the core's; both cover its ends. */
  trace: readonly Point[];
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** A point on the tilted orbit at this angle. */
function pointOnOrbit(angle: number): Point {
  return {
    x: NETWORK_CORE.x + Math.cos(toRadians(angle)) * NETWORK_ORBIT.radiusX,
    y: NETWORK_CORE.y + Math.sin(toRadians(angle)) * NETWORK_ORBIT.radiusY,
  };
}

/**
 * Six societies around the core, in the order the scan visits them, clockwise: PRS, GEMA,
 * SACEM, ASCAP, JASRAC, then "200+" for everyone else, so the scan's beam travels round.
 */
export const networkNodes: readonly NetworkNodeLayout[] = Array.from({ length: 6 }, (_, index) => {
  const angle = FIRST_NODE_ANGLE + index * NODE_ANGLE_STEP;
  const position = pointOnOrbit(angle);

  return {
    position,
    depthScale: 0.98 + 0.12 * Math.sin(toRadians(angle)),
    trace: [position, { x: NETWORK_CORE.x, y: NETWORK_CORE.y }],
  };
});

/** Percent of the network box, for placing HTML over the SVG. */
export function toPercent(point: Point): { left: string; top: string } {
  return {
    left: `${(point.x / NETWORK_WIDTH) * 100}%`,
    top: `${(point.y / NETWORK_HEIGHT) * 100}%`,
  };
}
