type ButtonVariant = "primary" | "outline" | "quiet" | "inverse" | "inverse-outline";
type ButtonSize = "small" | "medium" | "large";

interface ButtonStyleOptions {
  variant: ButtonVariant;
  size: ButtonSize;
}

const baseClassName =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors duration-200";

// Every button fills on hover, so it clearly answers the pointer before it is pressed.
const variantClassNames: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-white hover:text-brand",
  outline: "border border-line-strong text-ink hover:border-ink hover:bg-ink hover:text-canvas",
  quiet: "text-ink-muted hover:bg-surface-raised hover:text-ink",
  // For the brand red: white on red, and red on white.
  inverse: "bg-white text-brand hover:bg-canvas hover:text-white",
  "inverse-outline":
    "border border-white/50 text-white hover:border-white hover:bg-white hover:text-brand",
};

const sizeClassNames: Record<ButtonSize, string> = {
  small: "h-9 px-3.5 text-sm",
  medium: "h-11 px-4.5 text-sm",
  large: "h-13 px-6 text-base",
};

/** One place for button looks, shared by links and buttons alike. */
export function buttonClassName({ variant, size }: ButtonStyleOptions): string {
  return [baseClassName, variantClassNames[variant], sizeClassNames[size]].join(" ");
}
