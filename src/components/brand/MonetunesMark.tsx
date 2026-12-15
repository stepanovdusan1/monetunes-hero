import markSrc from "../../assets/monetunes-mark.png";

interface MonetunesMarkProps {
  className?: string;
  /** The mark is red; on red or dark-on-light surfaces it is shown white. */
  isWhite?: boolean;
}

export function MonetunesMark({ className = "", isWhite = false }: MonetunesMarkProps) {
  return (
    <img
      src={markSrc}
      alt=""
      width={512}
      height={512}
      className={`${className} ${isWhite ? "brightness-0 invert" : ""}`}
    />
  );
}
