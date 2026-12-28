import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { reducedMotion } from "./env";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
const locks = new Set<string>();

export function initScroll() {
  if (reducedMotion) return () => {};
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
  if (locks.size) lenis.stop();
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function lockScroll(key: string, on: boolean) {
  if (on) locks.add(key);
  else locks.delete(key);
  const locked = locks.size > 0;
  document.documentElement.style.overflow = locked ? "hidden" : "";
  if (locked) lenis?.stop();
  else lenis?.start();
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, force: true });
  else el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
}

export { gsap, ScrollTrigger };
