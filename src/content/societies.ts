import ascapLogo from "../assets/societies/ascap.png";
import gemaLogo from "../assets/societies/gema.png";
import jasracLogo from "../assets/societies/jasrac.png";
import prsLogo from "../assets/societies/prs.png";
import sacemLogo from "../assets/societies/sacem.png";

export interface ScannedSociety {
  id: string;
  /** The short name societies go by, as on their own logos. */
  code: string;
  name: string;
  country: string;
  currency: string;
  logoSrc: string;
}

/** A society and the currency it pays in. */
export interface SocietyCode {
  code: string;
  currency: string;
}

export const SOCIETY_COUNT_LABEL = "200+";

/** The five societies the current monetunes.com hero illustration names. */
export const scannedSocieties: readonly ScannedSociety[] = [
  {
    id: "prs",
    code: "PRS",
    name: "PRS for Music",
    country: "United Kingdom",
    currency: "GBP",
    logoSrc: prsLogo,
  },
  {
    id: "gema",
    code: "GEMA",
    name: "GEMA",
    country: "Germany",
    currency: "EUR",
    logoSrc: gemaLogo,
  },
  {
    id: "sacem",
    code: "SACEM",
    name: "SACEM",
    country: "France",
    currency: "EUR",
    logoSrc: sacemLogo,
  },
  {
    id: "ascap",
    code: "ASCAP",
    name: "ASCAP",
    country: "United States",
    currency: "USD",
    logoSrc: ascapLogo,
  },
  {
    id: "jasrac",
    code: "JASRAC",
    name: "JASRAC",
    country: "Japan",
    currency: "JPY",
    logoSrc: jasracLogo,
  },
];

/**
 * Societies and payout currencies from the network map further down monetunes.com, with GEMA
 * and JASRAC from its hero, as the hero's marquee lists them.
 */
export const societyCodes: readonly SocietyCode[] = [
  { code: "PRS", currency: "GBP" },
  { code: "SACEM", currency: "EUR" },
  { code: "ASCAP", currency: "USD" },
  { code: "GEMA", currency: "EUR" },
  { code: "SOCAN", currency: "CAD" },
  { code: "JASRAC", currency: "JPY" },
  { code: "SIAE", currency: "EUR" },
  { code: "BMI", currency: "USD" },
  { code: "SUISA", currency: "CHF" },
  { code: "SGAE", currency: "EUR" },
  { code: "NexTone", currency: "JPY" },
  { code: "CASH", currency: "HKD" },
  { code: "IPRS", currency: "INR" },
  { code: "ZAiKS", currency: "PLN" },
  { code: "ARTISJUS", currency: "HUF" },
  { code: "SACM", currency: "MXN" },
  { code: "SESAC", currency: "USD" },
  { code: "SOKOJ", currency: "RSD" },
  { code: "MESAM", currency: "TRY" },
  { code: "SACERAU", currency: "EGP" },
  { code: "VCPMC", currency: "VND" },
  { code: "WAMI", currency: "IDR" },
  { code: "ACUM", currency: "ILS" },
  { code: "MCT", currency: "THB" },
  { code: "PPCA", currency: "AUD" },
  { code: "SAYCO", currency: "COP" },
  { code: "CAPASSO", currency: "ZAR" },
  { code: "CMRRA", currency: "CAD" },
  { code: "HFA", currency: "USD" },
  { code: "SDRM", currency: "EUR" },
  { code: "SOZA", currency: "EUR" },
  { code: "SAZAS", currency: "EUR" },
  { code: "BMDAV", currency: "MAD" },
  { code: "COSOTA", currency: "TZS" },
];
