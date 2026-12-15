import { createBandReader } from "../../audio/audio-analysis";
import {
  TravellingWaves,
  ambientLevel,
  approachLevel,
  createBarCharacters,
  pointerLift,
} from "../level-bars";
import { mix, smoothStep, within } from "../math";

const BAR_WIDTH_PX = 3;
/** One bar every this many pixels: denser on wide screens, airier on phones. */
const WIDE_BAR_STEP_PX = 8;
const NARROW_BAR_STEP_PX = 11;
const MIN_BAR_HEIGHT_PX = 2;
/** The tallest a bar may stand, as a share of the wall's height. */
const TALLEST_BAR_SHARE = 0.6;
/** Loud moments may push a bar a little past its tallest, so peaks still read as peaks. */
const MAX_LEVEL = 1.1;
/** How fast a beat's flash across the whole wall dies away, per second. */
const BEAT_FADE_RATE = 6;
/** Below this much heat a bar's red is too faint to be worth drawing. */
const VISIBLE_HEAT = 0.02;

interface SoundWallPalette {
  bar: string;
  heat: string;
}

interface SoundWallLayout {
  width: number;
  height: number;
  pixelRatio: number;
  isWide: boolean;
}

/**
 * How loud the wall may be at this share of its width. On wide screens the copy sits on the
 * left, so the bars stay low and quiet there and rise toward the network on the right.
 */
function wallReach(share: number, isWide: boolean): number {
  // The copy column ends a little short of the middle at every wide size.
  return isWide ? mix(0.22, 1, smoothStep(within(0.44, 0.64, share))) : 0.8;
}

/**
 * Draws the hero's wall of sound: thin bars that breathe, rise under the pointer, carry waves
 * and turn into a live spectrum while music plays. The harder a bar is pushed, the redder.
 */
export class SoundWallRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly pen: CanvasRenderingContext2D;
  private readonly palette: SoundWallPalette;
  private readonly waves = new TravellingWaves();
  private width = 0;
  private height = 0;
  private step = WIDE_BAR_STEP_PX;
  private isWide = true;
  private characters = new Float32Array(0);
  private heights = new Float32Array(0);
  private heats = new Float32Array(0);
  private music = new Float32Array(0);
  private readBands = createBandReader(1);
  private isMusicPlaying = false;
  private beatFlash = 0;
  private pointerX = 0;
  private pointerPresence = 0;
  private isPointerInside = false;

  constructor(canvas: HTMLCanvasElement, palette: SoundWallPalette) {
    const pen = canvas.getContext("2d");

    if (!pen) {
      throw new Error("The sound wall needs a 2D canvas.");
    }

    this.canvas = canvas;
    this.pen = pen;
    this.palette = palette;
  }

  resize({ width, height, pixelRatio, isWide }: SoundWallLayout): void {
    this.width = width;
    this.height = height;
    this.isWide = isWide;
    this.step = isWide ? WIDE_BAR_STEP_PX : NARROW_BAR_STEP_PX;
    this.canvas.width = Math.round(width * pixelRatio);
    this.canvas.height = Math.round(height * pixelRatio);
    this.pen.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const barCount = Math.max(Math.floor(width / this.step), 1);
    this.characters = createBarCharacters(barCount);
    this.heights = new Float32Array(barCount);
    this.heats = new Float32Array(barCount);
    this.music = new Float32Array(barCount);
    this.readBands = createBandReader(barCount);
  }

  /** The current spectrum while something plays, or null when it stops. */
  setSpectrum(spectrum: Uint8Array | null): void {
    this.isMusicPlaying = spectrum !== null;

    if (spectrum) {
      this.readBands(spectrum, this.music);
    }
  }

  /** Lights the whole wall for a moment. */
  flashBeat(): void {
    this.beatFlash = 1;
  }

  /** The pointer's distance from the left edge, or null while it is off the wall. */
  setPointer(x: number | null): void {
    this.isPointerInside = x !== null;
    this.pointerX = x ?? this.pointerX;
  }

  /** Sends a wave outward from this distance along the wall. */
  sendWave(originX: number, strength: number): void {
    this.waves.send(originX, strength);
  }

  /** Draws one frame; a delta of Infinity settles every bar at once, for a still picture. */
  render(timeSeconds: number, deltaSeconds: number): void {
    this.updateBars(timeSeconds, deltaSeconds);
    this.drawBars();
    this.fadeTips();
  }

  private barX(index: number): number {
    const barCount = this.heights.length;
    const offset = (this.width - barCount * this.step + this.step - BAR_WIDTH_PX) / 2;
    return offset + index * this.step;
  }

  private reachAt(index: number): number {
    return wallReach(this.barX(index) / this.width, this.isWide);
  }

  private updateBars(timeSeconds: number, deltaSeconds: number): void {
    const tallest = this.height * TALLEST_BAR_SHARE;
    const presence = this.isPointerInside ? 1 : 0;
    this.pointerPresence = approachLevel(this.pointerPresence, presence, deltaSeconds);
    this.beatFlash *= Math.exp(-BEAT_FADE_RATE * deltaSeconds);
    this.waves.forgetFaded(timeSeconds);

    for (let index = 0; index < this.heights.length; index += 1) {
      const x = this.barX(index);
      const ambient = ambientLevel(index, timeSeconds) * this.characters[index];
      const music = this.isMusicPlaying ? this.music[index] : 0;
      const lift = this.pointerPresence * pointerLift(Math.abs(x - this.pointerX));
      const swell = this.waves.liftAt(x, timeSeconds);
      const sound = this.isMusicPlaying ? Math.max(ambient * 0.4, music * 1.05) : ambient;
      const level = sound + lift * 0.55 + swell * 0.65 + this.beatFlash * 0.12;
      const heat = Math.min(lift * 0.9 + swell + music * 0.7 + this.beatFlash * 0.3, 1);
      const height = Math.min(level, MAX_LEVEL) * this.reachAt(index) * tallest;

      this.heights[index] = approachLevel(this.heights[index], height, deltaSeconds);
      this.heats[index] = approachLevel(this.heats[index], heat, deltaSeconds);
    }
  }

  private drawBars(): void {
    const { pen, palette, width, height } = this;
    pen.globalCompositeOperation = "source-over";
    pen.clearRect(0, 0, width, height);

    this.heights.forEach((level, index) => {
      const barHeight = Math.max(level, MIN_BAR_HEIGHT_PX);
      pen.beginPath();
      pen.roundRect(
        this.barX(index),
        height - barHeight,
        BAR_WIDTH_PX,
        barHeight,
        BAR_WIDTH_PX / 2,
      );
      pen.globalAlpha = 0.07 + 0.11 * this.reachAt(index);
      pen.fillStyle = palette.bar;
      pen.fill();

      if (this.heats[index] > VISIBLE_HEAT) {
        pen.globalAlpha = this.heats[index] * 0.85;
        pen.fillStyle = palette.heat;
        pen.fill();
      }
    });
  }

  /** Fades every bar toward its tip, so the wall dissolves into the dark above it. */
  private fadeTips(): void {
    const { pen, width, height } = this;
    const fade = pen.createLinearGradient(0, height, 0, height * (1 - TALLEST_BAR_SHARE * 1.1));
    fade.addColorStop(0, "rgb(0 0 0 / 1)");
    fade.addColorStop(1, "rgb(0 0 0 / 0.1)");
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "destination-in";
    pen.fillStyle = fade;
    pen.fillRect(0, 0, width, height);
  }
}
