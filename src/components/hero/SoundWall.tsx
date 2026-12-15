import { useEffect, useRef } from "react";

import { useAudioFrames } from "../../audio/use-audio-preview";
import { useMediaQuery } from "../../hooks/use-media-query";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion";
import { useVisibleAnimationLoop } from "../../hooks/use-visible-animation-loop";
import { createTokenReader } from "../../lib/design-tokens";
import { heroPulse } from "../../lib/pulses";
import { SoundWallRenderer } from "../../lib/sound-wall/renderer";

const WIDE_SCREEN_QUERY = "(min-width: 64rem)";
const FINE_POINTER_QUERY = "(pointer: fine)";
/** The data attribute on the network's core, where waves set off from. */
const WAVE_ORIGIN_SELECTOR = "[data-network-core]";
/** Where waves set off from while there is no core on the page, as a share of the width. */
const FALLBACK_WAVE_ORIGIN = 0.75;

/**
 * The hero's backdrop as a wall of sound: thin bars that breathe on their own, rise under the
 * pointer, carry a wave out of the network with every match, and turn into a live spectrum
 * while a song preview plays. Drawn on a canvas, only while the hero is on screen.
 */
export function SoundWall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<SoundWallRenderer | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isWide = useMediaQuery(WIDE_SCREEN_QUERY);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const readToken = createTokenReader(canvas);
    const renderer = new SoundWallRenderer(canvas, {
      bar: readToken("--color-ink"),
      heat: readToken("--color-brand"),
    });
    const resizing = new ResizeObserver(() => {
      renderer.resize({
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        pixelRatio: window.devicePixelRatio || 1,
        isWide,
      });
      // Settled at once: the first frame is already a wall, and the only one with less motion.
      renderer.render(
        prefersReducedMotion ? 0 : performance.now() / 1000,
        Number.POSITIVE_INFINITY,
      );
    });

    rendererRef.current = renderer;
    resizing.observe(canvas);

    return () => {
      resizing.disconnect();
      rendererRef.current = null;
    };
  }, [isWide, prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || prefersReducedMotion) {
      return;
    }

    const followPointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      const isInside = event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      rendererRef.current?.setPointer(isInside ? event.clientX - bounds.left : null);
    };

    const stopListening = heroPulse.listen((strength) => {
      const bounds = canvas.getBoundingClientRect();
      const core = document.querySelector(WAVE_ORIGIN_SELECTOR)?.getBoundingClientRect();
      const originX = core
        ? core.left + core.width / 2 - bounds.left
        : bounds.width * FALLBACK_WAVE_ORIGIN;
      rendererRef.current?.sendWave(originX, strength);
    });

    if (window.matchMedia(FINE_POINTER_QUERY).matches) {
      window.addEventListener("pointermove", followPointer, { passive: true });
    }

    return () => {
      stopListening();
      window.removeEventListener("pointermove", followPointer);
    };
  }, [prefersReducedMotion]);

  // The music feeds the wall: the spectrum lifts the bars, each beat lights a flash.
  useAudioFrames((frame) => {
    rendererRef.current?.setSpectrum(frame?.spectrum ?? null);

    if (frame?.isBeat) {
      rendererRef.current?.flashBeat();
    }
  }, !prefersReducedMotion);

  useVisibleAnimationLoop(
    canvasRef,
    (timeSeconds, deltaSeconds) => rendererRef.current?.render(timeSeconds, deltaSeconds),
    !prefersReducedMotion,
  );

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full"
    />
  );
}
