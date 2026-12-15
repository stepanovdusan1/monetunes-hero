import { AnimatePresence } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import type { FocusEvent, FormEvent, KeyboardEvent, MouseEvent } from "react";

import { SOCIETY_COUNT_LABEL } from "../../content/societies";
import { UNNAMED_SPOTIFY_ARTIST } from "../../hooks/use-artist-lookup";
import type { ArtistDetails, ArtistScanSubject } from "../../hooks/use-royalty-scan";
import { useSongSuggestions } from "../../hooks/use-song-suggestions";
import type { SuggestionStatus } from "../../hooks/use-song-suggestions";
import { creditedArtistName } from "../../lib/itunes-search";
import type { PreviewSong } from "../../lib/itunes-search";
import { parseSpotifyArtistId } from "../../lib/spotify-link";
import { buttonClassName } from "../ui/button-styles";
import { CheckIcon, SearchIcon } from "../ui/icons";
import { SearchSuggestions } from "./SearchSuggestions";

const ARTIST_SEARCH_INPUT_ID = "artist-search";
const MINIMUM_SUGGESTION_LENGTH = 2;
const DEFAULT_HINT = "Type a name to hear a song, or paste your Spotify artist link.";
const EMPTY_SEARCH_ERROR = "Enter an artist name or paste a Spotify artist link.";

interface ArtistSearchProps {
  onScanArtist: (artist: ArtistDetails) => void;
  /** The artist the hero is scanning now, so the hint can say what the lookup found. */
  scannedArtist: ArtistScanSubject | null;
}

interface HintContext {
  spotifyArtistId: string | null;
  suggestionStatus: SuggestionStatus;
  /** How many songs the open list shows; 0 while it is closed. */
  suggestionCount: number;
  scannedArtist: ArtistScanSubject | null;
}

/** Names like "Sheila E." already end the sentence. */
function endSentence(text: string): string {
  return text.endsWith(".") ? text : `${text}.`;
}

function getHintMessage({
  spotifyArtistId,
  suggestionStatus,
  suggestionCount,
  scannedArtist,
}: HintContext): string {
  if (scannedArtist) {
    return scannedArtist.isFoundOnSpotify
      ? `${endSentence(`Found ${scannedArtist.label} on Spotify`)} Scanning ${SOCIETY_COUNT_LABEL} societies.`
      : endSentence(`Scanning ${SOCIETY_COUNT_LABEL} societies for ${scannedArtist.label}`);
  }

  if (spotifyArtistId) {
    return "Spotify artist link recognized. Press Find my royalties to scan it.";
  }

  if (suggestionStatus === "empty") {
    return "No songs found for that name. Try a Spotify artist link.";
  }

  if (suggestionStatus === "unavailable") {
    return "Song search is not answering. Press Find my royalties to scan the name.";
  }

  if (suggestionCount > 0) {
    return `Songs found: ${suggestionCount}. Use the down arrow to reach them.`;
  }

  return DEFAULT_HINT;
}

/**
 * The hero search: an artist name or a Spotify link starts a scan. While a name is typed,
 * real songs by that artist drop down with play buttons for a 30-second preview.
 */
