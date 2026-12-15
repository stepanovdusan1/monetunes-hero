import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import type { PreviewSong } from "../lib/itunes-search";
import { bassLevel, connectAudioGraph, createBeatDetector } from "./audio-analysis";
import type { AudioGraph } from "./audio-analysis";
import { AudioPreviewContext } from "./audio-preview-context";
import type {
  AudioFrameListener,
  AudioPreviewControls,
  PreviewStatus,
} from "./audio-preview-context";

/** Long enough to avoid a click when sound starts or stops, short enough to feel instant. */
const FADE_SECONDS = 0.15;
/** Previews play a little under full loudness, so a click never startles. */
const PREVIEW_GAIN = 0.8;

/** Fades the sound to a level, from wherever it is now or from the level given. */
function rampGain(graph: AudioGraph | null, target: number, from?: number): void {
  if (!graph) {
    return;
  }

  const { currentTime } = graph.context;
  const gain = graph.gain.gain;
  gain.cancelScheduledValues(currentTime);
  gain.setValueAtTime(from ?? gain.value, currentTime);
  gain.linearRampToValueAtTime(target, currentTime + FADE_SECONDS);
}

interface AudioPreviewProviderProps {
  children: ReactNode;
}

/**
 * One audio element and one audio graph for the whole page, so only one preview ever plays
 * and every part of the page can react to the same music.
 */
export function AudioPreviewProvider({ children }: AudioPreviewProviderProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const graphRef = useRef<AudioGraph | null>(null);
  const hasTriedGraphRef = useRef(false);
  const pauseTimeoutRef = useRef<number | undefined>(undefined);
  const listenersRef = useRef(new Set<AudioFrameListener>());
  const [song, setSong] = useState<PreviewSong | null>(null);
  const [status, setStatus] = useState<PreviewStatus>("idle");

  // Browsers only allow an audio graph after a click, so it is built on the first play.
  const prepareGraph = useCallback((): AudioGraph | null => {
    const audio = audioRef.current;

    if (!hasTriedGraphRef.current && audio) {
      hasTriedGraphRef.current = true;

      try {
        graphRef.current = connectAudioGraph(audio);
      } catch {
        // Without Web Audio the preview still plays; only the visuals stay still.
        graphRef.current = null;
      }
    }

    void graphRef.current?.context.resume();
    return graphRef.current;
  }, []);

  const startPlayback = useCallback(
    (audio: HTMLAudioElement) => {
      window.clearTimeout(pauseTimeoutRef.current);
      const graph = prepareGraph();

      if (graph) {
        rampGain(graph, PREVIEW_GAIN, 0);
      } else {
        audio.volume = PREVIEW_GAIN;
      }

      setStatus("loading");
      audio.play().catch((error: unknown) => {
        // A newer play or a pause interrupted this one; that request now owns the state.
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        // The source failed or the browser refused; leave nothing half-playing on screen.
        setSong(null);
        setStatus("idle");
      });
    },
    [prepareGraph],
  );

  const pausePlayback = useCallback((audio: HTMLAudioElement) => {
    rampGain(graphRef.current, 0);
    setStatus("paused");
    window.clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = window.setTimeout(
      () => audio.pause(),
      graphRef.current ? FADE_SECONDS * 1000 : 0,
    );
  }, []);

  const toggle = useCallback(
    (nextSong: PreviewSong) => {
      const audio = audioRef.current;

      if (!audio) {
        return;
      }

      if (song?.id === nextSong.id) {
        if (status === "playing" || status === "loading") {
          pausePlayback(audio);
        } else {
          startPlayback(audio);
        }
        return;
      }

      audio.src = nextSong.previewUrl;
      setSong(nextSong);
      startPlayback(audio);
    },
    [song, status, pausePlayback, startPlayback],
  );

  const stop = useCallback(() => {
    const audio = audioRef.current;

    if (audio) {
      pausePlayback(audio);
    }

    setSong(null);
    setStatus("idle");
  }, [pausePlayback]);

  const readProgress = useCallback(() => {
    const audio = audioRef.current;
    return audio && audio.duration > 0 ? audio.currentTime / audio.duration : 0;
  }, []);

  const subscribeToFrames = useCallback((listener: AudioFrameListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  function unloadSong() {
    setSong(null);
    setStatus("idle");
  }

  // While music plays, analyse it once per frame and hand the result to every listener.
  useEffect(() => {
    const graph = graphRef.current;

    if (status !== "playing" || !graph) {
      return;
    }

    const listeners = listenersRef.current;
    const spectrum = new Uint8Array(graph.analyser.frequencyBinCount);
    const detectBeat = createBeatDetector();
    let frameId = 0;

    const readFrame = (timeMs: number) => {
      graph.analyser.getByteFrequencyData(spectrum);
      const bass = bassLevel(spectrum);
      const frame = { spectrum, bass, isBeat: detectBeat(bass, timeMs) };

      for (const listener of listeners) {
        listener(frame);
      }

      frameId = window.requestAnimationFrame(readFrame);
    };

    frameId = window.requestAnimationFrame(readFrame);

    return () => {
      window.cancelAnimationFrame(frameId);

      for (const listener of listeners) {
        listener(null);
      }
    };
  }, [status]);

  useEffect(() => () => window.clearTimeout(pauseTimeoutRef.current), []);

  const controls = useMemo<AudioPreviewControls>(
    () => ({
      song,
      status,
      toggle,
      stop,
      readProgress,
      subscribeToFrames,
    }),
    [song, status, toggle, stop, readProgress, subscribeToFrames],
  );

  return (
    <AudioPreviewContext value={controls}>
      {children}
      {/* Apple serves previews with open CORS headers, which the analyser needs to read them. */}
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        preload="none"
        onPlaying={() => setStatus("playing")}
        onWaiting={() => setStatus("loading")}
        onPause={() =>
          setStatus((current) =>
            current === "playing" || current === "loading" ? "paused" : current,
          )
        }
        onEnded={unloadSong}
        onError={unloadSong}
      />
    </AudioPreviewContext>
  );
}
