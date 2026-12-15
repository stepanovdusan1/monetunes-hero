const SITE_ORIGIN = "https://www.monetunes.com";
const APP_ORIGIN = "https://app.monetunes.com";

export interface NavigationItem {
  label: string;
  href: string;
}

export const externalLinks = {
  signIn: `${APP_ORIGIN}/login`,
  signUp: `${APP_ORIGIN}/signup`,
  bookDemo: `${SITE_ORIGIN}/partner-with-us`,
  royaltyCalculator: `${SITE_ORIGIN}/free-royalty-calculator`,
} as const;

/** Every link goes to the live site. */
export const primaryNavigation: readonly NavigationItem[] = [
  { label: "Pricing", href: `${SITE_ORIGIN}/pricing` },
  { label: "Partners", href: `${SITE_ORIGIN}/partners` },
  { label: "How it works", href: `${SITE_ORIGIN}/how-it-works` },
  { label: "Blog", href: `${SITE_ORIGIN}/blog` },
];

/** Builds the sign-up link that carries the artist a visitor searched for. */
export function signUpLinkForArtist(artistQuery: string): string {
  const url = new URL(externalLinks.signUp);
  url.searchParams.set("artist", artistQuery);
  return url.toString();
}
