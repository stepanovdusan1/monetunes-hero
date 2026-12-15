import { useCallback, useEffect, useReducer } from "react";

import { certifiedTracks } from "../content/catalog";
import { scannedSocieties } from "../content/societies";
import type { PreviewSong } from "../lib/itunes-search";

/** Slow enough to follow each society light up, like chapters of a song going by. */
const STEP_DURATION_MS = 1700;
const HOLD_DURATION_MS = 4500;

export interface ArtistDetails {
  /** Exactly what the visitor searched for: a name or a Spotify link. */
  query: string;
  label: string;
  /** The artist's photo from Spotify. */
  photoUrl?: string;
  isFoundOnSpotify?: boolean;
  /** A real song by the artist, with a 30-second preview. */
  song?: PreviewSong;
}

export type ArtistScanSubject = ArtistDetails & { kind: "artist" };

export type ScanSubject = { kind: "catalog"; trackIndex: number } | ArtistScanSubject;

/** What a lookup learned about the artist after the scan had already started. */
type ArtistIdentity = Partial<Omit<ArtistDetails, "query">>;

interface ScanState {
  subject: ScanSubject;
  checkedCount: number;
  /** Grows with every new scan, so components can restart their animations from zero. */
  runId: number;
}

type ScanAction =
  | { type: "checkNextSociety" }
  | { type: "showNextTrack" }
  | { type: "scanArtist"; artist: ArtistDetails }
  | { type: "identifyArtist"; query: string; identity: ArtistIdentity };

const initialState: ScanState = {
  subject: { kind: "catalog", trackIndex: 0 },
  checkedCount: 0,
  runId: 0,
};

function scanReducer(state: ScanState, action: ScanAction): ScanState {
  switch (action.type) {
    case "checkNextSociety":
      return {
        ...state,
        checkedCount: Math.min(state.checkedCount + 1, scannedSocieties.length),
      };
    case "showNextTrack": {
      const currentIndex = state.subject.kind === "catalog" ? state.subject.trackIndex : -1;

      return {
        subject: { kind: "catalog", trackIndex: (currentIndex + 1) % certifiedTracks.length },
        checkedCount: 0,
        runId: state.runId + 1,
      };
    }
    case "scanArtist":
      return {
        subject: { kind: "artist", ...action.artist },
        checkedCount: 0,
        runId: state.runId + 1,
      };
    case "identifyArtist":
      // A slow answer for an earlier search must never relabel the current one.
      if (state.subject.kind !== "artist" || state.subject.query !== action.query) {
        return state;
      }

      return { ...state, subject: { ...state.subject, ...action.identity } };
  }
}

export interface RoyaltyScan {
  subject: ScanSubject;
  checkedCount: number;
  societyCount: number;
  isComplete: boolean;
  runId: number;
  stepDurationMs: number;
  scanArtist: (artist: ArtistDetails) => void;
  identifyArtist: (query: string, identity: ArtistIdentity) => void;
}

interface RoyaltyScanOptions {
  /** False pauses the scan, for example while the hero is off screen. */
  isRunning: boolean;
  /** True keeps the finished record on screen instead of moving to the next, e.g. while it plays. */
  isHoldingRecord: boolean;
}

/**
 * Drives the hero's example scan: it checks one society at a time, then moves on to the
 * next certified track, or stops on the artist a visitor searched for.
 * It only ticks while `isRunning` is true, so an off-screen hero costs nothing.
 */
export function useRoyaltyScan({ isRunning, isHoldingRecord }: RoyaltyScanOptions): RoyaltyScan {
  const [state, dispatch] = useReducer(scanReducer, initialState);
  const societyCount = scannedSocieties.length;
  const isComplete = state.checkedCount >= societyCount;
  const isCatalogScan = state.subject.kind === "catalog";

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    if (!isComplete) {
      const timeoutId = window.setTimeout(
        () => dispatch({ type: "checkNextSociety" }),
        STEP_DURATION_MS,
      );
      return () => window.clearTimeout(timeoutId);
    }

    if (isCatalogScan && !isHoldingRecord) {
      const timeoutId = window.setTimeout(
        () => dispatch({ type: "showNextTrack" }),
        HOLD_DURATION_MS,
      );
      return () => window.clearTimeout(timeoutId);
    }
  }, [isRunning, isHoldingRecord, isComplete, isCatalogScan, state.checkedCount, state.runId]);

  const scanArtist = useCallback((artist: ArtistDetails) => {
    dispatch({ type: "scanArtist", artist });
  }, []);

  const identifyArtist = useCallback((query: string, identity: ArtistIdentity) => {
    dispatch({ type: "identifyArtist", query, identity });
  }, []);

  return {
    subject: state.subject,
    checkedCount: state.checkedCount,
    societyCount,
    isComplete,
    runId: state.runId,
    stepDurationMs: STEP_DURATION_MS,
    scanArtist,
    identifyArtist,
  };
}
