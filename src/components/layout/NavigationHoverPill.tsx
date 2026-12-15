import { m } from "framer-motion";

import { landingSpring } from "../../lib/motion";

/** Breathing room on each side of the link the pill sits under. */
const PILL_INSET = 14;

export interface PillTarget {
  left: number;
  width: number;
  isVisible: boolean;
  /** Set when the pill appears, so it fades in where it is instead of sliding from afar. */
  isJump: boolean;
}

interface NavigationHoverPillProps {
  target: PillTarget;
}

/** A soft light pill that glides from link to link under the mouse. */
export function NavigationHoverPill({ target }: NavigationHoverPillProps) {
  return (
    <m.span
      aria-hidden="true"
      initial={false}
      animate={{
        x: target.left - PILL_INSET,
        width: target.width + PILL_INSET * 2,
        opacity: target.isVisible ? 1 : 0,
      }}
      transition={
        target.isJump
          ? { x: { duration: 0 }, width: { duration: 0 }, opacity: { duration: 0.2 } }
          : landingSpring
      }
      className="pointer-events-none absolute inset-y-0 left-0 -my-1 rounded-full bg-ink/8 shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]"
    />
  );
}
