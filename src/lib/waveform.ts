import { createRandomGenerator, hashString } from "./random";

/**
 * Bar heights between 0.18 and 1 that read like a song's loudness:
 * random peaks, smoothed so neighbouring bars rise and fall together.
 */
export function createWaveform(seedText: string, barCount: number): number[] {
  const random = createRandomGenerator(hashString(seedText));
  const rawHeights = Array.from({ length: barCount }, () => random());

  return rawHeights.map((height, index) => {
    const previousHeight = rawHeights[index - 1] ?? height;
    const nextHeight = rawHeights[index + 1] ?? height;
    const smoothedHeight = (previousHeight + height * 2 + nextHeight) / 4;

    return 0.18 + smoothedHeight * 0.82;
  });
}
