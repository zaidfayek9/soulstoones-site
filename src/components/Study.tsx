import { stoneById, type StoneId } from "../data";

/* Decorative stone slot (menu, empty states). It is a soft colour field taken
   from the stone's own palette — never a photograph, so no archive image is
   shown twice, and never a rendered stone pretending to be a product photo. */
const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
  return h;
};

export default function Study({ stone, seed = 0, className = "" }: { stone: string; seed?: number; view?: string; className?: string }) {
  const info = stoneById(stone as StoneId) ?? stoneById("jasper");
  const shift = (hash(stone) + seed) % 40;
  return (
    <div
      className={`overflow-hidden ${className}`}
      aria-hidden
      style={{
        background: `radial-gradient(circle at ${38 + (shift % 18)}% ${34 + (shift % 24)}%, ${info.colors[2]}cc 0%, ${info.colors[1]}aa 34%, ${info.colors[0]}ee 72%, #0b0807 100%)`,
      }}
    />
  );
}
