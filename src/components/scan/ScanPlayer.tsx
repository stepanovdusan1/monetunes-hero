import { AnimatePresence, m } from "framer-motion";

import { useAudioPreview } from "../../audio/use-audio-preview";
import { certifiedTracks } from "../../content/catalog";
import { signUpLinkForArtist } from "../../content/links";
import { scannedSocieties } from "../../content/societies";
import type { RoyaltyScan } from "../../hooks/use-royalty-scan";
import type { PreviewSong } from "../../lib/itunes-search";
import { landingSpring, recordChange, swapTransition } from "../../lib/motion";
import { PreviewButton } from "./PreviewButton";
import { TrackPlate } from "./TrackPlate";
import { Waveform } from "./Waveform";
import { buttonClassName } from "../ui/button-styles";
import { ScanChapters } from "./ScanChapters";

interface ScanPlayerProps {
  scan: RoyaltyScan;
  /** The record's real song, when Apple Music has a preview of it. */
  previewSong: PreviewSong | null;
}

function scanProgress(scan: RoyaltyScan): number {
  // While a society is being checked, aim the fill at the end of that step.
  const reachedCount = scan.isComplete ? scan.societyCount : scan.checkedCount + 1;
  return reachedCount / scan.societyCount;
}

function waveformSeed(scan: RoyaltyScan): string {
  return scan.subject.kind === "catalog"
    ? certifiedTracks[scan.subject.trackIndex].id
    : scan.subject.query;
}

function ScanStatus({ scan }: { scan: RoyaltyScan }) {
  if (scan.isComplete) {
    return "Scan complete, every society matched";
  }

  const society = scannedSocieties[scan.checkedCount];

  return (
    <>
      Checking {society.name}
      <span className="max-sm:hidden">, {society.country}</span>…
    </>
  );
}

/** The player under the network: the record being scanned, its waveform and its preview. */
export function ScanPlayer({ scan, previewSong }: ScanPlayerProps) {
  const audioPreview = useAudioPreview();
  const isPreviewPlaying =
    previewSong !== null &&
    audioPreview.song?.id === previewSong.id &&
    audioPreview.status === "playing";

  return (
    <div>
      <TrackPlate
        subject={scan.subject}
        scanId={scan.runId}
        isSpinning={!scan.isComplete || isPreviewPlaying}
        status={<ScanStatus scan={scan} />}
        action={
          <AnimatePresence mode="wait" initial={false}>
            {previewSong && (
              <m.div
                key={previewSong.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  transition: { ...landingSpring, delay: recordChange.arriveSeconds },
                }}
                exit={{ scale: 0, opacity: 0, transition: { duration: recordChange.clearSeconds } }}
              >
                <PreviewButton song={previewSong} />
              </m.div>
            )}
          </AnimatePresence>
        }
      />

      <div className="mt-4">
        <Waveform
          seed={waveformSeed(scan)}
          chapterCount={scan.societyCount}
          scanId={scan.runId}
          progress={scanProgress(scan)}
          durationMs={scan.stepDurationMs}
          isLive={isPreviewPlaying}
        />
        <ScanChapters scan={scan} />
      </div>

      <AnimatePresence initial={false}>
        {scan.subject.kind === "artist" && scan.isComplete && (
          <m.div
            key="artist-result"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={swapTransition}
          >
            <p className="text-sm text-ink-muted">Create a free account to see what’s waiting.</p>
            <a
              href={signUpLinkForArtist(scan.subject.query)}
              className={buttonClassName({ variant: "primary", size: "small" })}
            >
              See my royalties
            </a>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
