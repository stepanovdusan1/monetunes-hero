import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";

import { AudioPreviewProvider } from "./audio/AudioPreviewProvider";
import { Hero } from "./components/hero/Hero";
import { SiteHeader } from "./components/layout/SiteHeader";

const MAIN_CONTENT_ID = "main-content";

export function App() {
  return (
    // LazyMotion with the DOM feature set keeps Framer Motion's share of the bundle small;
    // "strict" fails loudly if a full `motion` component sneaks back in.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <AudioPreviewProvider>
          {/* React 19 lifts these into <head>. */}
          <title>Monetunes | Collect every royalty you’re owed</title>
          <meta
            name="description"
            content="Monetunes scans 200+ collection societies to find black box royalties that belong to you. Keep 100% ownership."
          />
          <a
            href={`#${MAIN_CONTENT_ID}`}
            className="sr-only rounded-md bg-ink px-4 py-2 font-semibold text-canvas focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id={MAIN_CONTENT_ID} className="overflow-x-clip">
            <Hero />
          </main>
        </AudioPreviewProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
