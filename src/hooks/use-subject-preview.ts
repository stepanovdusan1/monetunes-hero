import { useEffect, useState } from "react";

import { certifiedTracks } from "../content/catalog";
import { findSong } from "../lib/itunes-search";
import type { PreviewSong } from "../lib/itunes-search";
import type { ScanSubject } from "./use-royalty-scan";

/**
 * The song to preview for whatever the hero is scanning: the artist's song when a visitor
 * searched, or the catalog record's own recording, looked up once when it first appears.
 */
export function useSubjectPreview(subject: ScanSubject): PreviewSong | null {
  const catalogTrack = subject.kind === "catalog" ? certifiedTracks[subject.trackIndex] : null;
  const [catalogSongs, setCatalogSongs] = useState<ReadonlyMap<string, PreviewSong | null>>(
    () => new Map(),
  );

  useEffect(() => {
    if (!catalogTrack?.preview || catalogSongs.has(catalogTrack.id)) {
      return;
    }

    const { id, preview } = catalogTrack;
    const lookup = new AbortController();
    const remember = (song: PreviewSong | null) =>
      setCatalogSongs((songs) => new Map(songs).set(id, song));

    findSong(preview.searchTerm, preview.songTitle, lookup.signal)
      .then(remember)
      .catch(() => {
        if (!lookup.signal.aborted) {
          remember(null);
        }
      });

    return () => lookup.abort();
  }, [catalogTrack, catalogSongs]);

  if (subject.kind === "artist") {
    return subject.song ?? null;
  }

  return catalogTrack ? (catalogSongs.get(catalogTrack.id) ?? null) : null;
}
