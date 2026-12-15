import { useReducedMotion } from "framer-motion";

/** Whether the visitor asked for less motion, as a plain boolean from the first render on. */
export function usePrefersReducedMotion(): boolean {
  return useReducedMotion() === true;
}
