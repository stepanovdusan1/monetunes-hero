import { useMotionValue, useSpring, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import type { PointerEvent } from "react";

import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";
const MAX_TILT_DEGREES = 5;
const TILT_SPRING = { stiffness: 140, damping: 18, mass: 0.5 };

interface PointerTilt {
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
  handlePointerMove: (event: PointerEvent<HTMLElement>) => void;
  handlePointerLeave: () => void;
}

/** Leans an element toward a mouse pointer. Touch and reduced-motion users get a still card. */
export function usePointerTilt(): PointerTilt {
  const prefersReducedMotion = usePrefersReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [MAX_TILT_DEGREES, -MAX_TILT_DEGREES]),
    TILT_SPRING,
  );
  const rotateY = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-MAX_TILT_DEGREES, MAX_TILT_DEGREES]),
    TILT_SPRING,
  );

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (prefersReducedMotion || event.pointerType !== "mouse") {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return { rotateX, rotateY, handlePointerMove, handlePointerLeave };
}
