const SPOTIFY_ARTIST_URL_PATTERN =
  /^(?:https?:\/\/)?open\.spotify\.com\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?artist\/([A-Za-z0-9]{22})(?:[/?#].*)?$/i;

const SPOTIFY_ARTIST_URI_PATTERN = /^spotify:artist:([A-Za-z0-9]{22})$/i;

/**
 * Returns the artist id from a Spotify artist link or URI, or null for anything else
 * (an artist name, a track link, a typo).
 */
export function parseSpotifyArtistId(input: string): string | null {
  const trimmedInput = input.trim();
  const match =
    SPOTIFY_ARTIST_URL_PATTERN.exec(trimmedInput) ?? SPOTIFY_ARTIST_URI_PATTERN.exec(trimmedInput);

  return match?.[1] ?? null;
}
