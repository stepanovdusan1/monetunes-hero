import { scannedSocieties } from "../../content/societies";
import type { RoyaltyScan } from "../../hooks/use-royalty-scan";
import { CheckIcon } from "../ui/icons";

type ChapterState = "queued" | "checking" | "matched";

const chapterClassNames: Record<ChapterState, string> = {
  queued: "text-ink-faint",
  checking: "text-brand-text",
  matched: "text-ink",
};

function chapterState(index: number, scan: RoyaltyScan): ChapterState {
  if (index < scan.checkedCount) {
    return "matched";
  }

  return index === scan.checkedCount && !scan.isComplete ? "checking" : "queued";
}

/**
 * Names the waveform's chapters, one per society, like chapter marks on a video timeline.
 * A chapter ticks as the scan passes it, in the same moment its node lights up in the network.
 */
export function ScanChapters({ scan }: { scan: RoyaltyScan }) {
  return (
    // The network's caption already reads the scan out; this row only echoes it visually.
    <ol
      aria-hidden="true"
      className="mt-2.5 grid grid-cols-5 gap-x-[10px] text-[0.6875rem] font-medium sm:text-xs"
    >
      {scannedSocieties.map((society, index) => {
        const state = chapterState(index, scan);

        return (
          <li
            key={society.id}
            className={`flex min-w-0 items-center gap-1 transition-colors duration-500 ${chapterClassNames[state]}`}
          >
            {state === "matched" && (
              <CheckIcon className="size-3 shrink-0 text-brand-text" strokeWidth={3} />
            )}
            <span className="truncate">{society.code}</span>
          </li>
        );
      })}
    </ol>
  );
}
