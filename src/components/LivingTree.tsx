import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { COLLECTIONS, collectionPhoto, stoneById } from "../data";
import { clamp, reducedMotion, seeded } from "../lib/env";
import { useStore } from "../store";
import Study from "./Study";
import Split from "./Split";

type P = { x: number; y: number };
type Curve = [P, P, P, P];

const bez = ([a, b, c, d]: Curve, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
};

const line = (pts: P[]) => "M" + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L");

/** Tapered, slightly gnarled limb plus bark grain lines and a centre line used to "grow" it. */
function limb(spine: P[], w0: number, w1: number, seed: number) {
  const r = seeded(seed);
  const normals = spine.map((_, i) => {
    const a = spine[Math.max(0, i - 1)];
    const b = spine[Math.min(spine.length - 1, i + 1)];
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: -(b.y - a.y) / d, y: (b.x - a.x) / d };
  });
  const n = spine.length - 1;
  const width = (i: number) => w0 + (w1 - w0) * (i / n);
  const offset = (i: number, k: number) => ({ x: spine[i].x + normals[i].x * k, y: spine[i].y + normals[i].y * k });
  const side = (s: number) => spine.map((_, i) => offset(i, s * (width(i) / 2 + Math.sin(i * 0.9 + seed + s) * width(i) * 0.06 + (r() - 0.5) * width(i) * 0.1)));
  const shape = line([...side(1), ...side(-1).reverse()]) + "Z";
  const grain = [-0.3, -0.12, 0.08, 0.27].map((k, g) => {
    const ph = r() * 6;
    return { d: line(spine.map((_, i) => offset(i, width(i) * (k + Math.sin(i * (0.25 + g * 0.07) + ph) * 0.07)))), dash: `${30 + r() * 90} ${6 + r() * 30}` };
  });
  return { shape, grain, spine: line(spine), mask: w0 + 30 };
}

function Limb({ data, id, refFn, box }: { data: ReturnType<typeof limb>; id: string; refFn: (el: SVGPathElement | null) => void; box: { w: number; h: number } }) {
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x={-100} y={-100} width={box.w + 200} height={box.h + 200}>
        <path ref={refFn} d={data.spine} fill="none" stroke="#fff" strokeWidth={data.mask} strokeLinejoin="round" pathLength={1} strokeDasharray="1 3" strokeDashoffset={1} />
      </mask>
      <g mask={`url(#${id})`}>
        <path d={data.shape} fill="url(#bark)" />
        {data.grain.map((g, i) => (
          <path key={i} d={g.d} fill="none" stroke={i === 1 ? "#d8a36a" : "#170b04"} strokeOpacity={i === 1 ? 0.45 : 0.75} strokeWidth={i === 1 ? 1 : 2} strokeDasharray={g.dash} strokeLinecap="round" />
        ))}
      </g>
    </>
  );
}

function computeLayout(W: number, H: number) {
  const vertical = W < 768;
  const n = COLLECTIONS.length;
  if (vertical) {
    const cw = W / 2 - 46;
    const ih = cw * 1.1;
    const ch = ih + 96;
    const sp = ch * 0.66;
    const height = 60 + (n - 1) * sp + ch + 90;
    const mid = W / 2;
    const trunk = Array.from({ length: 81 }, (_, i) => {
      const y = (i / 80) * (height - 30);
      return { x: mid + Math.sin(y * 0.011) * 7 + Math.sin(y * 0.031) * 3, y };
    });
    const items = COLLECTIONS.map((_, i) => {
      const left = i % 2 === 0;
      const top = 60 + i * sp;
      const x = left ? mid - 40 - cw : mid + 40;
      const end = { x: left ? mid - 36 : mid + 36, y: top + 40 };
      const start = { x: mid, y: top + 118 };
      const curve: Curve = [start, { x: mid, y: top + 72 }, { x: left ? mid - 14 : mid + 14, y: top + 46 }, end];
      return { pos: top + 40, up: left, x, top, curve };
    });
    return { vertical, width: W, height, cw, ih, trunk, items, length: height - 30 };
  }
  const h = Math.max(H, 620);
  const mid = h / 2 + 14;
  const branch = 84;
  const ih = Math.min(280, Math.min(mid, h - mid) - branch - 142);
  const cw = clamp(h * 0.33, 230, 290);
  const start = Math.max(W * 0.46, 520);
  const sp = cw * 0.92;
  const width = start + (n - 1) * sp + cw / 2 + 220;
  const trunk = Array.from({ length: 141 }, (_, i) => {
    const x = -30 + (i / 140) * (width - 40);
    return { x, y: mid + Math.sin(x * 0.0071) * 9 + Math.sin(x * 0.019) * 4 };
  });
  const items = COLLECTIONS.map((_, i) => {
    const up = i % 2 === 0;
    const cx = start + i * sp;
    const s = up ? -1 : 1;
    const curve: Curve = [
      { x: cx - 96, y: mid },
      { x: cx - 40, y: mid + s * 8 },
      { x: cx - 12, y: mid + s * 36 },
      { x: cx, y: mid + s * branch },
    ];
    const top = up ? mid - branch - ih - 70 : mid + branch;
    return { pos: cx, up, x: cx - cw / 2, top, curve };
  });
  return { vertical, width, height: h, cw, ih, trunk, items, length: width };
}

