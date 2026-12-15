import { approach } from "./math";
import { createRandomGenerator, hashString } from "./random";

/**
 * What moves the bars of the hero's sound wall: they breathe on their own, rise under the
 * pointer and carry waves along the row.
 */

/** Bars jump up quickly and settle slowly, like a level meter. */
const RISE_RATE = 18;
const FALL_RATE = 4.5;

/** Pixels from the pointer at which a bar has risen about a third as far as the bar under it. */
const POINTER_REACH_PX = 170;
/** How wide a travelling wave's crest is, in pixels. */
const WAVE_CREST_PX = 70;
/** How fast a wave travels along the row, in pixels per second. */
const WAVE_SPEED_PX = 900;
/** Seconds a wave takes to die away. */
const WAVE_LIFETIME_SECONDS = 1.6;

/** One step of a bar toward its level: quick on the way up, slow on the way down. */
export function approachLevel(current: number, target: number, deltaSeconds: number): number {
  return approach(current, target, target > current ? RISE_RATE : FALL_RATE, deltaSeconds);
}

/** Each bar's own resting height, so a quiet row reads like a skyline, not a comb. */
export function createBarCharacters(barCount: number): Float32Array<ArrayBuffer> {
  const random = createRandomGenerator(hashString("monetunes-sound-wall"));
  const characters = new Float32Array(barCount);

  for (let index = 0; index < barCount; index += 1) {
    characters[index] = 0.75 + random() * 0.5;
  }

  return characters;
}

/** A row breathing on its own: three slow swells at different speeds, like ambient music. */
export function ambientLevel(index: number, timeSeconds: number): number {
  const swell =
    0.2 +
    0.12 * Math.sin(timeSeconds * 0.9 + index * 0.21) +
    0.08 * Math.sin(timeSeconds * 1.7 + index * 0.53) +
    0.06 * Math.sin(timeSeconds * 0.37 + index * 0.09);

  return Math.max(swell, 0.05);
}

/** How much a bar rises for a pointer this many pixels away along the row. */
export function pointerLift(distancePx: number): number {
  return Math.exp(-((distancePx / POINTER_REACH_PX) ** 2));
}

/** How much a wave lifts a bar this far from the wave's origin, this long after it set off. */
function waveLift(distancePx: number, ageSeconds: number): number {
  if (ageSeconds < 0 || ageSeconds > WAVE_LIFETIME_SECONDS) {
    return 0;
  }

  const crest = ageSeconds * WAVE_SPEED_PX;
  const fade = 1 - ageSeconds / WAVE_LIFETIME_SECONDS;

  return Math.exp(-(((distancePx - crest) / WAVE_CREST_PX) ** 2)) * fade * fade;
}

interface Wave {
  originX: number;
  startSeconds: number;
  strength: number;
}

/** The waves travelling along a row, each one gone once it has died away. */
export class TravellingWaves {
  private waves: Wave[] = [];

  /** Sends a wave both ways from this point along the row. */
  send(originX: number, strength = 1): void {
    this.waves.push({ originX, strength, startSeconds: performance.now() / 1000 });
  }

  /** How much all the waves together lift a bar at this point. */
  liftAt(x: number, timeSeconds: number): number {
    return this.waves.reduce(
      (total, { originX, startSeconds, strength }) =>
        total + strength * waveLift(Math.abs(x - originX), timeSeconds - startSeconds),
      0,
    );
  }

  forgetFaded(timeSeconds: number): void {
    this.waves = this.waves.filter(
      (wave) => timeSeconds - wave.startSeconds <= WAVE_LIFETIME_SECONDS,
    );
  }
}
