import { createContext } from "react";

import type { PreviewSong } from "../lib/itunes-search";
import type { AudioFrame } from "./audio-analysis";

export type PreviewStatus = "idle" | "loading" | "playing" | "paused";

/** Receives every analysed frame while music plays, and null once when it stops. */
export type AudioFrameListener = (frame: AudioFrame | null) => void;

export interface AudioPreviewControls {
  song: PreviewSong | null;
  status: PreviewStatus;
  /** Plays a song, or pauses and resumes it when it is already the current one. */
  toggle: (song: PreviewSong) => void;
  stop: () => void;
  /** How far the current preview has played, from 0 to 1. Read it each frame, never store it. */
  readProgress: () => number;
  subscribeToFrames: (listener: AudioFrameListener) => () => void;
}

export const AudioPreviewContext = createContext<AudioPreviewControls | null>(null);