export default function LivingTree() {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const trunkClip = useRef<SVGPathElement>(null);
  const masks = useRef<(SVGPathElement | null)[]>([]);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const buds = useRef<(SVGGElement | null)[]>([]);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const { open } = useStore();

  useEffect(() => {
    const onResize = () =>
      // ignore mobile URL-bar height jitter
      setSize((s) => (Math.abs(s.w - window.innerWidth) > 2 || Math.abs(s.h - window.innerHeight) > 120 ? { w: window.innerWidth, h: window.innerHeight } : s));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const layout = useMemo(() => computeLayout(document.documentElement.clientWidth, size.h), [size]);
  const trunkLimb = useMemo(() => limb(layout.trunk, layout.vertical ? 24 : 50, layout.vertical ? 7 : 15, 4), [layout]);
  const branches = useMemo(
    () => layout.items.map((it, i) => limb(Array.from({ length: 24 }, (_, k) => bez(it.curve, k / 23)), layout.vertical ? 15 : 28, layout.vertical ? 5 : 8, i + 9)),
    [layout],
  );
  const scrollMode = !reducedMotion;
  const sticky = !layout.vertical && scrollMode;
  const travel = Math.max(0, layout.width - document.documentElement.clientWidth);

  useLayoutEffect(() => {
    let raf = 0;
    let last = "";
    const paint = () => {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      let frontier = 1e6;
      let tx = 0;
      if (scrollMode) {
        if (layout.vertical) frontier = vh * 0.86 - track.current!.getBoundingClientRect().top;
        else {
          const rect = section.current!.getBoundingClientRect();
          const p = clamp(-rect.top / Math.max(1, rect.height - vh));
          const enter = clamp((vh - rect.top) / vh);
          tx = p * travel;
          frontier = tx + vw * 0.8 * enter + p * vw * 0.25;
        }
      }
      const key = `${frontier.toFixed(0)}|${tx.toFixed(0)}`;
      if (key === last) return;
      last = key;
      if (track.current) track.current.style.transform = `translate3d(${-tx}px,0,0)`;
      // the trunk is revealed by a clip with a pointed growing tip
      const f = Math.max(-200, Math.min(frontier, layout.length + 200));
      const { width: w, height: h } = layout;
      trunkClip.current?.setAttribute(
        "d",
        layout.vertical
          ? `M-200 -200 H${w + 200} V${f - 60} L${w / 2} ${f} L-200 ${f - 60} Z`
          : `M-200 -200 H${f - 90} L${f} ${layout.trunk[0].y} L${f - 90} ${h + 200} H-200 Z`,
      );
      layout.items.forEach((it, i) => {
        // a branch only sprouts once the trunk has reached its root
        const g = clamp((frontier - (it.pos + (layout.vertical ? 50 : -70))) / (layout.vertical ? 190 : 240));
        const m = masks.current[i];
        if (m) m.style.strokeDashoffset = String(1 - clamp(g * 1.8));
        const b = buds.current[i];
        if (b) b.style.transform = `scale(${clamp(g * 3 - 1.6)})`;
        const c = cards.current[i];
        if (c) {
          const k = clamp(g * 2 - 0.85);
          const e = 1 - Math.pow(1 - k, 3);
          c.style.opacity = String(clamp(k * 2.5));
          c.style.transform = `translateY(${(1 - e) * (it.up && !layout.vertical ? 50 : -30)}px) scale(${0.86 + e * 0.14})`;
          c.style.clipPath = k >= 1 ? "none" : `circle(${e * 120}% at 50% ${it.up && !layout.vertical ? 100 : 0}%)`;
        }
      });
    };
    const loop = () => {
      paint();
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) loop();
    });
    io.observe(section.current!);
    paint();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [layout, scrollMode, travel]);

  // keep keyboard focus visible inside the horizontal track
  /* Keyboard only: a mouse click focuses the card too, and scrolling the page
     between pointerdown and pointerup swallows the click. */
  const reveal = (i: number) => {
    const card = cards.current[i];
    const active = document.activeElement as HTMLElement | null;
    if (!sticky || !card || !active || !card.contains(active) || !active.matches(":focus-visible")) return;
    const top = section.current!.offsetTop;
    const p = clamp((layout.items[i].pos - size.w / 2) / Math.max(1, travel));
    window.scrollTo({ top: top + p * (section.current!.offsetHeight - window.innerHeight) });
  };

  const heading = (
    <>
      <p className="eyebrow mb-3 text-amber">Shop · The living tree</p>
      <Split as="h2" text="Collections, grown." className="display block fs-h2" />
          </>
  );

  return (
    <section id="shop" ref={section} className="relative bg-char" style={{ height: sticky ? `calc(${layout.height}px + ${travel}px)` : undefined }}>
      <div ref={viewport} className={layout.vertical ? "overflow-hidden pt-24 pb-10" : sticky ? "sticky top-0 overflow-clip" : "overflow-x-auto"} style={{ height: layout.vertical ? undefined : sticky ? "100vh" : layout.height }}>
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: "radial-gradient(ellipse 60% 50% at 70% 50%, rgba(120,60,20,.3), transparent)" }} />
        {layout.vertical && <div className="relative mb-6 px-6">{heading}</div>}
        <div ref={track} className="relative will-change-transform" style={{ width: layout.width, height: layout.height }}>
          {!layout.vertical && <div className="absolute top-24 left-12 z-10">{heading}</div>}
          <svg className="absolute inset-0 overflow-visible" width={layout.width} height={layout.height} aria-hidden>
            <defs>
              <linearGradient id="bark" x1="0" y1="0" x2={layout.vertical ? "1" : "0"} y2={layout.vertical ? "0" : "1"}>
                <stop offset="0" stopColor="#7d4e2a" />
                <stop offset=".45" stopColor="#4a2a16" />
                <stop offset="1" stopColor="#251208" />
              </linearGradient>
            </defs>
            {branches.map((b, i) => (
              <Limb key={i} id={`branch-${i}`} data={b} box={{ w: layout.width, h: layout.height }} refFn={(el) => (masks.current[i] = el)} />
            ))}
            <clipPath id="trunk-clip">
              <path ref={trunkClip} d="M0 0Z" />
            </clipPath>
            <g clipPath="url(#trunk-clip)">
              <path d={trunkLimb.shape} fill="url(#bark)" />
              {trunkLimb.grain.map((g, i) => (
                <path key={i} d={g.d} fill="none" stroke={i === 1 ? "#d8a36a" : "#170b04"} strokeOpacity={i === 1 ? 0.45 : 0.75} strokeWidth={i === 1 ? 1 : 2} strokeDasharray={g.dash} strokeLinecap="round" />
              ))}
            </g>
            {layout.items.map((it, i) => {
              const end = it.curve[3];
              const c = stoneById(COLLECTIONS[i].stone).colors;
              return (
                <g key={i} transform={`translate(${end.x} ${end.y})`}>
                  <g ref={(el) => void (buds.current[i] = el)} style={{ transform: "scale(0)" }}>
                    <path d="M0 -13 L7 -3 L4 10 L-5 9 L-8 -2 Z" fill={c[1]} stroke={c[2]} strokeWidth="1" />
                    <path d="M0 -13 L1 2 L4 10 M1 2 L-8 -2" fill="none" stroke={c[2]} strokeOpacity=".6" />
                  </g>
                </g>
              );
            })}
          </svg>
          {COLLECTIONS.map((col, i) => {
            const it = layout.items[i];
            const photo = collectionPhoto(col.id);
            return (
              <div key={col.id} ref={(el) => void (cards.current[i] = el)} className="absolute" style={{ left: it.x, top: it.top, width: layout.cw, opacity: 0 }}>
                <button data-cursor="Enter" onFocus={() => reveal(i)} onClick={() => open({ type: "collection", id: col.id })} className="group block w-full text-left">
                  <div className="relative overflow-hidden rounded-t-[999px] rounded-b-md border border-copper/30 bg-coal" style={{ height: layout.ih }}>
                    <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110" style={{ background: `radial-gradient(circle at 50% 55%, ${stoneById(col.stone).glow}77, transparent 70%)` }}>
                      {photo ? <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 768px) 42vw, 300px" width={photo.width} height={photo.height} alt={`${col.name} collection`} loading="lazy" className="h-full w-full object-cover" /> : <Study stone={col.stone} className="h-full w-full" />}
                    </div>
                    
                  </div>
                  <div className="flex items-baseline justify-between gap-2 pt-2.5">
                    <h3 className="display text-2xl transition-colors group-hover:text-amber md:text-3xl">{col.name}</h3>
                    <span className="text-amber transition-transform group-hover:translate-x-1" aria-hidden>→</span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
