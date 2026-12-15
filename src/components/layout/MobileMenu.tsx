import { AnimatePresence, m } from "framer-motion";
import type { RefObject } from "react";
import { useEffect, useRef } from "react";

import { externalLinks, primaryNavigation } from "../../content/links";
import type { NavigationItem } from "../../content/links";
import { EASE_OUT_EXPO } from "../../lib/motion";
import { buttonClassName } from "../ui/button-styles";

/** From this width on the header shows the links itself, and the menu is hidden. */
const WIDE_HEADER_QUERY = "(min-width: 80rem)";
/** The page behind the open menu, made unreachable so focus stays inside the menu. */
const PAGE_CONTENT_SELECTOR = "main";

const menuItems: readonly NavigationItem[] = [
  ...primaryNavigation,
  { label: "Free royalty calculator", href: externalLinks.royaltyCalculator },
];

const linkClassName =
  "inline-block py-2 text-[clamp(2.25rem,10vw,3.5rem)] leading-tight font-extrabold tracking-[-0.04em] text-white transition-transform duration-300 hover:translate-x-2";

/** A point on the screen the menu's circle grows from, in pixels. */
export interface CircleOrigin {
  x: number;
  y: number;
}

/** A circle around the origin; 150% reaches past the farthest corner of any screen. */
function circleAt({ x, y }: CircleOrigin, size: "0%" | "150%"): string {
  return `circle(${size} at ${x}px ${y}px)`;
}

interface MobileMenuProps {
  id: string;
  /** Where the open menu grows from, or null while it is closed. */
  origin: CircleOrigin | null;
  onClose: () => void;
  /** The button that opens the menu, where focus returns to. */
  toggleRef: RefObject<HTMLButtonElement | null>;
}

function setPageContentInert(isInert: boolean) {
  document.querySelectorAll<HTMLElement>(PAGE_CONTENT_SELECTOR).forEach((element) => {
    element.inert = isInert;
  });
}

/**
 * The phone menu: a brand-red circle grows out of the menu button to fill the screen, and
 * the links rise in one after another. Escape closes it; focus moves in and comes back.
 */
export function MobileMenu({ id, origin, onClose, toggleRef }: MobileMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const isOpen = origin !== null;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const menu = menuRef.current;
    const toggle = toggleRef.current;
    document.documentElement.style.overflow = "hidden";
    setPageContentInert(true);
    menu?.querySelector("a")?.focus();

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const wideHeader = window.matchMedia(WIDE_HEADER_QUERY);
    window.addEventListener("keydown", closeOnEscape);
    wideHeader.addEventListener("change", onClose);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      wideHeader.removeEventListener("change", onClose);
      document.documentElement.style.removeProperty("overflow");
      setPageContentInert(false);

      // Only take focus back if it was inside the menu, not if a link moved it elsewhere.
      if (menu?.contains(document.activeElement)) {
        toggle?.focus();
      }
    };
  }, [isOpen, onClose, toggleRef]);

  return (
    <AnimatePresence>
      {origin && (
        <m.div
          ref={menuRef}
          id={id}
          initial={{ clipPath: circleAt(origin, "0%") }}
          animate={{ clipPath: circleAt(origin, "150%") }}
          exit={{
            clipPath: circleAt(origin, "0%"),
            transition: { duration: 0.45, ease: EASE_OUT_EXPO },
          }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="pointer-events-auto fixed inset-0 bg-brand xl:hidden"
        >
          <nav aria-label="Main" className="flex h-full flex-col px-6 pt-28 pb-8">
            <ul>
              {menuItems.map((item, index) => (
                <m.li
                  key={item.href}
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.12 + index * 0.05 }}
                >
                  <a href={item.href} className={linkClassName} onClick={onClose}>
                    {item.label}
                  </a>
                </m.li>
              ))}
            </ul>
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="mt-auto flex gap-3"
            >
              <a
                href={externalLinks.bookDemo}
                className={`${buttonClassName({ variant: "inverse", size: "large" })} flex-1`}
              >
                Book a demo
              </a>
              <a
                href={externalLinks.signIn}
                className={`${buttonClassName({ variant: "inverse-outline", size: "large" })} flex-1`}
              >
                Sign in
              </a>
            </m.div>
          </nav>
        </m.div>
      )}
    </AnimatePresence>
  );
}
