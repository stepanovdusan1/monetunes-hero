import { m, useSpring } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

import { useAudioFrames } from "../../audio/use-audio-preview";
import { SOCIETY_COUNT_LABEL, scannedSocieties } from "../../content/societies";
import { usePointerTilt } from "../../hooks/use-pointer-tilt";
import type { RoyaltyScan } from "../../hooks/use-royalty-scan";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion";
import { heroPulse } from "../../lib/pulses";
import { MonetunesMark } from "../brand/MonetunesMark";
import { NetworkNode } from "./NetworkNode";
import type { NodeStatus } from "./NetworkNode";
import { NetworkPacket } from "./NetworkPacket";
import { NetworkTrace } from "./NetworkTrace";
import { SoundRings } from "./SoundRings";
import type { SoundRing } from "./SoundRings";
import {
  FIRST_NODE_ANGLE,
  NETWORK_CORE,
  NETWORK_HEIGHT,
  NETWORK_NODE_DIAMETER,
  NETWORK_ORBIT,
  NETWORK_WIDTH,
  NODE_ANGLE_STEP,
  networkNodes,
  toPercent,
} from "./network-geometry";

/** The sixth society stands for every other society Monetunes collects from. */
const OTHER_SOCIETIES_INDEX = 5;
const PACKET_SECONDS = 1.1;
const CORE_KICK_SCALE = 1.08;
const BEAT_KICK_SCALE = 1.12;
/** Enough pulses to feel like music, few enough that the spokes stay readable. */
const MAX_PACKETS_IN_FLIGHT = 8;
const MAX_RINGS_IN_FLIGHT = 6;
/** A wider ring of faint ticks outside the orbit, like the grooves past a record's label. */
const OUTER_ORBIT_SCALE = 1.22;
/** The beam reaches a little past the orbit and fades there. */
const BEAM_REACH = 1.12;
const BEAM_SPRING = { stiffness: 55, damping: 14 };

interface ActivePacket {
  id: number;
  nodeIndex: number;
  label?: string;
}

function nodeStatus(nodeIndex: number, scan: RoyaltyScan): NodeStatus {
  if (nodeIndex === OTHER_SOCIETIES_INDEX) {
    return scan.isComplete ? "matched" : "idle";
  }

  if (nodeIndex < scan.checkedCount) {
    return "matched";
  }

  return nodeIndex === scan.checkedCount ? "checking" : "queued";
}

/**
 * Where the scan's beam points, in degrees clockwise from straight up. Each new scan adds a
 * whole turn, so the beam always sweeps forward, never back.
 */
function beamRotation(scan: RoyaltyScan): number {
  const angle = FIRST_NODE_ANGLE + scan.runId * 360 + scan.checkedCount * NODE_ANGLE_STEP;
  return angle + 90;
}

const coreWidth = `${(NETWORK_CORE.size / NETWORK_WIDTH) * 100}%`;
const beamWidth = `${((NETWORK_ORBIT.radiusX * 2 * BEAM_REACH) / NETWORK_WIDTH) * 100}%`;

interface RoyaltyNetworkProps {
  scan: RoyaltyScan;
}

/**
 * Monetunes' society map as an orbit seen at an angle: a beam sweeps round to each society
 * as the scan checks it, every match sends its currency down a spoke into the core, and the
 * core answers like a speaker, ringing out across the orbit and onto the sound wall behind.
 */
