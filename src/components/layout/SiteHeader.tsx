import { m } from "framer-motion";
import type { MouseEvent, PointerEvent } from "react";
import { useCallback, useRef, useState } from "react";

import { externalLinks, primaryNavigation } from "../../content/links";
import { useHeaderVisibility } from "../../hooks/use-header-visibility";
import { usePointerGlare } from "../../hooks/use-pointer-glare";
import { swapTransition } from "../../lib/motion";
import { MonetunesLogo } from "../brand/MonetunesLogo";
import { buttonClassName } from "../ui/button-styles";
import { MenuToggleIcon } from "./MenuToggleIcon";
import { MobileMenu } from "./MobileMenu";
import type { CircleOrigin } from "./MobileMenu";
import { NavigationHoverPill } from "./NavigationHoverPill";
import type { PillTarget } from "./NavigationHoverPill";

const MOBILE_MENU_ID = "mobile-menu";

const desktopLinkClassName =
  "relative py-2 text-base text-ink-muted transition-colors hover:text-ink";

const hiddenPill: PillTarget = { left: 0, width: 0, isVisible: false, isJump: true };

/**
 * The site header. Clear at the top of the page, glass once the page moves; it steps aside
 * while the visitor reads down and returns when they scroll up.
 */
export function SiteHeader() {
  const [menuOrigin, setMenuOrigin] = useState<CircleOrigin | null>(null);
  const [pill, setPill] = useState<PillTarget>(hiddenPill);
  const { isScrolled, isHidden } = useHeaderVisibility();
  const barRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  usePointerGlare(barRef);

  const isMenuOpen = menuOrigin !== null;
  const isShown = !isHidden || isMenuOpen;
  const hasGlass = isScrolled && isShown && !isMenuOpen;
  const closeMenu = useCallback(() => setMenuOrigin(null), []);

  function toggleMenu(event: MouseEvent<HTMLButtonElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const center = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
    setMenuOrigin((origin) => (origin ? null : center));
  }

  function movePillTo(event: PointerEvent<HTMLLIElement>) {
    const item = event.currentTarget;
    setPill((current) => ({
      left: item.offsetLeft,
      width: item.offsetWidth,
      isVisible: true,
      isJump: !current.isVisible,
    }));
  }

  return (
    // The header keeps its place in the flow but lets clicks through where the bar has moved off.
    <header className="pointer-events-none sticky top-0 z-40">
      <m.div
        ref={barRef}
        initial={false}
        animate={{ y: isShown ? "0%" : "-100%" }}
        transition={swapTransition}
        className="pointer-events-auto relative z-10"
      >
        <div
          aria-hidden="true"
          className={`glass-surface absolute inset-0 transition-opacity duration-300 ${hasGlass ? "opacity-100" : "opacity-0"}`}
        />

        <div className="relative mx-auto flex h-20 max-w-7xl items-center gap-4 px-6 md:h-24 xl:gap-10">
          <a href="/" className="shrink-0 rounded-sm">
            {/* On the red menu the logo turns white, as the mark does on red elsewhere. */}
            <MonetunesLogo
              className={`h-7 w-auto transition-[filter] duration-300 ${isMenuOpen ? "brightness-0 invert" : ""}`}
            />
          </a>

          <nav aria-label="Main" className="hidden xl:block">
            <ul
              className="relative flex items-center gap-8"
              onPointerLeave={() => setPill((current) => ({ ...current, isVisible: false }))}
            >
              <NavigationHoverPill target={pill} />
              {primaryNavigation.map((item) => (
                <li key={item.href} onPointerEnter={movePillTo} className="relative">
                  <a href={item.href} className={desktopLinkClassName}>
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="relative">
                <a
                  href={externalLinks.royaltyCalculator}
                  className="rounded-md border border-brand/40 px-3.5 py-2 text-base font-semibold text-brand-text transition-colors hover:border-brand hover:bg-brand hover:text-white"
                >
                  Free royalty calculator
                </a>
              </li>
            </ul>
          </nav>

          <div className="ml-auto hidden items-center gap-6 xl:flex">
            <a
              href={externalLinks.bookDemo}
              className={buttonClassName({ variant: "primary", size: "small" })}
            >
              Book a demo
            </a>
            <span aria-hidden="true" className="h-6 w-px bg-line-strong" />
            <a
              href={externalLinks.signIn}
              className={buttonClassName({ variant: "quiet", size: "small" })}
            >
              Sign in
            </a>
            <a
              href={externalLinks.signUp}
              className={buttonClassName({ variant: "outline", size: "small" })}
            >
              Sign up
            </a>
          </div>

          <div className="ml-auto flex items-center gap-2 xl:hidden">
            <a
              href={externalLinks.signUp}
              className={buttonClassName({ variant: "outline", size: "small" })}
            >
              Sign up
            </a>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={isMenuOpen}
              aria-controls={MOBILE_MENU_ID}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              onClick={toggleMenu}
              className="grid size-11 place-items-center rounded-md text-ink transition-colors hover:bg-ink/10"
            >
              <MenuToggleIcon isOpen={isMenuOpen} />
            </button>
          </div>
        </div>
      </m.div>

      <MobileMenu
        id={MOBILE_MENU_ID}
        origin={menuOrigin}
        onClose={closeMenu}
        toggleRef={toggleRef}
      />
    </header>
  );
}
