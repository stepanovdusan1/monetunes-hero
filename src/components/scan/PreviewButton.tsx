import type { ComponentProps } from "react";

import { useAudioPreview } from "../../audio/use-audio-preview";
import type { PreviewSong } from "../../lib/itunes-search";
import { PauseIcon, PlayIcon } from "../ui/icons";
import { EqualizerBars } from "../ui/EqualizerBars";

type PreviewButtonSize = "small" | "regular";

const sizeClassNames: Record<PreviewButtonSize, { button: string; icon: string; bars: string }> = {
  small: { button: "size-9", icon: "size-4", bars: "h-3.5" },
  regular: { button: "size-11", icon: "size-5", bars: "h-4" },
};

type NativeButtonProps = Omit<
  ComponentProps<"button">,
  "type" | "onClick" | "className" | "aria-pressed" | "aria-label" | "children"
>;

interface PreviewButtonProps extends NativeButtonProps {
  song: PreviewSong;
  size?: PreviewButtonSize;
}

/**
 * Plays a song's 30-second preview. While it plays the icon becomes live equalizer bars,
 * which turn into a pause icon on hover or focus, as in Spotify.
 */
export function PreviewButton({ song, size = "regular", ...buttonProps }: PreviewButtonProps) {
  const { song: currentSong, status, toggle } = useAudioPreview();
  const isCurrentSong = currentSong?.id === song.id;
  const isPlaying = isCurrentSong && (status === "playing" || status === "loading");
  const sizeClassName = sizeClassNames[size];

  return (
    <button
      {...buttonProps}
      type="button"
      aria-pressed={isPlaying}
      aria-label={`Preview ${song.title} by ${song.artist}`}
      onClick={() => toggle(song)}
      className={`group/preview grid shrink-0 place-items-center rounded-full transition-[color,background-color,scale] duration-200 active:scale-95 ${sizeClassName.button} ${
        isPlaying
          ? "bg-ink text-canvas"
          : "bg-brand text-white shadow-[0_8px_24px_-6px_--alpha(var(--color-brand)/70%)] hover:bg-white hover:text-brand"
      }`}
    >
      {isPlaying ? (
        <>
          {status === "loading" ? (
            <span className="size-[45%] animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <EqualizerBars
              className={`${sizeClassName.bars} group-hover/preview:hidden group-focus-visible/preview:hidden`}
            />
          )}
          <PauseIcon
            className={`${sizeClassName.icon} hidden ${status === "playing" ? "group-hover/preview:block group-focus-visible/preview:block" : ""}`}
          />
        </>
      ) : (
        <PlayIcon className={`${sizeClassName.icon} translate-x-[1px]`} />
      )}
    </button>
  );
}
