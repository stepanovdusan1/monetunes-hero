/**
 * Names the artist behind a Spotify link through Spotify's public oEmbed endpoint.
 * It needs no key and allows requests from the browser; it returns the artist's name
 * and photo, which is all the hero needs.
 */
const SPOTIFY_OEMBED_URL = "https://open.spotify.com/oembed";
const SPOTIFY_ARTIST_URL = "https://open.spotify.com/artist/";
const REQUEST_TIMEOUT_MS = 4000;

interface SpotifyArtist {
  name: string;
  photoUrl: string | null;
}

interface SpotifyOEmbedResponse {
  title: string;
  thumbnail_url?: string;
}

function isSpotifyOEmbedResponse(value: unknown): value is SpotifyOEmbedResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.title === "string" &&
    record.title.trim() !== "" &&
    (record.thumbnail_url === undefined || typeof record.thumbnail_url === "string")
  );
}

/** Resolves to null when Spotify is slow, down or answers with something unexpected. */
export async function fetchSpotifyArtist(
  artistId: string,
  signal: AbortSignal,
): Promise<SpotifyArtist | null> {
  const url = new URL(SPOTIFY_OEMBED_URL);
  url.searchParams.set("url", `${SPOTIFY_ARTIST_URL}${artistId}`);

  try {
    const response = await fetch(url, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
    });

    if (!response.ok) {
      return null;
    }

    const body: unknown = await response.json();

    if (!isSpotifyOEmbedResponse(body)) {
      return null;
    }

    return { name: body.title.trim(), photoUrl: body.thumbnail_url ?? null };
  } catch (error) {
    // A newer search cancelled this one: let the caller see that, and stay quiet otherwise.
    if (signal.aborted) {
      throw error;
    }

    return null;
  }
}
