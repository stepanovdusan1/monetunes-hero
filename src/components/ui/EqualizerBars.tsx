import { useMemo, useRef } from "react";

import { useAudioFrames } from "../../audio/use-audio-preview";
import { createBandReader } from "../../audio/audio-analysis";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion";

const BAR_COUNT = 4;

interface EqualizerBarsProps {
  className?: string;
  /** Holds the fallback bounce still, for moments when nothing is playing or moving. */
  isPaused?: boolean;
}

/**
 * Four bars that jump with the music being played. Until real levels arrive (or when the
 * browser cannot analyse audio) they bounce on a CSS loop, so they never look frozen.
 */
export function EqualizerBars({ className = "", isPaused = false }: EqualizerBarsProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const readBands = useMemo(() => createBandReader(BAR_COUNT), []);
  const prefersReducedMotion = usePrefersReducedMotion();
  const levels = useMemo(() => new Float32Array(BAR_COUNT), []);

  useAudioFrames((frame) => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    if (!frame) {
      delete container.dataset.live;
      barRefs.current.forEach((bar) => bar?.style.removeProperty("transform"));
      return;
    }

    container.dataset.live = "true";
    readBands(frame.spectrum, levels);
    barRefs.current.forEach((bar, index) => {
      bar?.style.setProperty("transform", `scaleY(${0.2 + levels[index] * 0.8})`);
    });
  }, !prefersReducedMotion);

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`group/equalizer flex h-full items-end gap-[2px] ${className}`}
    >
      {Array.from({ length: BAR_COUNT }, (_, index) => (
        <span
          key={index}
          ref={(element) => {
            barRefs.current[index] = element;
          }}
          className={`h-full w-[3px] origin-bottom animate-equalizer rounded-full bg-current group-data-[live]/equalizer:animate-none ${isPaused ? "[animation-play-state:paused]" : ""}`}
          style={{ animationDelay: `${index * -0.21}s` }}
        />
      ))}
    </span>
  );
}
