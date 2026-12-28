import { useEffect, useRef, type ElementType } from "react";
import { gsap } from "../lib/scroll";
import { reducedMotion } from "../lib/env";

interface Props {
  text: string;
  as?: ElementType;
  className?: string;
  /** if provided, plays when true; otherwise plays on scroll into view */
  play?: boolean;
  scrub?: boolean;
  delay?: number;
}

/** Character-by-character reveal. */
export default function Split({ text, as: Tag = "span", className, play, scrub, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const chars = ref.current!.querySelectorAll("[data-c]");
    const ctx = gsap.context(() => {
      if (scrub) {
        gsap.fromTo(
          chars,
          { opacity: 0.08, yPercent: 30, rotate: 6 },
          { opacity: 1, yPercent: 0, rotate: 0, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 85%", end: "bottom 45%", scrub: 0.6 } },
        );
      } else if (play === false) {
        gsap.set(chars, { yPercent: 115, rotate: 8 });
      } else {
        gsap.fromTo(
          chars,
          { yPercent: 115, rotate: 8 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 1.1,
            ease: "power4.out",
            stagger: 0.028,
            delay,
            scrollTrigger: play === undefined ? { trigger: ref.current, start: "top 88%" } : undefined,
          },
        );
      }
    }, ref);
    return () => ctx.revert();
  }, [text, play, scrub, delay]);

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split(" ").map((word, i, all) => (
        <span key={i} aria-hidden>
          <span className={`inline-block whitespace-nowrap align-bottom ${scrub ? "" : "overflow-hidden"}`} style={{ padding: "0 .08em .14em", margin: "0 -.08em -.14em" }}>
            {Array.from(word).map((c, j) => (
              <span key={j} data-c className="inline-block">
                {c}
              </span>
            ))}
          </span>
          {i < all.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
