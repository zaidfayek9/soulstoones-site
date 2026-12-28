/* Photographs as responsive sets.

   Every photo ships as WebP in three widths (a 320 card crop, a 480 screen
   crop and a 900 sheet crop, plus 1080 for the full-bleed hero), and carries
   its real pixel dimensions so the browser can reserve the box before the
   bytes land. Names come from the file name itself: <name>.<width>x<height>.webp */
export type Photo = { src: string; srcSet: string; width: number; height: number };

const files = import.meta.glob("./assets/photos/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

type Variant = { w: number; h: number; url: string };
const byName = new Map<string, Variant[]>();

for (const [path, url] of Object.entries(files)) {
  const m = /\/([^/]+)\.(\d+)x(\d+)\.webp$/.exec(path);
  if (!m) continue;
  const [, name, w, h] = m;
  const list = byName.get(name) ?? [];
  list.push({ w: Number(w), h: Number(h), url });
  byName.set(name, list);
}
for (const list of byName.values()) list.sort((a, b) => a.w - b.w);

const fallback = [...byName.values()][0];

export const photoByName = (name: string): Photo => {
  const list = byName.get(name) ?? fallback;
  const big = list[list.length - 1];
  return {
    src: big.url,
    srcSet: list.map((v) => `${v.url} ${v.w}w`).join(", "),
    width: big.w,
    height: big.h,
  };
};
