import { useEffect, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

/** The longest step one frame may take, so a frame after a hitch doesn't jump. */
const MAX_FRAME_SECONDS = 0.05;

type FrameCallback = (timeSeconds: number, deltaSeconds: number) => void;

/**
 * Calls `onFrame` on every animation frame, but only while the target is on screen (or
 * about to be) and the tab is visible, so a scene nobody sees costs nothing.
 */
export function useVisibleAnimationLoop(
  targetRef: RefObject<Element | null>,
  onFrame: FrameCallback,
  isEnabled = true,
): void {
  const onFrameRef = useRef(onFrame);

  useLayoutEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  useEffect(() => {
    const target = targetRef.current;

    if (!target || !isEnabled) {
      return;
    }

    let frameId = 0;
    let isOnScreen = false;
    let lastFrameTime = 0;

    const tick = (now: number) => {
      const deltaSeconds = Math.min(MAX_FRAME_SECONDS, Math.max(0, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      onFrameRef.current(now / 1000, deltaSeconds);
      frameId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frameId === 0 && isOnScreen && !document.hidden) {
        lastFrameTime = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const onVisibilityChange = () => (document.hidden ? stop() : start());

    const visibility = new IntersectionObserver(
      (entries) => {
        isOnScreen = entries.some((entry) => entry.isIntersecting);
        return isOnScreen ? start() : stop();
      },
      { rootMargin: "120px 0px" },
    );

    visibility.observe(target);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [targetRef, isEnabled]);
}
