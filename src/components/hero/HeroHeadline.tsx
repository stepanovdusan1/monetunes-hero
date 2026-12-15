import { m } from "framer-motion";

import { revealTransition } from "../../lib/motion";

interface HeadlineSegment {
  text: string;
  isBrandHighlight?: boolean;
}

/** Monetunes' own headline, with "owed" in brand red as on the live site. */
const headlineLines: readonly HeadlineSegment[][] = [
  [{ text: "Find royalties" }],
  [{ text: "you’re " }, { text: "owed", isBrandHighlight: true }, { text: "." }],
];

interface HeroHeadlineProps {
  id: string;
}

export function HeroHeadline({ id }: HeroHeadlineProps) {
  return (
    <h1 id={id} className="text-display text-ink">
      {headlineLines.map((line, lineIndex) => (
        // The extra bottom padding keeps descenders inside the clipping mask.
        <span key={lineIndex} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
          <m.span
            className="block"
            initial={{ y: "110%" }}
            animate={{ y: "0%" }}
            transition={{ ...revealTransition, delay: 0.08 + lineIndex * 0.09 }}
          >
            {line.map((segment) => (
              <span
                key={segment.text}
                className={segment.isBrandHighlight ? "text-brand" : undefined}
              >
                {segment.text}
              </span>
            ))}
          </m.span>
        </span>
      ))}
    </h1>
  );
}
