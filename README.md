# Monetunes hero rebuild

[![CI](https://github.com/stepanovdusan1/monetunes-hero/actions/workflows/ci.yml/badge.svg)](https://github.com/stepanovdusan1/monetunes-hero/actions/workflows/ci.yml)

The hero of [monetunes.com](https://www.monetunes.com), rebuilt in React, TypeScript, Tailwind CSS and Framer Motion as a trial task.

**[See it live](https://monetunes-hero-woad.vercel.app)**, where the same idea runs through the rest of the homepage. This repository holds the hero and the header.

![The hero: the search on the left, the Monetunes mark matching collection societies on the right, over a wall of sound](docs/hero.jpg)

## The idea

Monetunes works for artists, so the hero behaves like a song. The brand is untouched: the near-black canvas, the red, Inter, the logo and the live site's own words.

- **Wall of sound.** A full-width wall of thin bars stands behind the hero. It stays low under the copy, so the text stays clean. The bars rise around the mouse, and a playing song turns them into its visualiser.
- **Royalty network.** A beam checks one society after another. A match sends its currency into the mark, and the mark sends a wave across the wall.
- **Songs that really play.** Type an artist and play a 30-second preview from Apple. The music drives the wall, the waveform and the mark through a Web Audio analyser.
- **Spotify links.** Paste an artist link and the scan starts with the artist's real name and photo.

## Getting started

Node 22.12 or newer. No API keys are needed.

```bash
npm install
npm run dev       # local dev server
npm run check     # type check, lint and format check
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Stack

|         |                                                               |
| ------- | ------------------------------------------------------------- |
| Build   | Vite 8, TypeScript 7 (strict)                                 |
| UI      | React 19                                                      |
| Styling | Tailwind CSS 4, with design tokens in `src/styles/global.css` |
| Motion  | Framer Motion 15, Canvas 2D                                   |
| Audio   | Web Audio API, iTunes Search API, Spotify oEmbed              |
| Quality | oxlint, Prettier, GitHub Actions                              |

## How the code is organised

```
src/
  audio/        one shared audio player, its analyser and beat detection
  components/
    brand/      the Monetunes logo and mark
    hero/       the hero, its search and the wall of sound
    layout/     the header and the phone menu
    network/    the mark, the societies around it and the packets between them
    scan/       the player under the network: record, waveform and chapters
    ui/         shared button styles, icons and the endless row
  content/      links, societies and catalog records
  hooks/        the scan's state machine, song lookups and pointer behaviour
  lib/          the canvas renderer, API clients and small helpers
  styles/       the Tailwind entry and the design tokens
```

A few decisions worth knowing:

- **Colours and type are tokens.** Components use the names, and the canvas reads the same tokens, so a brand change is one file.
- **The wall is a plain class.** `src/lib/sound-wall` knows nothing about React. The component creates it, resizes it and feeds it frames, and the loop stops while the hero is off screen.
- **Motion skips React.** Scroll, pointer and audio write to motion values, styles and the canvas directly, so nothing re-renders per frame.
- **One player for every sound.** Two clips never play at once, and nothing plays without a click.

## Accessibility and performance

- The layout holds from 360 px phones to 2560 px screens, with no horizontal overflow.
- With `prefers-reduced-motion`, the wall stands still, looping animations stop and every control still works.
- The search works from the keyboard: the down arrow opens the songs, the arrow keys move through them, and Escape closes them. The phone menu takes the focus, closes on Escape and gives the focus back.
- Small red text uses a lighter red token, `--color-brand-text`, to meet WCAG AA contrast on black.
- Framer Motion loads through `LazyMotion`, and React and the motion library ship as separate long-cached files.

## Notes

- This is trial work for review. The code stays with its author until a contract is signed, and it carries no licence for other use.
- Record covers, logos and brand marks belong to Monetunes and the respective rights holders. They come from monetunes.com and are used only for this trial. Previews and artwork stream from Apple, artist names and photos from Spotify.
- The example record is labelled as one, and no amount ever sits next to a real song.
- `index.html` carries `noindex`, so this preview never competes with monetunes.com in search.
