/**
 * Reads what the preview is actually playing, so the visuals can follow real music:
 * a frequency spectrum for the waveform and a bass-energy beat detector for the network.
 */
const FFT_SIZE = 1024;
const SPECTRUM_SMOOTHING = 0.72;

/** Bins 1 to 4 cover roughly 40 to 200 Hz at common sample rates: kick drums and bass. */
const BASS_BINS = { from: 1, to: 5 } as const;
/** Above about 13 kHz previews carry little but hiss, so the bars stop there. */
const HIGHEST_USEFUL_BIN = 300;

const BEAT_MINIMUM_ENERGY = 0.42;
const BEAT_RISE = 1.18;
const BEAT_COOLDOWN_MS = 260;
const ENERGY_MEMORY = 0.93;

export interface AudioGraph {
  context: AudioContext;
  gain: GainNode;
  analyser: AnalyserNode;
}

export interface AudioFrame {
  /** Raw analyser output, one byte (0 to 255) per frequency bin. */
  spectrum: Uint8Array<ArrayBuffer>;
  /** Low-end energy from 0 to 1. */
  bass: number;
  /** True on the frame a kick or bass hit lands. */
  isBeat: boolean;
}

/**
 * Routes the audio element through an analyser and a gain node (for soft fades).
 * The analyser sits before the gain, so fading the sound out never flattens the visuals early.
 */
export function connectAudioGraph(element: HTMLAudioElement): AudioGraph {
  const context = new AudioContext();
  const source = context.createMediaElementSource(element);
  const analyser = context.createAnalyser();
  const gain = context.createGain();

  analyser.fftSize = FFT_SIZE;
  analyser.smoothingTimeConstant = SPECTRUM_SMOOTHING;
  source.connect(analyser).connect(gain).connect(context.destination);

  return { context, gain, analyser };
}

function averageLevel(spectrum: Uint8Array, fromBin: number, toBin: number): number {
  let total = 0;

  for (let bin = fromBin; bin < toBin; bin += 1) {
    total += spectrum[bin];
  }

  return total / Math.max(toBin - fromBin, 1) / 255;
}

export function bassLevel(spectrum: Uint8Array): number {
  return averageLevel(spectrum, BASS_BINS.from, BASS_BINS.to);
}

/**
 * Remembers the recent bass energy and calls a beat when it jumps clearly above it,
 * at most about four times a second.
 */
export function createBeatDetector(): (bass: number, timeMs: number) => boolean {
  let recentEnergy = 0;
  let lastBeatTimeMs = Number.NEGATIVE_INFINITY;

  return (bass, timeMs) => {
    const isBeat =
      bass > BEAT_MINIMUM_ENERGY &&
      bass > recentEnergy * BEAT_RISE &&
      timeMs - lastBeatTimeMs > BEAT_COOLDOWN_MS;

    recentEnergy = recentEnergy * ENERGY_MEMORY + bass * (1 - ENERGY_MEMORY);

    if (isBeat) {
      lastBeatTimeMs = timeMs;
    }

    return isBeat;
  };
}

/**
 * Splits the spectrum into `bandCount` bands on a logarithmic scale, the way we hear pitch,
 * so low notes do not crowd into the first two bars. Returns a function that fills `levels`.
 */
export function createBandReader(
  bandCount: number,
): (spectrum: Uint8Array, levels: Float32Array) => void {
  const lowestBin = 2;
  const ratio = HIGHEST_USEFUL_BIN / lowestBin;
  const edges = Array.from({ length: bandCount + 1 }, (_, index) =>
    Math.round(lowestBin * ratio ** (index / bandCount)),
  );

  return (spectrum, levels) => {
    for (let band = 0; band < bandCount; band += 1) {
      const fromBin = edges[band];
      const toBin = Math.max(edges[band + 1], fromBin + 1);
      // Higher bands carry less energy in most mixes; a gentle tilt keeps the bars even.
      const tilt = 1 + (band / bandCount) * 0.7;
      levels[band] = Math.min(averageLevel(spectrum, fromBin, toBin) * tilt, 1);
    }
  };
}
