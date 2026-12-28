import { useEffect, useRef } from "react";
import { photoByName } from "../photos";
import { reducedMotion } from "../lib/env";
import { gsap, scrollToId } from "../lib/scroll";
import Split from "./Split";

/* The opening frame is the brand's own photograph, with the wordmark over it. */
export default function Hero({ ready }: { ready: boolean }) {
  const section = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(media.current, { scale: 1.18, yPercent: -4 }, { scale: 1, yPercent: 0, duration: 2.6, ease: "power3.out" });
      gsap.to(media.current, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, section);
    return () => ctx.revert();
  }, [ready]);

  const hero = photoByName("hero-macro-moonstone-henna");

  return (
    <section id="home" ref={section} className="relative h-[100svh] min-h-[600px] overflow-hidden bg-coal">
      <div ref={media} className="absolute inset-0 will-change-transform">
        <img src={hero.src} srcSet={hero.srcSet} sizes="100vw" width={hero.width} height={hero.height} alt="A moonstone held in a hennaed hand, close up" className="h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-b from-coal/70 via-coal/25 to-coal" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 62%, rgba(178,82,16,.22), transparent 62%)" }} />
      </div>

      <h1 className="display pointer-events-none absolute inset-x-0 top-[17%] text-center fs-hero leading-[.82] text-cream/90 select-none md:top-[13%]" aria-label="SOULSTOONES">
        <span className="hidden md:block">
          <Split text="SOULSTOONES" play={ready} delay={0.2} />
        </span>
        <span className="md:hidden" aria-hidden>
          <Split text="SOUL" play={ready} delay={0.2} className="block" />
          <Split text="STOONES" play={ready} delay={0.35} className="block text-[.78em] italic" />
        </span>
      </h1>

      <div className="absolute bottom-28 left-5 max-w-md md:bottom-16 md:left-12">
        <p className="eyebrow mb-3 text-amber">Handmade healing stones</p>
        <Split as="h2" text="One of one." play={ready} delay={0.7} className="display block max-w-[12ch] fs-h2 italic" />
        <p className="mt-4 max-w-sm fs-body leading-relaxed text-ivory/70">
          Chosen one by one and finished by hand in Egypt. Each design is made once — custom pieces on request.
        </p>
        <button className="btn mt-6 !py-3" onClick={() => scrollToId("shop")}>
          Explore the collection
        </button>
      </div>

    </section>
  );
}
