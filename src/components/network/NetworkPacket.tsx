import { animate, m, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

import { pointAlongPolyline } from "../../lib/polyline";
import type { Point } from "../../lib/polyline";

/** Starts slow at the society and speeds into the core, like a payment being pulled home. */
const PACKET_EASE = [0.45, 0, 0.8, 0.4] as const;

interface NetworkPacketProps {
  trace: readonly Point[];
  durationSeconds: number;
  /** The payout currency the packet carries, shown above it. */
  label?: string;
  onArrive: () => void;
}

/** A bright pulse that rides one trace from a society into the Monetunes core. */
export function NetworkPacket({ trace, durationSeconds, label, onArrive }: NetworkPacketProps) {
  const progress = useMotionValue(0);
  const x = useTransform(progress, (share) => pointAlongPolyline(trace, share).x);
  const y = useTransform(progress, (share) => pointAlongPolyline(trace, share).y);
  const opacity = useTransform(progress, [0, 0.08, 0.9, 1], [0, 1, 1, 0]);
  const onArriveRef = useRef(onArrive);

  useEffect(() => {
    onArriveRef.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    const controls = animate(progress, 1, {
      duration: durationSeconds,
      ease: PACKET_EASE,
      onComplete: () => onArriveRef.current(),
    });

    return () => controls.stop();
  }, [progress, durationSeconds]);

  return (
    <m.g style={{ x, y, opacity }}>
      <circle r={11} className="fill-brand/25" />
      <circle r={4.5} className="fill-white" />
      {label && (
        <text
          y={-16}
          textAnchor="middle"
          className="fill-ink text-[12px] font-semibold tracking-wide"
        >
          {label}
        </text>
      )}
    </m.g>
  );
}
