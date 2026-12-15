import { m } from "framer-motion";

import { polylineToPath } from "../../lib/polyline";
import type { Point } from "../../lib/polyline";

interface NetworkTraceProps {
  trace: readonly Point[];
  isLit: boolean;
  drawSeconds: number;
  /** Offsets the idle pulse, so the traces do not all breathe in step. */
  idlePulseOffsetSeconds: number;
  hasIdlePulse: boolean;
}

/**
 * One copper trace from a society to the core: a dim base, a red line that draws itself
 * toward the core while that society is scanned, and a faint pulse that keeps the map alive.
 */
export function NetworkTrace({
  trace,
  isLit,
  drawSeconds,
  idlePulseOffsetSeconds,
  hasIdlePulse,
}: NetworkTraceProps) {
  const path = polylineToPath(trace);
  const drawTransition = { duration: drawSeconds, ease: "easeInOut" } as const;

  return (
    <g fill="none">
      <path d={path} strokeWidth={1.5} className="stroke-line-strong" />
      <m.path
        d={path}
        strokeWidth={9}
        strokeLinejoin="round"
        className="stroke-brand/20"
        initial={false}
        animate={{ pathLength: isLit ? 1 : 0, opacity: isLit ? 1 : 0 }}
        transition={drawTransition}
      />
      <m.path
        d={path}
        strokeWidth={2}
        strokeLinejoin="round"
        className="stroke-brand"
        initial={false}
        animate={{ pathLength: isLit ? 1 : 0, opacity: isLit ? 1 : 0 }}
        transition={drawTransition}
      />
      {hasIdlePulse && (
        <circle r={2.5} className="fill-ink/45">
          {/* A negative begin starts the pulse mid-route, so it never sits at the SVG origin. */}
          <animateMotion
            path={path}
            dur="4.6s"
            begin={`-${idlePulseOffsetSeconds}s`}
            repeatCount="indefinite"
          />
        </circle>
      )}
    </g>
  );
}
