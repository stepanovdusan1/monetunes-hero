import { useContext, useEffect, useRef } from "react";

import { AudioPreviewContext } from "./audio-preview-context";
import type { AudioFrameListener, AudioPreviewControls } from "./audio-preview-context";

export function useAudioPreview(): AudioPreviewControls {
  const controls = useContext(AudioPreviewContext);

  if (!controls) {
    throw new Error("useAudioPreview must be used inside AudioPreviewProvider.");
  }

  return controls;
}

/**
 * Calls `listener` on every animation frame while a preview plays. The listener should write
 * straight to the DOM (styles, attributes) so the music never triggers a React render.
 */
export function useAudioFrames(listener: AudioFrameListener, isEnabled = true): void {
  const { subscribeToFrames } = useAudioPreview();
  const listenerRef = useRef(listener);

  useEffect(() => {
    listenerRef.current = listener;
  }, [listener]);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const unsubscribe = subscribeToFrames((frame) => listenerRef.current(frame));

    return () => {
      unsubscribe();
      // Settle the visuals even when the listener leaves before the music stops.
      listenerRef.current(null);
    };
  }, [subscribeToFrames, isEnabled]);
}
