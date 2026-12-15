import { SOCIETY_COUNT_LABEL, societyCodes } from "../../content/societies";
import { Marquee } from "../ui/Marquee";

function SocietyChipList() {
  return (
    <ul className="flex shrink-0 gap-3 pr-3">
      {societyCodes.map((society) => (
        <li
          key={society.code}
          className="flex items-baseline gap-2 rounded-md border border-line bg-surface/60 px-3.5 py-2 whitespace-nowrap"
        >
          <span className="text-sm font-semibold text-ink-muted">{society.code}</span>
          <span className="text-xs text-ink-faint">{society.currency}</span>
        </li>
      ))}
    </ul>
  );
}

/** An endless row of the societies Monetunes reconciles with. */
export function SocietyMarquee() {
  return (
    <div className="mx-auto max-w-7xl px-6">
      <div className="border-t border-line pt-8">
        <p className="text-sm text-ink-muted">
          We reconcile across {SOCIETY_COUNT_LABEL} societies, each paying in its own currency.
        </p>
        <Marquee label="the row of societies" className="mt-5">
          <SocietyChipList />
        </Marquee>
      </div>
    </div>
  );
}
