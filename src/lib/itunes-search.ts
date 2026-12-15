/**
 * Song search with real 30-second previews, from Apple's public iTunes Search API.
 * It needs no key and allows requests from the browser, so the hero can play music
 * without a backend. Apple asks that previews link back to the song on Apple Music.
 */

const ITUNES_SEARCH_URL = "https://itunes.apple.com/search";
const ARTWORK_SIZE = "600x600bb";
const THUMBNAIL_SIZE = "120x120bb";

export interface PreviewSong {
  id: number;
  title: string;
  artist: string;
  artworkUrl: string;
  thumbnailUrl: string;
  previewUrl: string;
  appleMusicUrl: string;
}

interface ItunesSongResult {
  kind: "song";
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100: string;
  previewUrl: string;
  trackViewUrl: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isItunesSongResult(value: unknown): value is ItunesSongResult {
  return (
    isRecord(value) &&
    value.kind === "song" &&
    typeof value.trackId === "number" &&
    typeof value.trackName === "string" &&
    typeof value.artistName === "string" &&
    typeof value.artworkUrl100 === "string" &&
    typeof value.previewUrl === "string" &&
    typeof value.trackViewUrl === "string"
  );
}

function toPreviewSong(result: ItunesSongResult): PreviewSong {
  return {
    id: result.trackId,
    title: result.trackName,
    artist: result.artistName,
    // The API lists a 100 px thumbnail; the same path serves any size we ask for.
    artworkUrl: result.artworkUrl100.replace(/\d+x\d+bb/, ARTWORK_SIZE),
    thumbnailUrl: result.artworkUrl100.replace(/\d+x\d+bb/, THUMBNAIL_SIZE),
    previewUrl: result.previewUrl,
    appleMusicUrl: result.trackViewUrl,
  };
}

/** Apple lists the same recording once per album it appears on; one row per song is enough. */
function withoutDuplicates(songs: PreviewSong[]): PreviewSong[] {
  const seen = new Set<string>();

  return songs.filter((song) => {
    const key = `${song.title}|${song.artist}`.toLowerCase();
    const isNew = !seen.has(key);
    seen.add(key);
    return isNew;
  });
}

/** Answers for the whole visit, so typing a name again never repeats a request. */
const searchCache = new Map<string, PreviewSong[]>();

export async function searchSongs(
  term: string,
  limit: number,
  signal?: AbortSignal,
): Promise<PreviewSong[]> {
  const normalizedTerm = term.trim().toLowerCase();
  const cacheKey = `${limit}:${normalizedTerm}`;
  const cachedSongs = searchCache.get(cacheKey);

  if (cachedSongs) {
    return cachedSongs;
  }

  const url = new URL(ITUNES_SEARCH_URL);
  url.search = new URLSearchParams({
    term: normalizedTerm,
    media: "music",
    entity: "song",
    limit: String(limit),
  }).toString();

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`iTunes search failed with status ${response.status}`);
  }

  const body: unknown = await response.json();
  const results = isRecord(body) && Array.isArray(body.results) ? body.results : [];
  const songs = withoutDuplicates(results.filter(isItunesSongResult).map(toPreviewSong));

  searchCache.set(cacheKey, songs);
  return songs;
}

const ARTIST_SEPARATOR = /\s*(?:,|&|\bfeat\.?)\s*/;

function normalizeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

/** "Rochy RD & Anuel AA" credits both "rochy rd" and "anuel aa", and the pair itself. */
function creditedArtists(artist: string): string[] {
  const normalizedArtist = normalizeName(artist);
  return [normalizedArtist, ...normalizedArtist.split(ARTIST_SEPARATOR)];
}

/**
 * The one name to show for a song with several credits: the artist the visitor searched for,
 * spelled as Apple spells it, or else the first credited artist.
 */
export function creditedArtistName(song: PreviewSong, searchedName: string): string {
  const wantedArtist = normalizeName(searchedName);
  const names = song.artist.split(ARTIST_SEPARATOR).filter((name) => name !== "");

  return names.find((name) => normalizeName(name) === wantedArtist) ?? names[0] ?? song.artist;
}

/**
 * The best-known song credited to exactly this artist, or null. Results that only share
 * a word with the name, such as a tribute band, are skipped.
 */
export async function findTopSongByArtist(
  artistName: string,
  signal?: AbortSignal,
): Promise<PreviewSong | null> {
  const wantedArtist = normalizeName(artistName);
  const songs = await searchSongs(artistName, 10, signal);

  return songs.find((song) => creditedArtists(song.artist).includes(wantedArtist)) ?? null;
}

/** A specific recording, matched by the start of its title so "(Remastered)" still counts. */
export async function findSong(
  searchTerm: string,
  songTitle: string,
  signal?: AbortSignal,
): Promise<PreviewSong | null> {
  const wantedTitle = normalizeName(songTitle);
  const songs = await searchSongs(searchTerm, 5, signal);

  return songs.find((song) => normalizeName(song.title).startsWith(wantedTitle)) ?? null;
}
