import { AnimatePresence, m } from "framer-motion";

import { EASE_OUT_EXPO } from "../../lib/motion";
import { NETWORK_CORE, NETWORK_ORBIT } from "./network-geometry";

/** How far a ring of sound spreads past the orbit before it is gone. */
const RING_REACH = 1.45;
const RING_SECONDS = 1.3;
const ORBIT_ASPECT = NETWORK_ORBIT.radiusY / NETWORK_ORBIT.radiusX;

export interface SoundRing {
  id: number;
  /** From 0 to 1: a full match rings out strongest. */
  strength: number;
}

interface SoundRingsProps {
  rings: readonly SoundRing[];
  onRingDone: (id: number) => void;
}

/**
 * The core as a speaker: each match and each bass hit sends a ring out across the orbit,
 * flattened to the orbit's own angle so it reads as travelling over the same plane.
 */
export function SoundRings({ rings, onRingDone }: SoundRingsProps) {
  const startRadius = NETWORK_CORE.size / 2;
  const endRadius = NETWORK_ORBIT.radiusX * RING_REACH;

  return (
    <g fill="none">
      <AnimatePresence>
        {rings.map((ring) => (
          <m.ellipse
            key={ring.id}
            cx={NETWORK_CORE.x}
            cy={NETWORK_CORE.y}
            className="stroke-brand"
            initial={{
              rx: startRadius,
              ry: startRadius * ORBIT_ASPECT,
              opacity: ring.strength,
              strokeWidth: 3,
            }}
            animate={{
              rx: endRadius,
              ry: endRadius * ORBIT_ASPECT,
              opacity: 0,
              strokeWidth: 0.5,
            }}
            transition={{ duration: RING_SECONDS, ease: EASE_OUT_EXPO }}
            onAnimationComplete={() => onRingDone(ring.id)}
          />
        ))}
      </AnimatePresence>
    </g>
  );
}
