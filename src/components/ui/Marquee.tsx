import { useState } from "react";
import type { ReactNode } from "react";

interface MarqueeProps {
  /** One run of the row; it is drawn twice, and the second copy is hidden from screen readers. */
  children: ReactNode;
  /** Names what moves, for the pause button. */
  label: string;
  className?: string;
}

/**
 * An endless row. It waits under a mouse or a finger, and a button that shows on keyboard
 * focus stops it for good. With reduced motion it stands still and scrolls by hand.
 */
export function Marquee({ children, label, className = "" }: MarqueeProps) {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsPaused((paused) => !paused)}
        className="sr-only rounded-md bg-ink px-3 py-2 text-sm font-semibold text-canvas focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-full focus-visible:left-0 focus-visible:z-10 focus-visible:mb-2 motion-reduce:hidden"
      >
        {isPaused ? `Play ${label}` : `Pause ${label}`}
      </button>
      <div className="group flex overflow-hidden mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:overflow-x-auto">
        <div
          className={`flex animate-marquee group-hover:[animation-play-state:paused] group-active:[animation-play-state:paused] ${isPaused ? "[animation-play-state:paused]" : ""}`}
        >
          {children}
          <div aria-hidden="true" className="flex shrink-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