export function ArtistSearch({ onScanArtist, scannedArtist }: ArtistSearchProps) {
  const hintId = useId();
  const suggestionsId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuggestionListDismissed, setIsSuggestionListDismissed] = useState(false);

  const trimmedQuery = query.trim();
  const spotifyArtistId = parseSpotifyArtistId(query);
  const currentScan = scannedArtist?.query === trimmedQuery ? scannedArtist : null;
  const wantsSuggestions =
    trimmedQuery.length >= MINIMUM_SUGGESTION_LENGTH &&
    !spotifyArtistId &&
    !currentScan &&
    !isSuggestionListDismissed;
  const suggestions = useSongSuggestions(wantsSuggestions ? trimmedQuery : null);
  const isSuggestionListOpen = wantsSuggestions && suggestions.songs.length > 0;
  const hintMessage = getHintMessage({
    spotifyArtistId,
    suggestionStatus: suggestions.status,
    suggestionCount: isSuggestionListOpen ? suggestions.songs.length : 0,
    scannedArtist: currentScan,
  });

  // A tap anywhere outside the search closes the list; focus alone is unreliable on touch.
  useEffect(() => {
    if (!isSuggestionListOpen) {
      return;
    }

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !formRef.current?.contains(event.target)) {
        setIsSuggestionListDismissed(true);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [isSuggestionListOpen]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (trimmedQuery === "") {
      setErrorMessage(EMPTY_SEARCH_ERROR);
      return;
    }

    setErrorMessage(null);
    setIsSuggestionListDismissed(true);
    onScanArtist({
      query: trimmedQuery,
      label: spotifyArtistId ? UNNAMED_SPOTIFY_ARTIST : trimmedQuery,
    });
  }

  function handlePick(song: PreviewSong, event: MouseEvent<HTMLButtonElement>) {
    const artistName = creditedArtistName(song, trimmedQuery);
    setQuery(artistName);
    setErrorMessage(null);
    onScanArtist({ query: artistName, label: artistName, song });

    // A keyboard press (detail 0) keeps working from the field; a tap leaves the keyboard shut.
    if (event.detail === 0) {
      inputRef.current?.focus();
    }
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && !isSuggestionListOpen) {
      setIsSuggestionListDismissed(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      suggestionsRef.current
        ?.querySelector<HTMLElement>('[data-suggestion-action="scan"]')
        ?.focus();
    }

    if (event.key === "Escape" && isSuggestionListOpen) {
      event.preventDefault();
      setIsSuggestionListDismissed(true);
    }
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    // Tabbing out of the search closes the list; clicks are handled by the outside press.
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
      setIsSuggestionListDismissed(true);
    }
  }

  return (
    <form
      ref={formRef}
      role="search"
      noValidate
      onSubmit={handleSubmit}
      onBlur={handleBlur}
      className="max-w-xl"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor={ARTIST_SEARCH_INPUT_ID} className="sr-only">
            Artist name or Spotify link
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-faint" />
          <input
            ref={inputRef}
            id={ARTIST_SEARCH_INPUT_ID}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setErrorMessage(null);
              setIsSuggestionListDismissed(false);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Artist name or Spotify link"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            aria-describedby={hintId}
            aria-controls={isSuggestionListOpen ? suggestionsId : undefined}
            aria-invalid={errorMessage !== null}
            className={`h-13 w-full rounded-md border border-line-strong bg-surface/80 pl-12 text-base text-ink backdrop-blur-sm transition-colors placeholder:text-ink-faint hover:border-ink-faint focus:border-ink-muted aria-invalid:border-brand ${spotifyArtistId ? "pr-36" : "pr-4"}`}
          />
          {spotifyArtistId && (
            <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1.5 rounded-sm bg-surface-raised px-2 py-1 text-xs font-medium text-ink">
              <CheckIcon className="size-3.5 text-brand" />
              Spotify artist
            </span>
          )}

          <AnimatePresence>
            {isSuggestionListOpen && (
              <SearchSuggestions
                id={suggestionsId}
                ref={suggestionsRef}
                songs={suggestions.songs}
                isUpdating={suggestions.status === "loading"}
                onPick={handlePick}
                onClose={() => {
                  setIsSuggestionListDismissed(true);
                  inputRef.current?.focus();
                }}
                onFocusField={() => inputRef.current?.focus()}
              />
            )}
          </AnimatePresence>
        </div>
        <button type="submit" className={buttonClassName({ variant: "primary", size: "large" })}>
          Find my royalties
        </button>
      </div>

      <p
        id={hintId}
        aria-live="polite"
        className={`mt-3 text-sm ${errorMessage ? "text-brand-text" : "text-ink-faint"}`}
      >
        {errorMessage ?? hintMessage}
      </p>
    </form>
  );
}
