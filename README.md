# SOULSTOONES — store template

The store front for SOULSTOONES, a one-off handmade stone jewellery studio in Egypt.
One page, seven movements: an opening frame, a prologue, the living tree of
collections, the story of the maker, how a piece is made, the order section and the
footer.

Built with React 19, TypeScript, Vite and Tailwind CSS 4. Scroll work uses GSAP,
smooth scrolling uses Lenis, and the opening sequence is a small three.js scene.

## Run it

```
npm install
npm run dev
```

## Build

```
npx vite build --config vite.site.config.ts
```

Output goes to `dist-site/`. The `base` is relative, so the folder can be served
from any path.

`vite.config.ts` and `vite.intro.config.ts` build the single-file variants used
while the opening sequence was being developed.

## Where things are

- `src/components/` — one file per section. `Intro.tsx` is the three.js opening
  and loads as its own chunk, after the page.
- `src/data.ts` — collections, pieces and copy. This is the file to edit for content.
- `src/photos.ts` — builds responsive `srcset` strings from the file names in
  `src/assets/photos/`, so every photo carries its real pixel size.
- `src/index.css` — the type ladder (`fs-hero` … `fs-small`), the palette tokens
  and the metric-matched font fallbacks.
- `public/` — the social preview image.

## Photographs

All photographs are the studio's own. Every design is made once; nothing on the
site is repeated across sections.

## Fonts

Fraunces for display, Manrope for text, both variable and self-hosted from
`src/assets/fonts/`.
