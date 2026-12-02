# Under the Star Ceiling

An interactive 3D Diné (Navajo) star ceiling and night sky, built with Three.js for
ASTR 2000 (cultural astronomy), Fall 2026.

You start on the floor of a sandstone rock shelter next to a small fire. Overhead is a
reconstruction of a Diné star ceiling. A guided walk goes over the ceiling, then the rock
fades out and you see the real night sky over the Canyon de Chelly area, where ten Diné
constellations can be clicked. Each one opens a note with a reference picture, a short
summary, a longer story section and numbered sources.

## The claim

Diné star ceilings are not star maps. Researchers who have studied the roughly 80 known
star ceilings have not found real constellations in them, only scattered cross-shaped stars.
The most common explanation is that they bring the power of the stars into a place, for
protection. The Diné constellations themselves are in the sky and in the stories told about
them in winter. The site shows both and keeps them separate.

## Run it

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

`npm run build` writes a static site to `dist/` that can be hosted anywhere.

## What is accurate, simplified, and invented

- **Accurate:** star positions (8,920 stars to magnitude 6.5 from the HYG catalog), the
  turning of the sky for latitude 36.15 N through a night and a year, the Western
  identification of each Diné constellation as published by Maryboy, Begay and Teren, and
  the description of star ceilings in the archaeological literature. The astronomy code is
  unit-tested against the `astronomy-engine` library.
- **Simplified:** the sky is always dark (no Moon, planets, or twilight), positions are for
  epoch J2000 with no precession or refraction, and each constellation is marked only by
  its brightest stars with plain lines drawn for this project.
- **Invented:** the shape of the shelter, the count and placement of the 260 painted stars,
  and the fire. No measured plan of the Many Stars ceiling has been published. The star
  field is generated in `src/data/painted-ceiling.js` and is deliberately not arranged into
  constellations.
- **Left out:** anything ceremonial, sandpainting designs, constellations that Diné elders
  asked not to be located precisely, and copyrighted artwork.

## Cultural protocol

In Diné tradition, stories of the Sun, Moon and stars are winter stories. The site checks
the visitor's date and puts the teachings away outside the winter season (October 1
through the end of February), leaving the names, the astronomy and the painted ceiling.
The author is not Diné, and no Diné person or institution reviewed or endorsed this
project. It uses only what Diné educators and researchers have published.

## Project layout

| Path | What it holds |
|---|---|
| `src/data/content.js` | Every point of interest, the guided walk, and the bibliography |
| `src/data/painted-ceiling.js` | Generator for the reconstructed painted star field |
| `src/data/stars.json` | Star catalog built by `scripts/build-stars.mjs` |
| `src/astro/` | Sidereal time and coordinate math, with tests |
| `src/scene/` | The Three.js scene: sky, shelter, fire, picking, camera |
| `src/ui/` | The hand-inked overlay: intro, guided walk, field notes, journal, sources |
| `src/contract.js` | The interface the three parts above share |
| `research/` | Research notes with evidence grades and full bibliographies |

## Sources

The full numbered bibliography is in the site under "Sources" and in `src/data/content.js`.
The research notes in `research/` record which sources were read directly and which were
available only as abstracts or excerpts. The principal sources are:

- Maryboy, Nancy C., David H. Begay, and Ashley C. Teren. 2017. *Navajo Skies: An
  Introductory Guide to the Navajo Skies Planetarium Show*. Indigenous Education Institute.
- McCluskey, Stephen C., and Von Del Chamberlain. 2010. "Case Study 4.1: Navajo Star
  Ceilings, USA." In *Heritage Sites of Astronomy and Archaeoastronomy in the Context of
  the UNESCO World Heritage Convention: A Thematic Study*. ICOMOS and IAU.
- Krupp, E. C. 2015. "Stars on the Ceiling." ASP Conference Series 501.
- Griffin-Pierce, Trudy. 1987. *Power Through Order: Ethnoastronomy in Navajo
  Sandpaintings of the Heavens*. PhD dissertation, University of Arizona.
- NASA Astrobiology Institute and ArtReach International, with the Navajo Nation Council.
  *Sǫʼ Baa Haneʼ, Story of the Stars*.
- Schaafsma, Polly. 1980. *Indian Rock Art of the Southwest*.

## Credits and licenses

- Star data: HYG Database v4.1 by David Nash (astronexus), CC BY-SA 4.0.
- Constellation photographs: E. Slawik/NOIRLab/NSF/AURA/M. Zamani, CC BY 4.0. Milky Way
  panorama: ESO/S. Brunier, CC BY 4.0. Star trails: Kevin Hadley, CC BY-SA 3.0.
- Rock painting photograph: National Park Service (public domain). Hogan interior, about
  1900: C. C. Pierce, public domain.
- Every image is credited next to where it appears, and per-file details are in
  `research/image-credits-*.md`. Images were resized.
- **Star ceiling photographs are in copyright.** The four photographs of the Many Stars
  ceiling are by Von Del Chamberlain, from the Von Del Chamberlain Cultural Astronomy
  Collection at Utah Valley University Library. They are reproduced here for a class
  project under the archive's rights statement, "In Copyright - Educational Use Permitted"
  (http://rightsstatements.org/vocab/InC-EDU/1.0/). They are not openly licensed: do not
  reuse them outside an educational setting without permission from the rights holder.
- Built with [Three.js](https://threejs.org/) and [Vite](https://vite.dev/). Fonts are
  self-hosted from Fontsource under the SIL Open Font License.
