import type { Transition } from "framer-motion";

/** Mirrors --ease-out-expo in global.css, so CSS and Framer Motion move alike. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const revealTransition: Transition = {
  duration: 0.9,
  ease: EASE_OUT_EXPO,
};

export const swapTransition: Transition = {
  duration: 0.45,
  ease: EASE_OUT_EXPO,
};

/** A firm spring with no wobble, for things that land in place, like a record sleeve. */
export const landingSpring: Transition = {
  type: "spring",
  stiffness: 240,
  damping: 28,
  mass: 0.9,
};

/**
 * One record change in the hero player, shared by the sleeve, the text, the waveform and the
 * play button: everything old clears away together, then everything new lands together.
 */
export const recordChange = {
  /** Disc back into the sleeve, text and waveform out. */
  clearSeconds: 0.28,
  /** When the new sleeve, text and waveform arrive, counted from the start of the change. */
  arriveSeconds: 0.55,
} as const;