export function RoyaltyNetwork({ scan }: RoyaltyNetworkProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { rotateX, rotateY, handlePointerMove, handlePointerLeave } = usePointerTilt();
  const coreScale = useSpring(1, { stiffness: 520, damping: 14 });
  const beamRotate = useSpring(beamRotation(scan), BEAM_SPRING);
  const [packets, setPackets] = useState<ActivePacket[]>([]);
  const [rings, setRings] = useState<SoundRing[]>([]);
  const lastPacketId = useRef(0);
  const lastRingId = useRef(0);
  const coreGlowRef = useRef<HTMLSpanElement>(null);
  const previousCheckedCount = useRef(scan.checkedCount);
  const rotation = beamRotation(scan);

  useEffect(() => {
    beamRotate.set(rotation);
  }, [beamRotate, rotation]);

  const launchPacket = useCallback(
    (nodeIndex: number, label?: string) => {
      if (prefersReducedMotion) {
        return;
      }

      lastPacketId.current += 1;
      const packet = { id: lastPacketId.current, nodeIndex, label };
      setPackets((current) =>
        current.length < MAX_PACKETS_IN_FLIGHT ? [...current, packet] : current,
      );
    },
    [prefersReducedMotion],
  );

  const ringOut = useCallback(
    (strength: number) => {
      if (prefersReducedMotion) {
        return;
      }

      lastRingId.current += 1;
      const ring = { id: lastRingId.current, strength };
      setRings((current) => [...current, ring].slice(-MAX_RINGS_IN_FLIGHT));
      heroPulse.send(strength);
    },
    [prefersReducedMotion],
  );

  const handleArrival = useCallback(
    (arrived: ActivePacket) => {
      setPackets((current) => current.filter((packet) => packet.id !== arrived.id));
      coreScale.jump(CORE_KICK_SCALE);
      coreScale.set(1);

      // A match rings out across the orbit; the pulses a song sends ring on the beat instead.
      if (arrived.label) {
        ringOut(1);
      }
    },
    [coreScale, ringOut],
  );

  const handleRingDone = useCallback((ringId: number) => {
    setRings((current) => current.filter((ring) => ring.id !== ringId));
  }, []);

  // Every new match sends that society's currency home; a finished scan adds the rest.
  useEffect(() => {
    if (scan.checkedCount > previousCheckedCount.current) {
      const matchedIndex = scan.checkedCount - 1;
      launchPacket(matchedIndex, scannedSocieties[matchedIndex].currency);

      if (scan.checkedCount === scan.societyCount) {
        launchPacket(OTHER_SOCIETIES_INDEX);
      }
    }

    previousCheckedCount.current = scan.checkedCount;
  }, [scan.checkedCount, scan.societyCount, launchPacket]);

  // While a preview plays, the core's glow follows the bass and each beat rings out.
  useAudioFrames((frame) => {
    const glow = coreGlowRef.current;

    if (!frame) {
      glow?.style.removeProperty("opacity");
      glow?.style.removeProperty("transform");
      return;
    }

    glow?.style.setProperty("opacity", String(0.45 + frame.bass * 0.55));
    glow?.style.setProperty("transform", `scale(${0.9 + frame.bass * 0.45})`);

    if (frame.isBeat) {
      coreScale.jump(BEAT_KICK_SCALE);
      coreScale.set(1);
      ringOut(0.55);
      launchPacket(Math.floor(Math.random() * networkNodes.length));
    }
  }, !prefersReducedMotion);

  const drawSeconds = (scan.stepDurationMs / 1000) * 0.85;

  return (
    <m.figure
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ rotateX, rotateY, transformPerspective: 1400 }}
      className="relative aspect-[600/440] w-full"
    >
      <figcaption className="sr-only">
        Monetunes connected to PRS for Music, GEMA, SACEM, ASCAP, JASRAC and {SOCIETY_COUNT_LABEL}{" "}
        other collection societies. {scan.checkedCount} of {scan.societyCount} matched in this
        example scan.
      </figcaption>

      <svg
        viewBox={`0 0 ${NETWORK_WIDTH} ${NETWORK_HEIGHT}`}
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      >
        <g fill="none">
          <ellipse
            cx={NETWORK_CORE.x}
            cy={NETWORK_CORE.y}
            rx={NETWORK_ORBIT.radiusX}
            ry={NETWORK_ORBIT.radiusY}
            strokeWidth={1.5}
            strokeDasharray="2 12"
            className="stroke-line-strong motion-safe:animate-orbit-flow"
          />
          <ellipse
            cx={NETWORK_CORE.x}
            cy={NETWORK_CORE.y}
            rx={NETWORK_ORBIT.radiusX * OUTER_ORBIT_SCALE}
            ry={NETWORK_ORBIT.radiusY * OUTER_ORBIT_SCALE}
            strokeWidth={1}
            strokeDasharray="1 9"
            className="stroke-line [animation-direction:reverse] [animation-duration:70s] motion-safe:animate-orbit-flow"
          />
        </g>
        <SoundRings rings={rings} onRingDone={handleRingDone} />
      </svg>

      {/*
        The scan's beam, flattened to the orbit's angle so it sweeps across the same plane. The
        round clip keeps the turning square's corners from widening the page on small screens.
      */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute aspect-square -translate-1/2 overflow-hidden rounded-full"
        style={{
          ...toPercent(NETWORK_CORE),
          width: beamWidth,
          scale: `1 ${NETWORK_ORBIT.radiusY / NETWORK_ORBIT.radiusX}`,
        }}
      >
        <m.div
          className="size-full rounded-full bg-[conic-gradient(from_0deg,transparent_0deg_300deg,--alpha(var(--color-brand)/38%)_360deg)] mask-[radial-gradient(closest-side,black_45%,transparent)]"
          style={{ rotate: beamRotate }}
          initial={false}
          animate={{ opacity: scan.isComplete || prefersReducedMotion ? 0 : 1 }}
          transition={{ duration: 0.8 }}
        />
      </div>

      <svg
        viewBox={`0 0 ${NETWORK_WIDTH} ${NETWORK_HEIGHT}`}
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      >
        {networkNodes.map((node, nodeIndex) => {
          const status = nodeStatus(nodeIndex, scan);

          return (
            <NetworkTrace
              key={nodeIndex}
              trace={node.trace}
              isLit={status === "checking" || status === "matched"}
              drawSeconds={drawSeconds}
              idlePulseOffsetSeconds={nodeIndex * 0.77}
              hasIdlePulse={!prefersReducedMotion}
            />
          );
        })}

        {packets.map((packet) => (
          <NetworkPacket
            key={packet.id}
            trace={networkNodes[packet.nodeIndex].trace}
            durationSeconds={PACKET_SECONDS}
            label={packet.label}
            onArrive={() => handleArrival(packet)}
          />
        ))}
      </svg>

      <div aria-hidden="true">
        {networkNodes.map((node, nodeIndex) => (
          <NetworkNode
            key={nodeIndex}
            status={nodeStatus(nodeIndex, scan)}
            floatDelaySeconds={nodeIndex * -0.9}
            style={{
              ...toPercent(node.position),
              width: `${((NETWORK_NODE_DIAMETER * node.depthScale) / NETWORK_WIDTH) * 100}%`,
            }}
          >
            {nodeIndex === OTHER_SOCIETIES_INDEX ? (
              <span className="text-[44cqw] font-extrabold tracking-tight text-brand-text">
                {SOCIETY_COUNT_LABEL}
              </span>
            ) : (
              <img
                src={scannedSocieties[nodeIndex].logoSrc}
                alt=""
                width={256}
                height={256}
                className="size-full object-contain"
              />
            )}
          </NetworkNode>
        ))}

        <m.div
          data-network-core
          className="absolute aspect-square -translate-1/2"
          style={{ ...toPercent(NETWORK_CORE), width: coreWidth, scale: coreScale }}
        >
          <span
            ref={coreGlowRef}
            className="absolute -inset-[55%] rounded-full bg-[radial-gradient(closest-side,--alpha(var(--color-brand)/45%),transparent)] opacity-70"
          />
          <div className="relative grid size-full place-items-center rounded-[24%] bg-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_20px_50px_-10px_--alpha(var(--color-brand)/60%)]">
            <MonetunesMark isWhite className="size-[52%]" />
          </div>
        </m.div>
      </div>
    </m.figure>
  );
}
