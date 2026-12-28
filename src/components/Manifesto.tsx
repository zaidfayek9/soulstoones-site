import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll";
import { reducedMotion } from "../lib/env";
import Split from "./Split";

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        const s = Number(el.dataset.speed);
        gsap.fromTo(el, { y: s * 220, rotate: -s * 25 }, { y: -s * 220, rotate: s * 25, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
      gsap.fromTo("[data-vein]", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 60%", scrub: 0.5 } });
      gsap.fromTo("[data-band]", { xPercent: 4 }, { xPercent: -22, ease: "none", scrollTrigger: { trigger: "[data-band]", start: "top bottom", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-coal pt-[20vh] pb-[7vh]">
      <svg data-vein className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden>
        <path d="M520 -10 C 480 120, 860 170, 820 330 S 130 380, 170 560 S 720 650, 640 790 S 470 920, 500 1010" fill="none" stroke="#b87a4e" strokeOpacity=".5" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <p className="eyebrow mb-10 text-copper">Prologue</p>
        <Split
          as="p"
          scrub
          text="Every piece starts as a stone on the table. Anwar chooses the cord, and ties the knot around the shape the stone already has."
          className="display fs-h2 leading-[1.08]"
        />
      </div>
      <div className="relative mt-[12vh] -rotate-2 border-y border-copper/25 py-5 whitespace-nowrap">
        <div data-band className="display inline-block text-6xl italic md:text-8xl">
          {["raw stone", "leather cord", "wooden bead", "hand-tied knot", "quiet weight", "warm light"].map((w, i) => (
            <span key={w} className={i % 2 ? "text-amber" : "text-transparent [-webkit-text-stroke:1px_#e4d5bc]"}>
              {w} <span className="mx-4 inline-block align-middle fs-lead not-italic">◆</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
