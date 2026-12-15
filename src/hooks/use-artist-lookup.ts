import { useCallback, useEffect, useRef } from "react";

import { creditedArtistName, findTopSongByArtist } from "../lib/itunes-search";
import { fetchSpotifyArtist } from "../lib/spotify-artist";
import { parseSpotifyArtistId } from "../lib/spotify-link";
import type { ArtistDetails, RoyaltyScan } from "./use-royalty-scan";

/** The label a Spotify link keeps until Spotify tells us whose link it is. */
export const UNNAMED_SPOTIFY_ARTIST = "your Spotify artist";

/**
 * Starts a scan at once, then fills in what it can find out in the background:
 * the artist behind a Spotify link (name and photo), and a real song to preview.
 * Each new search cancels the lookups of the one before.
 */
export function useArtistLookup({
  scanArtist,
  identifyArtist,
}: Pick<RoyaltyScan, "scanArtist" | "identifyArtist">): (artist: ArtistDetails) => void {
  const lookupRef = useRef<AbortController | null>(null);

  useEffect(() => () => lookupRef.current?.abort(), []);

  return useCallback(
    (artist: ArtistDetails) => {
      lookupRef.current?.abort();
      const lookup = new AbortController();
      lookupRef.current = lookup;
      scanArtist(artist);

      if (artist.song) {
        return;
      }

      const identify = async () => {
        let artistName = artist.label;
        const spotifyArtistId = parseSpotifyArtistId(artist.query);

        if (spotifyArtistId) {
          const spotifyArtist = await fetchSpotifyArtist(spotifyArtistId, lookup.signal);

          if (!spotifyArtist) {
            return;
          }

          artistName = spotifyArtist.name;
          identifyArtist(artist.query, {
            label: spotifyArtist.name,
            photoUrl: spotifyArtist.photoUrl ?? undefined,
            isFoundOnSpotify: true,
          });
        }

        const song = await findTopSongByArtist(artistName, lookup.signal);

        if (song) {
          // Apple's spelling of the name ("Babyface", not "babyface") reads better on screen.
          const label = spotifyArtistId ? artistName : creditedArtistName(song, artistName);
          identifyArtist(artist.query, { song, label });
        }
      };

      identify().catch(() => {
        // Cancelled, offline or blocked: the scan simply carries on without a song.
      });
    },
    [scanArtist, identifyArtist],
  );
}
