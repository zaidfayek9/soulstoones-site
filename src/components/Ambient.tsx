import { useEffect, useRef } from "react";
import { finePointer, reducedMotion } from "../lib/env";

/** Dust motes, a crystalline cursor trail and the desktop cursor. */
export default function Ambient() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const c = canvas.current!;
    const g = c.getContext("2d")!;
    let w = 0;
    let h = 0;
    const resize = () => {
      w = c.width = window.innerWidth;
      h = c.height = window.innerHeight;
    };
    resize();
    const motes = Array.from({ length: window.innerWidth < 768 ? 26 : 60 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.4,
      z: Math.random(),
      p: Math.random() * 6.28,
    }));
    const shards: { x: number; y: number; vx: number; vy: number; life: number; a: number; s: number }[] = [];
    const mouse = { x: -100, y: -100, rx: -100, ry: -100 };
    let lastShard = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const d = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      const now = performance.now();
      if (d > 8 && now - lastShard > 55) {
        lastShard = now;
        shards.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 0.7, vy: Math.random() * 0.7, life: 1, a: Math.random() * 6, s: 2 + Math.random() * 4 });
      }
      const t = (e.target as Element | null)?.closest?.("[data-cursor], a, button, input");
      const text = t?.getAttribute("data-cursor") ?? "";
      if (label.current) label.current.textContent = text;
      const size = text ? 76 : t ? 46 : 30;
      if (ring.current) {
        ring.current.style.width = ring.current.style.height = `${size}px`;
        ring.current.style.background = text ? "rgba(227,145,40,.92)" : "transparent";
      }
    };
    if (finePointer) document.body.classList.add("has-cursor");

    let raf = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      g.clearRect(0, 0, w, h);
      const sy = window.scrollY;
      for (const m of motes) {
        const x = ((m.x + Math.sin(t * 0.00008 + m.p) * 0.03) * w + w) % w;
        const y = ((((m.y - t * 0.000006 * (0.3 + m.z)) * h - sy * m.z * 0.18) % h) + h) % h;
        const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 220);
        g.fillStyle = `rgba(235,180,105,${0.12 + m.z * 0.22 + near * 0.5 + Math.sin(t * 0.001 + m.p) * 0.08})`;
        g.beginPath();
        g.arc(x, y, m.r * (0.6 + m.z), 0, 6.29);
        g.fill();
      }
      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.life -= 0.022;
        if (s.life <= 0) {
          shards.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.a += 0.04;
        g.save();
        g.translate(s.x, s.y);
        g.rotate(s.a);
        g.fillStyle = `rgba(232,160,70,${s.life * 0.55})`;
        g.strokeStyle = `rgba(255,230,190,${s.life * 0.6})`;
        g.beginPath();
        g.moveTo(0, -s.s * 1.6);
        g.lineTo(s.s * 0.7, 0);
        g.lineTo(0, s.s);
        g.lineTo(-s.s * 0.5, -s.s * 0.2);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      if (finePointer && dot.current && ring.current) {
        mouse.rx += (mouse.x - mouse.rx) * 0.18;
        mouse.ry += (mouse.y - mouse.ry) * 0.18;
        dot.current.style.transform = `translate(${mouse.x}px, ${mouse.y}px) translate(-50%,-50%)`;
        ring.current.style.transform = `translate(${mouse.rx}px, ${mouse.ry}px) translate(-50%,-50%)`;
      }
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.body.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div className="grain" aria-hidden />
      {!reducedMotion && <canvas ref={canvas} className="pointer-events-none fixed inset-0 z-[35]" aria-hidden />}
      {finePointer && !reducedMotion && (
        <div aria-hidden>
          <div ref={dot} className="pointer-events-none fixed top-0 left-0 z-[120] h-1.5 w-1.5 rounded-full bg-ivory" style={{ transform: "translate(-100px,-100px)" }} />
          <div ref={ring} className="pointer-events-none fixed top-0 left-0 z-[119] flex items-center justify-center rounded-full border border-amber/60 transition-[width,height,background] duration-300" style={{ width: 30, height: 30, transform: "translate(-100px,-100px)" }}>
            <span ref={label} className="text-xs font-semibold tracking-[.2em] text-coal uppercase" />
          </div>
        </div>
      )}
    </>
  );
}
