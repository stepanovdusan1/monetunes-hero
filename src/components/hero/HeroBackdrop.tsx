/**
 * The light behind the hero: a low red glow toward the network. The sound wall in front of
 * it does the moving.
 */
export function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute top-[8%] right-[-12%] size-176 rounded-full bg-brand/14 blur-[140px] max-lg:top-[46%] max-lg:right-[-30%] max-lg:size-120" />
    </div>
  );
}
