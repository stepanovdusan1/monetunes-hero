import type { CSSProperties } from "react";

import type { CertificationMetal } from "../../content/catalog";
import { MonetunesMark } from "../brand/MonetunesMark";

/** A conic sweep reads as polished metal, and its highlight shows the disc turning. */
function metalSurface(metal: CertificationMetal): CSSProperties {
  const deep = `var(--color-${metal}-deep)`;
  const light = `var(--color-${metal}-light)`;

  return {
    backgroundImage: [
      "repeating-radial-gradient(circle, rgb(0 0 0 / 0.16) 0 1px, transparent 1px 3px)",
      `conic-gradient(from 20deg, ${deep}, ${light}, ${deep} 30%, ${light} 55%, ${deep} 75%, ${light} 90%, ${deep})`,
    ].join(", "),
  };
}

interface CertificationDiscProps {
  metal: CertificationMetal;
  isSpinning: boolean;
  className?: string;
}

/** The gold or platinum record that peeks out from behind a cover, as on monetunes.com. */
export function CertificationDisc({ metal, isSpinning, className = "" }: CertificationDiscProps) {
  return (
    <div
      aria-hidden="true"
      // Pausing the loop, rather than removing it, stops the record where it is instead of
      // snapping it back to the start.
      className={`${className} grid animate-vinyl-spin place-items-center rounded-full shadow-[0_8px_24px_rgb(0_0_0/0.5)] ${isSpinning ? "" : "[animation-play-state:paused]"}`}
      style={metalSurface(metal)}
    >
      <div className="grid size-[32%] place-items-center rounded-full bg-canvas">
        <MonetunesMark className="size-[56%]" />
      </div>
    </div>
  );
}
