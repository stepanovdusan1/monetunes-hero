import { AnimatePresence, m } from "framer-motion";
import { useMemo, useRef } from "react";
import type { RefObject } from "react";

import { createBandReader } from "../../audio/audio-analysis";
import { useAudioFrames, useAudioPreview } from "../../audio/use-audio-preview";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion";
import { recordChange } from "../../lib/motion";
import { createWaveform } from "../../lib/waveform";

const BARS_PER_CHAPTER = 11;
/** Each bar starts its rise a moment after its left neighbour, so a new record sweeps in. */
const BAR_RISE_STAGGER_SECONDS = 0.011;
/** The old waveform squashes flat first; the new one rises as its sleeve lands. */
const BAR_RISE_DELAY_SECONDS = recordChange.arriveSeconds - recordChange.clearSeconds;

type BarRefs = RefObject<(HTMLSpanElement | null)[]>;

interface WaveformProps {
  seed: string;
  /** The waveform splits into this many equal chapters, one per society scanned. */
  chapterCount: number;
  /** Changes with every new scan, so the bars rise and the fill starts again from empty. */
  scanId: number;
  /** How far the scan has got, from 0 to 1. */
  progress: number;
  /** Time to reach `progress`, so the fill keeps moving between scan steps. */
  durationMs: number;
  /** True while this record's preview plays: the bars dance and the fill tracks playback. */
  isLive: boolean;
}

interface WaveformBarsProps {
  heights: number[];
  className: string;
  barRefs: BarRefs;
}

function isChapterStart(index: number): boolean {
  return index > 0 && index % BARS_PER_CHAPTER === 0;
}

function WaveformBars({ heights, className, barRefs }: WaveformBarsProps) {
  return (
    <div className="flex h-full items-center gap-[3px]">
      {heights.map((height, index) => (
        <span
          key={index}
          ref={(element) => {
            barRefs.current[index] = element;
          }}
          className={`w-full animate-bar-rise rounded-full ${isChapterStart(index) ? "ml-[7px]" : ""} ${className}`}
          style={{
            height: `${height * 100}%`,
            animationDelay: `${BAR_RISE_DELAY_SECONDS + index * BAR_RISE_STAGGER_SECONDS}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * A record's waveform, in one chapter per society. During a scan it fills with brand red
 * as the societies are checked, in step with the network above;
 * while its preview plays, every bar follows the real spectrum and the fill shows playback.
 */
export function Waveform({
  seed,
  chapterCount,
  scanId,
  progress,
  durationMs,
  isLive,
}: WaveformProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { readProgress } = useAudioPreview();
  const barCount = chapterCount * BARS_PER_CHAPTER;
  const heights = useMemo(() => createWaveform(seed, barCount), [seed, barCount]);
  const readBands = useMemo(() => createBandReader(barCount), [barCount]);
  const levels = useMemo(() => new Float32Array(barCount), [barCount]);
  const baseBarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const playedBarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const playedLayerRef = useRef<HTMLDivElement>(null);

  useAudioFrames((frame) => {
    const bars = [baseBarRefs.current, playedBarRefs.current];

    if (!frame) {
      bars.flat().forEach((bar) => bar?.style.removeProperty("transform"));
      return;
    }

    readBands(frame.spectrum, levels);

    heights.forEach((height, index) => {
      // Never taller than the waveform itself, never flat enough to vanish.
      const scale = Math.min(0.16 + levels[index] * 1.15, 1 / height);
      bars.forEach((layer) => layer[index]?.style.setProperty("transform", `scaleY(${scale})`));
    });

    playedLayerRef.current?.style.setProperty(
      "clip-path",
      `inset(0% ${100 - readProgress() * 100}% 0% 0%)`,
    );
  }, isLive && !prefersReducedMotion);

  return (
    <div aria-hidden="true" className="relative h-11 sm:h-12">
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={scanId}
          className="absolute inset-0"
          exit={{ scaleY: 0, opacity: 0 }}
          transition={{ duration: recordChange.clearSeconds, ease: "easeIn" }}
        >
          <WaveformBars heights={heights} className="bg-line-strong" barRefs={baseBarRefs} />

          {isLive ? (
            <div
              ref={playedLayerRef}
              className="absolute inset-0"
              style={{ clipPath: "inset(0% 100% 0% 0%)" }}
            >
              <WaveformBars heights={heights} className="bg-brand" barRefs={playedBarRefs} />
            </div>
          ) : (
            <m.div
              className="absolute inset-0"
              initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
              animate={{ clipPath: `inset(0% ${100 - progress * 100}% 0% 0%)` }}
              transition={{ duration: durationMs / 1000, ease: "linear" }}
            >
              <WaveformBars heights={heights} className="bg-brand" barRefs={playedBarRefs} />
            </m.div>
          )}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
