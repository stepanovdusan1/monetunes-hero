import babyfaceTheDayCover from "../assets/covers/babyface-the-day.jpg";
import dipItLowCover from "../assets/covers/dip-it-low.jpg";
import losIlluminatyCover from "../assets/covers/los-illuminaty.jpg";
import mamazotaCover from "../assets/covers/mamazota.jpg";
import robertaFlackDonnyHathawayCover from "../assets/covers/roberta-flack-donny-hathaway.jpg";

export type CertificationMetal = "gold" | "platinum";

export interface CertifiedTrack {
  id: string;
  title: string;
  artists: string;
  certification: string;
  metal: CertificationMetal;
  coverSrc: string;
  /** How to find this record's 30-second preview on Apple Music; absent when Apple has none. */
  preview?: {
    searchTerm: string;
    songTitle: string;
  };
}

/** The RIAA-certified records Monetunes already shows on its homepage. */
export const certifiedTracks: readonly CertifiedTrack[] = [
  {
    id: "the-day",
    title: "The Day",
    artists: "Babyface",
    certification: "Platinum",
    metal: "platinum",
    coverSrc: babyfaceTheDayCover,
    preview: {
      searchTerm: "Babyface The Day",
      songTitle: "The Day",
    },
  },
  {
    id: "dip-it-low",
    title: "Dip It Low",
    artists: "Christina Milian",
    certification: "Gold",
    metal: "gold",
    coverSrc: dipItLowCover,
    preview: {
      searchTerm: "Christina Milian Dip It Low",
      songTitle: "Dip It Low",
    },
  },
  {
    id: "los-illuminaty",
    title: "Los Illuminaty",
    artists: "Rochy RD, Anuel AA",
    certification: "3× Platinum",
    metal: "platinum",
    coverSrc: losIlluminatyCover,
    preview: {
      searchTerm: "Rochy RD Anuel AA Los Illuminaty",
      songTitle: "Los Illuminaty",
    },
  },
  {
    id: "mamazota",
    title: "Mamazota",
    artists: "Arlene MC",
    certification: "Platinum",
    metal: "platinum",
    coverSrc: mamazotaCover,
  },
  {
    id: "roberta-flack-donny-hathaway",
    title: "Roberta Flack & Donny Hathaway",
    artists: "Roberta Flack, Donny Hathaway",
    certification: "Gold",
    metal: "gold",
    coverSrc: robertaFlackDonnyHathawayCover,
    preview: {
      searchTerm: "Roberta Flack Donny Hathaway Where Is the Love",
      songTitle: "Where Is the Love",
    },
  },
];
