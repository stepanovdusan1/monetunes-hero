type ButtonVariant = "primary" | "outline" | "quiet" | "inverse" | "inverse-outline";
type ButtonSize = "small" | "medium" | "large";

interface ButtonStyleOptions {
  variant: ButtonVariant;
  size: ButtonSize;
}

const baseClassName =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors duration-200";

const variantClassNames: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  outline: "border border-line-strong text-ink hover:border-ink-faint hover:bg-surface-raised",
  quiet: "text-ink-muted hover:text-ink",
  // For the brand red: white on red, and red on white.
  inverse: "bg-white text-brand hover:bg-white/90",
  "inverse-outline": "border border-white/50 text-white hover:border-white hover:bg-white/10",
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
