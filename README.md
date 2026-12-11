# Ayada Maldives, a concept website

A from-scratch concept for **Ayada Maldives**, a private island resort on Magudhuva, Gaafu Dhaalu Atoll, in the far south of the Maldives.

**This is a pitch mockup by Dheemi Studio. It is not the official website of Ayada Maldives.** The official site is [www.ayadamaldives.com](https://www.ayadamaldives.com/).

Live preview: https://muaaadh.github.io/ayada-concept/ (not indexed by search engines).

## Run it locally

It is a plain static site: HTML, CSS and vanilla JavaScript, with no framework and no build step. The scripts are ES modules, so serve the folder over HTTP rather than opening the files directly:

```sh
cd ayada-concept
python3 -m http.server 8000
# open http://localhost:8000/
```

All paths are relative, so the same files work at the domain root and under `/ayada-concept/` on GitHub Pages.

## What is where

| Page | Contents |
|---|---|
| `index.html` | The island story: framed descent and booking bar, the journey south, villa finder, dining dial, Crystal or Diamond, AySpa, surf seasons and breaks, the White Room, island days, the drawn map, this season and offers, Instagram and Get Inspired |
| `villas.html` | Villa finder and a section for each of the eleven villas and suites (`villas.html#ocean-villa`, …) |
| `dining.html` | The ten restaurants and bars, and the All-Inclusive plans |
| `surf.html` | Five breaks, four seasons, the quiver and the surf report |
| `island.html` | Activities, AySpa, weddings and the wedding enquiry form, Festive 2026–27, offers, gallery and the resort map |
| `contact.html` | Getting here, contact details, offices, the contact form and the Ayada app |

The booking panel (`js/booking.js`) and the search overlay are available on every page.

- `css/site.css` and `js/site.js` hold the design system and shared behaviour: tokens, rounded components, dialogs, menu, search, reveals and rails.
- `js/data.js` holds every fact and photo in one place.

## Booking

The booking panel is a demonstration. It walks a guest through dates, villa, guests, plan, extras and details, then hands off to the resort's own booking engine, **SimpleBooking (hotel 5739)**, at `https://www.simplebooking.it/ibe2/hotel/5739`. It opens the engine without pre-filled parameters, because SimpleBooking publishes no documentation for them. Nothing entered in the panel or the forms is stored or sent.

## Photos and facts

- **Photos.** Every photo is Ayada Maldives' own, loaded from the resort's Squarespace image host at the size each layout needs. No stock photography is used, and no AI imagery of the resort, rooms, food or people. Each photo was checked by eye against its subject.
- **Facts.** Facts, names, hours and conditions are copied from www.ayadamaldives.com and its PDFs (December 2026). Anything the live site does not state is left out.

## Brand assets

- **Logo.** `assets/ayada-logo.svg` is a vector trace of the logo file on the live site.
- **Award badges.** The award badges and review scores are the ones the live site shows.
- **Store badges.** The App Store and Google Play badges are Apple's and Google's official badges.
- **Hero video.** The hero video is the live site's own Vimeo background video. It only appears once it is actually playing; until then the drone photograph shows.

## Credits and licences

- **Fonts.** [Gambetta](https://www.fontshare.com/fonts/gambetta) and [Satoshi](https://www.fontshare.com/fonts/satoshi) by the Indian Type Foundry, via Fontshare (ITF Free Font License). They are self-hosted in `/fonts`.
- **Scripts.** [GSAP 3](https://gsap.com) with ScrollTrigger (GSAP standard licence, free for commercial use) and [Lenis](https://lenis.darkroom.engineering) (MIT). Both are vendored in `/vendor`.
- **Search.** The search index in `data/search.json` is generated from `js/data.js` with `node tools/build-search-index.mjs`.

Concept by Dheemi Studio. Not the official website of Ayada Maldives. Photos: Ayada Maldives.
