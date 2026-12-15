import { useEffect } from "react";
import type { RefObject } from "react";

const FINE_POINTER_QUERY = "(pointer: fine)";

/**
 * Lets a glass surface's rim catch the light where the mouse is, through the --glare-x and
 * --glare-y custom properties. Touch screens keep the resting glare.
 */
export function usePointerGlare(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = ref.current;

    if (!element || !window.matchMedia(FINE_POINTER_QUERY).matches) {
      return;
    }

    const surface = element;
    let frame = 0;

    function followPointer(event: PointerEvent) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = surface.getBoundingClientRect();
        surface.style.setProperty("--glare-x", `${event.clientX - bounds.left}px`);
        surface.style.setProperty("--glare-y", `${event.clientY - bounds.top}px`);
      });
    }

    function rest() {
      cancelAnimationFrame(frame);
      surface.style.removeProperty("--glare-x");
      surface.style.removeProperty("--glare-y");
    }

    surface.addEventListener("pointermove", followPointer);
    surface.addEventListener("pointerleave", rest);

    return () => {
      cancelAnimationFrame(frame);
      surface.removeEventListener("pointermove", followPointer);
      surface.removeEventListener("pointerleave", rest);
    };
  }, [ref]);
}
