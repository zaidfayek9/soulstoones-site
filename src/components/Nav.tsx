import { useEffect, useState } from "react";
import { useStore } from "../store";
import { scrollToId } from "../lib/scroll";
import { SOCIALS, type StoneId } from "../data";
import Study from "./Study";

export interface NavItem {
  label: string;
  target?: string;
  panel?: "bag";
  stone: StoneId;
}

export const NAV: NavItem[] = [
  { label: "Home", target: "home", stone: "jasper" },
  { label: "Shop", target: "shop", stone: "turquoise" },
  { label: "About", target: "story", stone: "quartz" },
  { label: "Contact", target: "contact", stone: "amethyst" },
];

export function useNavigate() {
  const { open } = useStore();
  return (n: NavItem) => {
    if (n.panel) return open({ type: n.panel });
    open(null);
    // wait for the scroll lock to lift
    setTimeout(() => scrollToId(n.target!), 60);
  };
}

export default function Nav() {
  const { panel, open } = useStore();
  const go = useNavigate();
  const menu = panel?.type === "menu";
  const [hover, setHover] = useState(0);
  const [onLight, setOnLight] = useState(false);

  useEffect(() => {
    const check = () => {
      const r = document.getElementById("story")?.getBoundingClientRect();
      setOnLight(!!r && r.top < 40 && r.bottom > 40);
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  const light = onLight && !panel;

  return (
    <>
      <header className={`fixed inset-x-0 top-0 flex items-center justify-between px-5 py-4 backdrop-blur-md transition-colors duration-500 md:px-10 ${panel ? "z-[75]" : "z-50"} ${light ? "text-coal" : "text-ivory"}`}>
        <div
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[170%] transition-colors duration-500"
          style={{
            background: light
              ? "linear-gradient(rgba(239,230,214,.97) 0%, rgba(239,230,214,.9) 60%, rgba(239,230,214,0) 100%)"
              : "linear-gradient(rgba(11,8,7,.96) 0%, rgba(11,8,7,.88) 62%, rgba(11,8,7,0) 100%)",
          }}
        />
        <button onClick={() => go(NAV[0])} className="flex items-center gap-2.5" aria-label="SOULSTOONES home">
          <svg width="22" height="26" viewBox="0 0 22 26" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
            <path d="M11 7 L18 11 L19 19 L12 25 L4 21 L3 12 Z" />
            <path d="M3 12 L19 19 M18 11 L4 21 M11 7 L12 25" opacity=".55" />
            <path d="M11 7 C 6 4, 8 0, 11 1 C 14 0, 16 4, 11 7" />
          </svg>
          <span className="display text-lg !tracking-[.14em]">SOULSTOONES</span>
        </button>
        <nav className="flex items-center gap-4 md:gap-8" aria-label="Primary">
          {!panel && (
            <div className="hidden gap-8 lg:flex">
              {NAV.slice(1, 5).map((n) => (
                <button key={n.label} onClick={() => go(n)} className="eyebrow opacity-70 transition-opacity hover:opacity-100">
                  {n.label}
                </button>
              ))}
            </div>
          )}
          <button onClick={() => open(menu ? null : { type: "menu" })} aria-expanded={menu} className="group flex h-10 items-center gap-3">
            <span className="eyebrow hidden sm:inline">{menu ? "Close" : "Menu"}</span>
            <span className="relative block h-3 w-7" aria-hidden>
              <span className={`absolute left-0 h-px w-7 bg-current transition-all duration-500 ${menu ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-px bg-current transition-all duration-500 ${menu ? "top-1.5 w-7 -rotate-45" : "top-3 w-5 group-hover:w-7"}`} />
            </span>
            <span className="sr-only sm:hidden">{menu ? "Close menu" : "Open menu"}</span>
          </button>
        </nav>
      </header>

      <div
        className="fixed inset-0 z-[72] overflow-y-auto bg-[#160d08]"
        data-lenis-prevent
        inert={!menu}
        style={{
          clipPath: menu ? "circle(160% at calc(100% - 40px) 36px)" : "circle(0% at calc(100% - 40px) 36px)",
          transition: "clip-path 1s cubic-bezier(.7,0,.2,1), visibility 1s",
          visibility: menu ? "visible" : "hidden",
        }}
      >
        <div className="grid min-h-full items-center px-6 pt-24 pb-10 md:grid-cols-[1.4fr_1fr] md:px-16">
          <ul>
            {NAV.map((n, i) => (
              <li key={n.label} className="overflow-hidden">
                <button
                  onClick={() => go(n)}
                  onPointerEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  className="group display flex items-baseline gap-4 py-1 text-left fs-menu hover:text-amber"
                  style={{ transform: menu ? "none" : "translateY(110%) rotate(4deg)", transition: `transform .9s cubic-bezier(.2,.8,.2,1) ${menu ? 0.25 + i * 0.07 : 0}s, color .3s` }}
                >
                  <span className="font-sans text-xs tracking-widest text-copper">0{i + 1}</span>
                  <span className="pr-3 transition-transform duration-500 group-hover:translate-x-4">
                    {n.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-8 md:mt-0">
            <div className="relative mx-auto hidden h-[52vh] max-w-sm md:block">
              <div className="breathe absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(227,145,40,.28),transparent_65%)]" />
              {menu && <Study key={hover} stone={NAV[hover].stone} className="drift h-full w-full" />}
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              {SOCIALS.map((s) =>
                s.url ? (
                  <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="eyebrow hover:text-amber">
                    {s.label}
                  </a>
                ) : (
                  <span key={s.label} className="eyebrow text-ivory/35">
                    {s.label} · soon
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
