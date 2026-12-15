import { useEffect, useState } from "react";

import { searchSongs } from "../lib/itunes-search";
import type { PreviewSong } from "../lib/itunes-search";

/** Waits for a pause in typing, so one search goes out per name rather than per letter. */
const TYPING_PAUSE_MS = 350;
const SUGGESTION_COUNT = 5;

export type SuggestionStatus = "idle" | "loading" | "ready" | "empty" | "unavailable";

interface SuggestionResult {
  term: string;
  songs: PreviewSong[];
  status: Exclude<SuggestionStatus, "idle" | "loading">;
}

export interface SongSuggestions {
  songs: PreviewSong[];
  status: SuggestionStatus;
}

/**
 * Songs matching what the visitor is typing. Pass null to switch suggestions off.
 * While a new search runs, the previous songs stay visible so the list does not flicker.
 */
export function useSongSuggestions(term: string | null): SongSuggestions {
  const [result, setResult] = useState<SuggestionResult | null>(null);

  useEffect(() => {
    if (term === null) {
      return;
    }

    const search = new AbortController();
    const timeoutId = window.setTimeout(() => {
      searchSongs(term, SUGGESTION_COUNT, search.signal)
        .then((songs) => setResult({ term, songs, status: songs.length > 0 ? "ready" : "empty" }))
        .catch(() => {
          if (!search.signal.aborted) {
            setResult({ term, songs: [], status: "unavailable" });
          }
        });
    }, TYPING_PAUSE_MS);

    return () => {
      window.clearTimeout(timeoutId);
      search.abort();
    };
  }, [term]);

  if (term === null) {
    return { songs: [], status: "idle" };
  }

  if (result?.term !== term) {
    return { songs: result?.songs ?? [], status: "loading" };
  }

  return result;
}
