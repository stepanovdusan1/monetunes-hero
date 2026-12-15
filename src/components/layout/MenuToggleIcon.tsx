interface MenuToggleIconProps {
  isOpen: boolean;
}

const barClassName =
  "absolute left-0 h-0.5 rounded-full bg-current transition-[transform,opacity,width] duration-300 ease-out-expo";

/** Three lines that fold into a cross when the menu opens. */
export function MenuToggleIcon({ isOpen }: MenuToggleIconProps) {
  return (
    <span aria-hidden="true" className="relative block h-4 w-6">
      <span
        className={`${barClassName} top-0 w-6 ${isOpen ? "translate-y-[7px] rotate-45" : ""}`}
      />
      <span className={`${barClassName} top-[7px] w-6 ${isOpen ? "scale-x-0 opacity-0" : ""}`} />
      <span
        className={`${barClassName} bottom-0 ${isOpen ? "w-6 -translate-y-[7px] -rotate-45" : "w-4"}`}
      />
    </span>
  );
}
