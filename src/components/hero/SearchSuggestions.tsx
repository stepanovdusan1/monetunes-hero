import { m } from "framer-motion";
import type { KeyboardEvent, MouseEvent, Ref } from "react";

import type { PreviewSong } from "../../lib/itunes-search";
import { swapTransition } from "../../lib/motion";
import { PreviewButton } from "../scan/PreviewButton";

type SuggestionAction = "scan" | "preview";

interface SearchSuggestionsProps {
  id: string;
  ref: Ref<HTMLUListElement>;
  songs: PreviewSong[];
  /** True while a newer search runs; the old songs stay, slightly dimmed. */
  isUpdating: boolean;
  onPick: (song: PreviewSong, event: MouseEvent<HTMLButtonElement>) => void;
  /** Escape: close the list and hand focus back to the search field. */
  onClose: () => void;
  /** Arrowing up past the first song: back to the field, with the list left open. */
  onFocusField: () => void;
}

function focusNeighbour(list: HTMLUListElement, from: HTMLElement, step: 1 | -1): boolean {
  const action = from.dataset.suggestionAction;
  const column = Array.from(
    list.querySelectorAll<HTMLElement>(`[data-suggestion-action="${action}"]`),
  );
  const neighbour = column[column.indexOf(from) + step];

  neighbour?.focus();
  return neighbour !== undefined;
}

/**
 * The song list under the search field. Each row has two actions: the song itself, which
 * scans its artist, and a play button that previews it. Up and down arrows move within a
 * column, left and right between the two.
 */
export function SearchSuggestions({
  id,
  ref,
  songs,
  isUpdating,
  onPick,
  onClose,
  onFocusField,
}: SearchSuggestionsProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const target = event.target as HTMLElement;
    const action = target.dataset.suggestionAction as SuggestionAction | undefined;

    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (!action) {
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const hasMoved = focusNeighbour(
        event.currentTarget,
        target,
        event.key === "ArrowDown" ? 1 : -1,
      );

      if (!hasMoved && event.key === "ArrowUp") {
        onFocusField();
      }
    }

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const otherAction: SuggestionAction = action === "scan" ? "preview" : "scan";
      const sibling = target
        .closest("li")
        ?.querySelector<HTMLElement>(`[data-suggestion-action="${otherAction}"]`);

      if (sibling) {
        event.preventDefault();
        sibling.focus();
      }
    }
  }

  return (
    <m.div
      className="absolute inset-x-0 top-full z-30 mt-2 origin-top rounded-xl border border-line-strong bg-surface p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.07),0_28px_60px_-12px_rgb(0_0_0/0.85)] backdrop-blur-xl"
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={swapTransition}
    >
      <ul
        id={id}
        ref={ref}
        aria-label="Songs matching your search"
        onKeyDown={handleKeyDown}
        className={`transition-opacity duration-200 ${isUpdating ? "opacity-60" : ""}`}
      >
        {songs.map((song) => (
          <li
            key={song.id}
            className="flex items-center gap-2 rounded-lg p-1.5 pr-2 transition-colors focus-within:bg-surface-raised hover:bg-surface-raised"
          >
            <button
              type="button"
              data-suggestion-action="scan"
              onClick={(event) => onPick(song, event)}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-md text-left"
            >
              <img
                src={song.thumbnailUrl}
                alt=""
                width={120}
                height={120}
                loading="lazy"
                className="size-11 shrink-0 rounded-sm object-cover"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink">{song.title}</span>
                <span className="block truncate text-sm text-ink-muted">
                  {song.artist}
                  <span className="sr-only">: scan royalties for this artist</span>
                </span>
              </span>
            </button>
            <PreviewButton song={song} size="small" data-suggestion-action="preview" />
          </li>
        ))}
      </ul>

      <p className="px-2.5 pt-2 pb-1 text-xs text-ink-faint">
        Press play to hear a 30-second preview from Apple Music.
      </p>
    </m.div>
  );
}
