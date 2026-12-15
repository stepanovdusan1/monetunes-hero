import { useRef } from "react";

import { useAudioPreview } from "../../audio/use-audio-preview";
import type { RoyaltyScan } from "../../hooks/use-royalty-scan";
import { usePointerGlare } from "../../hooks/use-pointer-glare";
import type { PreviewSong } from "../../lib/itunes-search";
import { CheckIcon } from "../ui/icons";
import { RoyaltyNetwork } from "../network/RoyaltyNetwork";
import { ScanPlayer } from "./ScanPlayer";

interface ScanConsoleProps {
  scan: RoyaltyScan;
  previewSong: PreviewSong | null;
}

function ScanProgressLabel({ scan }: { scan: RoyaltyScan }) {
  return (
    <span className="flex items-center gap-2 font-medium text-ink">
      {scan.isComplete ? (
        <CheckIcon className="size-3.5 text-brand-text" strokeWidth={3} />
      ) : (
        <span className="relative flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-brand/70" />
          <span className="relative size-2 rounded-full bg-brand" />
        </span>
      )}
      {scan.checkedCount} of {scan.societyCount} matched
    </span>
  );
}

function SourceLabel({ scan, previewSong }: ScanConsoleProps) {
  const audioPreview = useAudioPreview();
  const isPreviewLoaded = previewSong !== null && audioPreview.song?.id === previewSong.id;

  if (isPreviewLoaded) {
    return (
      // Apple asks that previews link back to the song on Apple Music.
      <a
        href={previewSong.appleMusicUrl}
        target="_blank"
        rel="noreferrer"
        className="rounded-sm border border-line-strong px-2 py-1 text-ink-muted transition-colors hover:border-ink-faint hover:text-ink"
      >
        Preview via Apple Music<span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  return (
    <span className="rounded-sm border border-line px-2 py-1 text-ink-faint">
      {scan.subject.kind === "artist" ? (
        "Your search"
      ) : (
        <>
          Example<span className="max-sm:hidden"> from our catalog</span>
        </>
      )}
    </span>
  );
}

/**
 * The hero's right side: Monetunes' society network floating free, and under it the record
 * being scanned (and previewed) on a pane of glass, with the scan's progress on top.
 */
export function ScanConsole({ scan, previewSong }: ScanConsoleProps) {
  const playerRef = useRef<HTMLDivElement>(null);
  usePointerGlare(playerRef);

  return (
    <div>
      <RoyaltyNetwork scan={scan} />

      <div ref={playerRef} className="glass-surface relative -mt-2 rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-4 text-xs sm:text-sm">
          <ScanProgressLabel scan={scan} />
          <SourceLabel scan={scan} previewSong={previewSong} />
        </div>
        <ScanPlayer scan={scan} previewSong={previewSong} />
      </div>
    </div>
  );
}
