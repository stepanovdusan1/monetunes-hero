import { m, useInView, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

import { useAudioPreview } from "../../audio/use-audio-preview";
import { externalLinks } from "../../content/links";
import { useArtistLookup } from "../../hooks/use-artist-lookup";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion";
import { useRoyaltyScan } from "../../hooks/use-royalty-scan";
import { useSubjectPreview } from "../../hooks/use-subject-preview";
import { EASE_OUT_EXPO, revealTransition } from "../../lib/motion";
import { ScanConsole } from "../scan/ScanConsole";
import { buttonClassName } from "../ui/button-styles";
import { ArtistSearch } from "./ArtistSearch";
import { HeroBackdrop } from "./HeroBackdrop";
import { HeroHeadline } from "./HeroHeadline";
import { SocietyMarquee } from "./SocietyMarquee";
import { SoundWall } from "./SoundWall";

const HERO_TITLE_ID = "hero-title";

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isHeroInView = useInView(heroRef, { amount: 0.2 });
  const audioPreview = useAudioPreview();
  // While any preview plays or waits paused, the record on screen stays put.
  const scan = useRoyaltyScan({
    isRunning: isHeroInView,
    isHoldingRecord: audioPreview.song !== null,
  });
  const startArtistScan = useArtistLookup(scan);
  const scanSubject = scan.subject;
  const previewSong = useSubjectPreview(scanSubject);

  // As the hero scrolls away, the copy drifts up and the network tips back into the page.
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const cardRotateX = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const cardScale = useTransform(scrollYProgress, [0, 1], [1, 0.84]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const copyScrollStyle = prefersReducedMotion ? undefined : { y: copyY, opacity: copyOpacity };
  const cardScrollStyle = prefersReducedMotion
    ? undefined
    : { rotateX: cardRotateX, scale: cardScale, y: cardY, transformPerspective: 1600 };

  return (
    <section ref={heroRef} aria-labelledby={HERO_TITLE_ID} className="relative isolate pb-14">
      <HeroBackdrop />

      {/* The sound wall spans the full width and stands on the marquee's top line. */}
      <div className="relative">
        <SoundWall />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 pt-10 pb-16 md:pt-16 lg:min-h-[calc(100dvh-6rem-9rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pt-8 lg:pb-20 xl:gap-20">
          <m.div style={copyScrollStyle}>
            <HeroHeadline id={HERO_TITLE_ID} />

            <m.p
              className="mt-7 max-w-[44ch] text-lg leading-relaxed text-ink-muted md:text-xl"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...revealTransition, delay: 0.3 }}
            >
              Monetunes scans 200+ collection societies to find black box royalties that belong to
              you. Keep 100% ownership.
            </m.p>

            <m.div
              className="mt-9"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...revealTransition, delay: 0.4 }}
            >
              <ArtistSearch
                onScanArtist={startArtistScan}
                scannedArtist={scanSubject.kind === "artist" ? scanSubject : null}
              />

              <p className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 text-base text-ink-muted">
                Label, publisher or manager?
                <a
                  href={externalLinks.bookDemo}
                  className={buttonClassName({ variant: "outline", size: "medium" })}
                >
                  Book a demo
                </a>
              </p>
            </m.div>
          </m.div>

          <m.div
            className="grid grid-cols-1"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.35 }}
          >
            <m.div className="mx-auto w-full max-w-xl lg:mr-0" style={cardScrollStyle}>
              <ScanConsole scan={scan} previewSong={previewSong} />
            </m.div>
          </m.div>
        </div>
      </div>

      <SocietyMarquee />
    </section>
  );
}
