import { AnimatePresence, m } from "framer-motion";
import type { Variants } from "framer-motion";
import type { ReactNode } from "react";

import { certifiedTracks } from "../../content/catalog";
import type { ScanSubject } from "../../hooks/use-royalty-scan";
import { initialsOf } from "../../lib/initials";
import { EASE_OUT_EXPO, landingSpring, recordChange } from "../../lib/motion";
import { CertificationDisc } from "./CertificationDisc";

interface TrackPlateProps {
  subject: ScanSubject;
  scanId: number;
  isSpinning: boolean;
  status: ReactNode;
  /** A control at the row's end, such as the preview button. */
  action?: ReactNode;
}

/**
 * A record change in four beats, like a changer arm: the disc slides back into its sleeve,
 * the sleeve leaves to the left, the next one lands from the right, and its disc slides out.
 */
const sleeveVariants: Variants = {
  hidden: { opacity: 0, x: "55%", rotate: 6, scale: 0.9 },
  shown: {
    opacity: 1,
    x: "0%",
    rotate: 0,
    scale: 1,
    transition: { ...landingSpring, when: "beforeChildren" },
  },
  leaving: {
    opacity: 0,
    x: "-45%",
    rotate: -6,
    scale: 0.9,
    transition: {
      duration: recordChange.arriveSeconds - recordChange.clearSeconds,
      ease: [0.55, 0, 0.75, 0.2],
      when: "afterChildren",
    },
  },
};

const discVariants: Variants = {
  hidden: { x: "0%" },
  shown: { x: "40%", transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
  leaving: { x: "0%", transition: { duration: recordChange.clearSeconds, ease: "easeIn" } },
};

const detailsVariants: Variants = {
  hidden: {},
  shown: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: recordChange.arriveSeconds - recordChange.clearSeconds,
    },
  },
  leaving: { transition: { staggerChildren: 0.04 } },
};

/** Each line of text rises out of its own slot, like a display changing track. */
const lineVariants: Variants = {
  hidden: { y: "105%" },
  shown: { y: "0%", transition: { duration: 0.65, ease: EASE_OUT_EXPO } },
  leaving: {
    y: "-105%",
    transition: { duration: recordChange.clearSeconds - 0.04, ease: "easeIn" },
  },
};

const coverShadow = "shadow-[0_14px_34px_rgb(0_0_0/0.6)]";

function SubjectCover({ subject }: { subject: ScanSubject }) {
  if (subject.kind === "catalog") {
    const track = certifiedTracks[subject.trackIndex];

    return (
      <img
        src={track.coverSrc}
        alt={`${track.title} cover art`}
        width={256}
        height={256}
        className={`relative size-full rounded-md object-cover ${coverShadow}`}
      />
    );
  }

  const imageUrl = subject.photoUrl ?? subject.song?.artworkUrl;

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={subject.photoUrl ? subject.label : `${subject.song?.title} cover art`}
        width={300}
        height={300}
        referrerPolicy="no-referrer"
        className={`relative size-full object-cover ${subject.photoUrl ? "rounded-full" : "rounded-md"} ${coverShadow}`}
      />
    );
  }

  return (
    <div
      className={`relative grid size-full place-items-center rounded-md bg-brand text-2xl font-extrabold tracking-tight text-white ${coverShadow}`}
    >
      {initialsOf(subject.label)}
    </div>
  );
}

function subjectSubtitle(subject: ScanSubject): string {
  if (subject.kind === "catalog") {
    const track = certifiedTracks[subject.trackIndex];
    return `${track.artists}, RIAA ${track.certification}`;
  }

  return subject.song ? subject.song.title : "Your songs, every society";
}

function subjectTitle(subject: ScanSubject): string {
  return subject.kind === "catalog" ? certifiedTracks[subject.trackIndex].title : subject.label;
}

/** One line of the details, in a slot tall enough for descenders so no letter is clipped. */
function RevealLine({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="block overflow-hidden pb-[0.15em]">
      <m.span variants={lineVariants} className={`block ${className}`}>
        {children}
      </m.span>
    </span>
  );
}

/** The "now scanning" row: the record in its sleeve, its title and artist, and the status. */
export function TrackPlate({ subject, scanId, isSpinning, status, action }: TrackPlateProps) {
  const metal = subject.kind === "catalog" ? certifiedTracks[subject.trackIndex].metal : "platinum";

  return (
    <div className="flex items-center gap-4">
      <div className="relative size-16 shrink-0 sm:size-22">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={scanId}
            className="absolute inset-0"
            variants={sleeveVariants}
            initial="hidden"
            animate="shown"
            exit="leaving"
          >
            <m.div className="absolute inset-y-[5%] left-0 aspect-square" variants={discVariants}>
              <CertificationDisc metal={metal} isSpinning={isSpinning} className="size-full" />
            </m.div>
            <SubjectCover subject={subject} />
          </m.div>
        </AnimatePresence>
      </div>

      <div className="min-w-0 flex-1 pl-7 sm:pl-10">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={scanId}
            variants={detailsVariants}
            initial="hidden"
            animate="shown"
            exit="leaving"
          >
            <RevealLine className="truncate text-base font-semibold text-ink sm:text-xl">
              {subjectTitle(subject)}
            </RevealLine>
            {/* Wraps rather than truncates, so the certification is never cut off on phones. */}
            <RevealLine className="text-sm text-pretty text-ink-muted sm:truncate sm:text-base">
              {subjectSubtitle(subject)}
            </RevealLine>
          </m.div>
        </AnimatePresence>
        <p className="mt-1 truncate text-xs text-ink-faint sm:text-sm">{status}</p>
      </div>

      {action}
    </div>
  );
}
