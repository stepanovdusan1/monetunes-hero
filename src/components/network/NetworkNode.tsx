import { AnimatePresence, m } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";

import { CheckIcon } from "../ui/icons";

export type NodeStatus = "idle" | "queued" | "checking" | "matched";

const RING_RADIUS = 48;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface NetworkNodeProps {
  status: NodeStatus;
  /** Where in its gentle bob the society starts, so the orbit never moves in step. */
  floatDelaySeconds: number;
  style: CSSProperties;
  children: ReactNode;
}

/** A society in the network: its logo in a circle, ringed by where the scan has got to. */
export function NetworkNode({ status, floatDelaySeconds, style, children }: NetworkNodeProps) {
  return (
    <div
      className="absolute aspect-square -translate-1/2 rounded-full border border-line bg-surface shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] motion-safe:animate-node-float"
      style={{ ...style, animationDelay: `${floatDelaySeconds}s` }}
    >
      <div className="@container grid size-full place-items-center overflow-hidden rounded-full p-[22%]">
        {children}
      </div>

      <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-[7%] size-[114%]">
        <circle
          cx={50}
          cy={50}
          r={RING_RADIUS}
          fill="none"
          strokeWidth={1.5}
          className={`transition-[stroke] duration-500 ${status === "matched" ? "stroke-brand" : "stroke-line"}`}
        />
        {status === "checking" && (
          <circle
            cx={50}
            cy={50}
            r={RING_RADIUS}
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray={`${RING_CIRCUMFERENCE * 0.22} ${RING_CIRCUMFERENCE}`}
            className="origin-center animate-ring-spin stroke-brand"
          />
        )}
      </svg>

      <AnimatePresence>
        {status === "matched" && (
          <m.span
            className="absolute -top-[2%] -right-[2%] grid size-[30%] place-items-center rounded-full bg-brand text-white shadow-[0_0_0_3px_var(--color-canvas)]"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 22 }}
          >
            <CheckIcon className="size-[62%]" strokeWidth={3} />
          </m.span>
        )}
      </AnimatePresence>
    </div>
  );
}
