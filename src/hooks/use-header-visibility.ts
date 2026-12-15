import { useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";

/** Below this, the header always shows: the visitor is at the top of the page. */
const ALWAYS_SHOWN_PIXELS = 160;
/** Past this, the header gets its glass, so it stays readable over the page. */
const SCROLLED_PIXELS = 12;

interface HeaderVisibility {
  isScrolled: boolean;
  isHidden: boolean;
}

/** The header steps aside while the visitor reads down the page and returns as they scroll up. */
export function useHeaderVisibility(): HeaderVisibility {
  const { scrollY } = useScroll();
  const [visibility, setVisibility] = useState<HeaderVisibility>({
    isScrolled: false,
    isHidden: false,
  });

  useMotionValueEvent(scrollY, "change", (scrollTop) => {
    const isScrollingDown = scrollTop > (scrollY.getPrevious() ?? 0);
    const isScrolled = scrollTop > SCROLLED_PIXELS;
    const isHidden = isScrollingDown && scrollTop > ALWAYS_SHOWN_PIXELS;

    setVisibility((current) =>
      current.isScrolled === isScrolled && current.isHidden === isHidden
        ? current
        : { isScrolled, isHidden },
    );
  });

  return visibility;
}
