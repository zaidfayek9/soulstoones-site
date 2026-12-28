import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import { photoByName } from "../photos";
import Split from "./Split";
import { useStore } from "../store";

const strata = [
  { fill: "#2e1b10", d: "M0 40 C 200 10, 380 90, 620 55 S 1040 0, 1440 60 V200 H0Z", s: 70 },
  { fill: "#8a4a1e", d: "M0 90 C 260 140, 470 40, 760 100 S 1200 130, 1440 80 V200 H0Z", s: 45 },
  { fill: "#b87a4e", d: "M0 130 C 190 95, 500 165, 820 120 S 1230 90, 1440 135 V200 H0Z", s: 24 },
  { fill: "#efe6d6", d: "M0 165 C 300 130, 520 190, 900 155 S 1280 150, 1440 170 V200 H0Z", s: 0 },
];

/* Same blocks as before — heading, intro, then the chapter articles with a
   photograph each. Only the words and the photographs changed. */
const CHAPTERS = [
  {
    n: "I",
    photo: photoByName("bazaar-anwar-portrait"),
    alt: "Anwar Ahmed at her Cairo Vintage Souq table, December 2026",
    position: "50% 35%",
    text: "Each one is wrapped in macramé and tied on leather cord, black cord or a small wooden bead, all by hand. Every design is made once: when a piece sells it is marked Sold Out, and the next stone starts the next piece. Custom orders are the exception, the same stone tied again for one person.",
  },
  {
    n: "II",
    photo: photoByName("anwar-booth"),
    alt: "Anwar Ahmed at her stand at Cairo Vintage Souq, December 2026",
    position: "50% 50%",
    text: "In December 2026 she joined Cairo Vintage Souq for the first time, with the whole collection on one table.",
  },
  { n: "", photo: photoByName("anwar-table"), alt: "Anwar Ahmed talking with a visitor at her Souq table, December 2026", position: "50% 50%", text: "" },
];

export default function Story() {
  const root = useRef<HTMLDivElement>(null);
  const { open } = useStore();

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<SVGPathElement>("[data-strata]").forEach((p) => {
        gsap.fromTo(p, { y: Number(p.dataset.strata) }, { y: 0, ease: "none", scrollTrigger: { trigger: "[data-strata-wrap]", start: "top bottom", end: "top 25%", scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-unfold]").forEach((el, i) => {
        gsap.fromTo(el, { clipPath: i % 2 ? "inset(50% 0% 50% 0% round 999px)" : "inset(0% 50% 0% 50% round 999px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", ease: "none", scrollTrigger: { trigger: el, start: "top 92%", end: "top 35%", scrub: 0.6 } });
        gsap.fromTo(el.firstElementChild, { scale: 1.7, rotate: -20 }, { scale: 1, rotate: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom 45%", scrub: 0.6 } });
      });
      gsap.fromTo("[data-thread]", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: "[data-chapters]", start: "top 70%", end: "bottom 70%", scrub: 0.4 } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root}>
      <div data-strata-wrap className="bg-coal">
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="block h-[24vh] w-full overflow-hidden" aria-hidden>
          {strata.map((s) => (
            <path key={s.fill} data-strata={s.s} d={s.d} fill={s.fill} />
          ))}
        </svg>
      </div>

      <section id="story" className="relative -mt-px overflow-hidden bg-ivory text-coal">
        <div className="px-5 pt-20 md:px-12">
          <p className="eyebrow mb-4 text-burnt">About</p>
          <h2 className="display fs-display">
            <Split text="SOULSTOONES is" className="block" />
            <Split text="Anwar Ahmed:" className="block pl-[6vw] text-burnt italic md:pl-[18vw]" />
          </h2>
          <p className="mt-10 ml-auto max-w-md fs-body leading-relaxed text-choc/80 md:mr-[8vw]">
            One woman, a table, and a box of stones. She has been making since early 2025, and most of her stones come from El-Salhia market in Cairo.
          </p>
        </div>

        <div data-chapters className="relative mx-auto max-w-6xl px-5 py-24 md:px-12">
          <svg data-thread className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path d="M20 0 C 20 14, 78 10, 76 24 S 20 34, 24 52 S 82 62, 74 78 S 50 90, 50 100" fill="none" stroke="#6a3b1f" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {CHAPTERS.map((c, i) => (
            <article key={c.n} className={`relative mb-24 flex flex-col gap-8 last:mb-0 md:items-center md:gap-20 ${i % 2 ? "md:flex-row-reverse" : "md:flex-row"}`}>
              <div data-unfold className={`aspect-[4/5] w-[78%] overflow-hidden rounded-3xl md:w-[42%] ${i % 2 ? "self-end md:self-auto" : ""}`} style={{ background: "radial-gradient(circle at 50% 40%, #8a4a1e, #2e1b10 75%)" }}>
                <div className="h-full w-full">
                  {c.photo ? (
                    <img src={c.photo.src} srcSet={c.photo.srcSet} sizes="(max-width: 768px) 78vw, 340px" width={c.photo.width} height={c.photo.height} alt={c.alt} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: c.position }} />
                  ) : null}
                </div>
              </div>
              {c.text ? (
                <div className="relative rounded-2xl bg-ivory/85 p-4 md:w-[40%]">
                  <p className="display fs-h2 text-copper italic">{c.n}</p>
                  <p className="mt-4 leading-relaxed text-choc/80">{c.text}</p>
                </div>
              ) : null}
            </article>
          ))}
        </div>

        <div className="px-5 pb-24 md:px-12">
          <p className="ml-auto max-w-md fs-body leading-relaxed text-choc/80 md:mr-[8vw]">
            Every order arrives in a white box, a linen pouch, a handwritten card and dried flowers —{" "}
            <button
              type="button"
              onClick={() => open({ type: "collection", id: "gift", pieceId: "gift-box" })}
              className="inline cursor-pointer p-0 text-left underline decoration-copper/50 underline-offset-4 hover:text-burnt"
            >
              see the gift box
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
