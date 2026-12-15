import logoSrc from "../../assets/monetunes-logo.png";

interface MonetunesLogoProps {
  className?: string;
}

export function MonetunesLogo({ className }: MonetunesLogoProps) {
  return <img src={logoSrc} alt="Monetunes" width={1920} height={359} className={className} />;
}
