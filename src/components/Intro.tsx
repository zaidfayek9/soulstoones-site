import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { INTRO_STONE } from "../data";
import { buildNecklace, addWarmLights, woodMaterial } from "../lib/necklace";
import { createStage } from "../lib/stage";
import { stoneMaterial } from "../lib/stone";
import { clamp, seeded, smooth } from "../lib/env";
import { gsap, lockScroll } from "../lib/scroll";

const FLOOR = -3.2;
const GRAVITY = 11;

/* ---- tiny Verlet rope ---- */
interface Chain {
  p: THREE.Vector3[];
  o: THREE.Vector3[];
  len: number[];
  pins: Map<number, THREE.Vector3>;
  live: boolean;
}
const makeChain = (pts: THREE.Vector3[]): Chain => ({
  p: pts.map((v) => v.clone()),
  o: pts.map((v) => v.clone()),
  len: pts.slice(1).map((v, i) => v.distanceTo(pts[i])),
  pins: new Map(),
  live: false,
});
const tmp = new THREE.Vector3();
function stepChain(c: Chain, dt: number) {
  for (let i = 0; i < c.p.length; i++) {
    const p = c.p[i];
    const o = c.o[i];
    tmp.subVectors(p, o).multiplyScalar(0.985);
    o.copy(p);
    p.add(tmp);
    p.y -= GRAVITY * dt * dt;
  }
  for (let it = 0; it < 6; it++) {
    for (const [i, v] of c.pins) c.p[i].copy(v);
    for (let i = 0; i < c.len.length; i++) {
      const a = c.p[i];
      const b = c.p[i + 1];
      tmp.subVectors(b, a);
      const d = tmp.length() || 1e-5;
      tmp.multiplyScalar((0.5 * (d - c.len[i])) / d);
      a.add(tmp);
      b.sub(tmp);
    }
    for (let i = 0; i < c.p.length; i++) {
      const p = c.p[i];
      if (p.y < FLOOR + 0.05) {
        p.y = FLOOR + 0.05;
        c.o[i].lerp(p, 0.55);
      }
    }
  }
  for (const [i, v] of c.pins) c.p[i].copy(v);
}

/* ---- wordmark layout shared by the particle targets and the SVG ---- */
function wordmark(portrait: boolean) {
  return portrait
    ? { w: 700, h: 440, size: 190, lines: [["SOUL", 190], ["STOONES", 400]] as [string, number][], fit: [520, 690] }
    : { w: 1400, h: 240, size: 190, lines: [["SOULSTOONES", 186]] as [string, number][], fit: [1380] };
}

function sampleWordmark(portrait: boolean, count: number) {
  const m = wordmark(portrait);
  const c = document.createElement("canvas");
  c.width = m.w;
  c.height = m.h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = `400 ${m.size}px Fraunces, Georgia, serif`;
  g.textAlign = "center";
  g.fillStyle = "#fff";
  m.lines.forEach(([text, y], i) => {
    const natural = g.measureText(text).width;
    g.save();
    g.translate(m.w / 2, y);
    g.scale(m.fit[i] / natural, 1);
    g.fillText(text, 0, 0);
    g.restore();
  });
  const data = g.getImageData(0, 0, m.w, m.h).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < m.h; y += 3)
    for (let x = 0; x < m.w; x += 3) if (data[(y * m.w + x) * 4 + 3] > 140) pts.push([x - m.w / 2, m.h / 2 - y]);
  const r = seeded(5);
  const out = Array.from({ length: count }, (_, i) => pts[Math.floor(((i + r()) / count) * pts.length) % pts.length] ?? [0, 0]);
  // shuffle so dust and shards are both spread across every letter
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const captions = [
  [0, "Tied by hand"],
  [1.8, "Let go"],
  [3.6, "Break open"],
  [6.3, "Become"],
] as const;

export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const mark = useRef<SVGSVGElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const [caption, setCaption] = useState("Tied by hand");
  const [portrait] = useState(() => window.innerWidth / window.innerHeight < 0.95);
  const finished = useRef(false);
  const done = useRef(onDone);
  done.current = onDone;

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    gsap.to(root.current, {
      clipPath: "circle(0% at 50% 50%)",
      duration: 1.2,
      ease: "power4.inOut",
      onStart: () => done.current(),
      onComplete: () => {
        lockScroll("intro", false);
        root.current!.style.display = "none";
        window.dispatchEvent(new Event("intro:gone"));
      },
    });
  };

  useEffect(() => {
    lockScroll("intro", true);
    window.scrollTo(0, 0);
    let cancelled = false;
    let camZ = 13.6;
    let aspect = 1;
    const stage = createStage(host.current!, 35, (w, h) => {
      aspect = w / h;
    });
    const { scene, camera, renderer } = stage;
    renderer.shadowMap.enabled = window.innerWidth >= 768;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    addWarmLights(scene, renderer.shadowMap.enabled);
    camZ = Math.max(13.6, 2.2 / (Math.tan((17.5 * Math.PI) / 180) * aspect));

    const info = INTRO_STONE;
    const nk = buildNecklace(info, 0.95);
    const pivot = new THREE.Group();
    const topY = nk.cordPoints[44].y;
    pivot.position.y = topY;
    nk.group.position.y = -topY;
    pivot.add(nk.group);
    scene.add(pivot);
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 16), woodMaterial());
    peg.rotation.x = Math.PI / 2;
    peg.position.set(0, topY, -0.18);
    scene.add(peg);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.45 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR - 0.02;
    floor.receiveShadow = true;
    scene.add(floor);
    const glowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d")!;
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, "rgba(255,255,255,1)");
      grd.addColorStop(0.3, "rgba(255,255,255,.35)");
      grd.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 7),
      new THREE.MeshBasicMaterial({ map: glowTex, color: 0x7a3a10, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = FLOOR - 0.01;
    scene.add(pool);

    /* chains */
    const rnd = seeded(17);
    const cord = makeChain(nk.cordPoints);
    cord.pins.set(0, nk.cordPoints[0].clone());
    cord.pins.set(89, nk.cordPoints[89].clone());
    cord.pins.set(44, nk.cordPoints[44].clone());
    cord.pins.set(45, nk.cordPoints[45].clone());
    const nets = nk.netPoints.map((pts) => ({ chain: makeChain(pts), at: 2.05 + rnd() * 0.85 }));
    const knotBodies = nk.knots.children.map((m) => ({
      m: m as THREE.Mesh,
      at: 2.0 + rnd() * 0.9,
      v: m.position.clone().normalize().multiplyScalar(0.8 + rnd()),
    }));

    /* shards + dust (hidden until impact) */
    const small = window.innerWidth < 768;
    const SH = small ? 90 : 140;
    const DU = small ? 1900 : 3600;
    const shardGeo = new THREE.IcosahedronGeometry(1, 0);
    {
      const p = shardGeo.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const k = 0.55 + Math.abs(Math.sin(v.x * 12.1 + v.y * 7.7 + v.z * 5.3)) * 0.9;
        p.setXYZ(i, v.x * k, v.y * k * 0.7, v.z * k);
      }
      shardGeo.computeVertexNormals();
    }
    const shardMat = stoneMaterial(info, { facet: 1, scale: 2 });
    const shards = new THREE.InstancedMesh(shardGeo, shardMat, SH);
    shards.visible = false;
    shards.frustumCulled = false;
    scene.add(shards);

    const dustGeo = new THREE.BufferGeometry();
    const dPos = new Float32Array(DU * 3);
    const dCol = new Float32Array(DU * 3);
    const palette = ["#ffcf7a", "#e8891f", "#b8581a", "#f4e3c4"].map((c) => new THREE.Color(c));
    for (let i = 0; i < DU; i++) palette[Math.floor(rnd() * 4)].toArray(dCol, i * 3);
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
    dustGeo.setAttribute("color", new THREE.BufferAttribute(dCol, 3));
    // harder-edged sprite than the glow, so the dust can draw legible letters
    const moteTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d")!;
      const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grd.addColorStop(0, "rgba(255,255,255,1)");
      grd.addColorStop(0.55, "rgba(255,255,255,.9)");
      grd.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })();
    const dustMat = new THREE.PointsMaterial({
      size: small ? 0.14 : 0.12,
      map: moteTex,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    dust.visible = false;
    dust.frustumCulled = false;
    scene.add(dust);

    type Body = { p: THREE.Vector3; v: THREE.Vector3; r: THREE.Euler; w: THREE.Vector3; s: number; from: THREE.Vector3; to: THREE.Vector3; delay: number };
    const body = (speed: number, s: number): Body => {
      const dir = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
      const p = dir.clone().multiplyScalar(Math.cbrt(rnd()) * 0.85);
      p.y += FLOOR + 1.05;
      const v = dir.clone().multiplyScalar(speed * (0.35 + rnd()));
      v.y = Math.abs(v.y) * 1.1 + rnd() * speed * 0.5;
      return { p, v, r: new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6), w: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(14), s, from: new THREE.Vector3(), to: new THREE.Vector3(), delay: rnd() * 0.55 };
    };
    const sb = Array.from({ length: SH }, (_, i) => body(4.2, (i < 9 ? 0.3 + rnd() * 0.18 : 0.04 + rnd() * rnd() * 0.2) * (small ? 0.72 : 1)));
    const db = Array.from({ length: DU }, () => body(rnd() < 0.3 ? 6 : 2.6, 1));

    let targetsSet = false;
    const setTargets = () => {
      const visH = 2 * camZ * Math.tan((17.5 * Math.PI) / 180);
      const visW = visH * aspect;
      const m = wordmark(portrait);
      const worldW = Math.min(visW * (portrait ? 0.86 : 0.8), visH * (portrait ? 0.7 : 4));
      const k = worldW / m.w;
      const pts = sampleWordmark(portrait, DU + SH);
      const place = (b: Body, i: number) => {
        const [x, y] = pts[i];
        b.to.set(x * k, y * k + 0.2, (rnd() - 0.5) * 0.08);
        b.from.copy(b.p);
      };
      db.forEach((b, i) => place(b, i));
      sb.forEach((b, i) => place(b, DU + i));
      if (mark.current) mark.current.style.width = `${(worldW / visW) * 100}%`;
      targetsSet = true;
    };

    const dummy = new THREE.Object3D();
    const look = new THREE.Vector3();
    let t = 0;
    let broke = false;
    let capIndex = 0;

    const frame = (_: number, dt: number) => {
      t += dt;
      const ci = captions.reduce((a, c, i) => (t >= c[0] ? i : a), 0);
      if (ci !== capIndex) {
        capIndex = ci;
        setCaption(captions[ci][1]);
      }
      shardMat.uniforms.uTime.value = t;
      nk.stone.material.uniforms.uTime.value = t;

      // gentle pendulum that settles before the knot gives way
      pivot.rotation.z = Math.sin(t * 2.3) * 0.045 * (1 - smooth(0.6, 1.8, t));
      nk.pendant.rotation.y = broke ? 0 : Math.sin(t * 1.4) * 0.35 * (1 - smooth(1.2, 2.0, t));

      const sub = Math.min(dt, 0.033) / 2;
      if (t > 1.8) {
        // bail knot unwinds
        const bailKnot = knotBodies[knotBodies.length - 1];
        bailKnot.at = 1.85;
        if (t > 2.4) {
          cord.pins.delete(0);
          cord.pins.delete(89);
        }
        if (t > 2.95) {
          cord.pins.delete(44);
          cord.pins.delete(45);
        }
        if (!cord.live && t > 2.4) {
          cord.live = true;
          cord.o.forEach((o, i) => (o.x += (i < 45 ? 1 : -1) * 0.018));
        }
        if (cord.live) {
          stepChain(cord, sub);
          stepChain(cord, sub);
          nk.main.update(cord.p);
          nk.placeStrung(cord.p);
        }
        nets.forEach((n, ni) => {
          if (t < n.at) {
            // strands visibly loosen before they drop
            const loose = smooth(n.at - 0.45, n.at, t) * 0.11;
            if (loose > 0) {
              n.chain.p.forEach((p, i) => {
                p.copy(nk.netPoints[ni][i]).multiplyScalar(1 + loose * Math.sin((i / 45) * Math.PI));
                n.chain.o[i].copy(p);
              });
              nk.net[ni].update(n.chain.p);
            }
            return;
          }
          if (!n.chain.live) {
            n.chain.live = true;
            n.chain.o.forEach((o) => o.addScaledVector(tmp.copy(o).normalize(), -0.02 - (ni % 3) * 0.006));
          }
          stepChain(n.chain, sub);
          stepChain(n.chain, sub);
          nk.net[ni].update(n.chain.p);
        });
        knotBodies.forEach((k) => {
          if (t < k.at) return;
          k.v.y -= GRAVITY * dt;
          k.m.position.addScaledVector(k.v, dt);
          k.m.rotation.x += dt * 6;
          if (k.m.position.y < FLOOR + 0.06) {
            k.m.position.y = FLOOR + 0.06;
            k.v.multiplyScalar(0.5);
            k.v.y = 0;
          }
        });
      }

      // the stone falls free of its cord
      const fall = Math.max(0, t - 3.05);
      const y = -0.5 * GRAVITY * fall * fall;
      if (!broke) {
        nk.stone.position.y = y;
        nk.stone.rotation.z = fall * 0.9;
        nk.stone.rotation.x = fall * 0.5;
        if (y - 1.02 <= FLOOR) {
          broke = true;
          nk.stone.visible = false;
          shards.visible = dust.visible = true;
          gsap.fromTo(flash.current, { opacity: 0.85 }, { opacity: 0, duration: 0.9, ease: "power2.out" });
        }
      }

      if (broke) {
        if (t > 6.15 && !targetsSet) setTargets();
        const stepBody = (b: Body, drag: number, heavy: boolean) => {
          if (targetsSet) {
            const k = clamp((t - 6.15 - b.delay) / 1.55);
            const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
            b.p.lerpVectors(b.from, b.to, e);
            const swirl = Math.sin(e * Math.PI) * (1 - e) * 2.2;
            b.p.x += Math.sin(b.delay * 30 + e * 5) * swirl;
            b.p.y += Math.cos(b.delay * 50 + e * 4) * swirl * 0.6;
            b.p.z += Math.sin(b.delay * 70) * swirl;
            b.r.x += b.w.x * dt * 0.1 * (1 - e);
            return;
          }
          const floating = smooth(4.9, 5.6, t);
          b.v.y += (-GRAVITY * (1 - floating) * (heavy ? 1 : 0.55) + floating * 1.5) * dt;
          b.v.multiplyScalar(Math.pow(drag - floating * 0.25, dt));
          b.p.addScaledVector(b.v, dt);
          b.r.x += b.w.x * dt;
          b.r.y += b.w.y * dt;
          b.w.multiplyScalar(Math.pow(0.5, dt));
          const low = FLOOR + (heavy ? b.s * 0.5 : 0.02);
          if (b.p.y < low) {
            b.p.y = low;
            b.v.y = Math.abs(b.v.y) * (heavy ? 0.32 : 0.08);
            b.v.x *= 0.75;
            b.v.z *= 0.75;
            b.w.multiplyScalar(0.7);
          }
        };
        const settle = smooth(6.4, 8.2, t);
        sb.forEach((b, i) => {
          stepBody(b, 0.7, true);
          dummy.position.copy(b.p);
          dummy.rotation.copy(b.r);
          dummy.scale.setScalar(b.s + (0.035 - b.s) * settle);
          dummy.updateMatrix();
          shards.setMatrixAt(i, dummy.matrix);
        });
        shards.instanceMatrix.needsUpdate = true;
        db.forEach((b, i) => {
          stepBody(b, 0.3, false);
          b.p.toArray(dPos, i * 3);
        });
        dustGeo.attributes.position.needsUpdate = true;
        dustMat.size = (small ? 0.14 : 0.12) * (1 - settle * 0.2);
      }

      // the loosened cord sinks into the dark before the logo forms
      nk.group.position.y = -topY - smooth(5.6, 7.4, t) * 7;

      // camera
      const push = smooth(0, 2, t);
      const down = smooth(2.9, 3.9, t) * (1 - smooth(5.6, 7.4, t));
      const shake = broke ? Math.max(0, 1 - (t - 3.65) * 2) * 0.13 : 0;
      look.set(0, 0.45 - down * 1.35 - smooth(5.6, 7.4, t) * 0.25, 0);
      camera.position.set(
        Math.sin(t * 90) * shake + Math.sin(t * 0.4) * 0.25 * (1 - smooth(5.5, 7, t)),
        look.y + down * 1.2 + Math.cos(t * 77) * shake,
        camZ * (1.08 - push * 0.08),
      );
      camera.lookAt(look);
      pool.material.opacity = 0.55 * (1 - smooth(6, 7.5, t));
      peg.visible = t < 6;

      if (t > 7.9) {
        const k = smooth(7.9, 9.0, t);
        if (mark.current) mark.current.style.opacity = String(k);
        dustMat.opacity = 1 - k * 0.75;
        shards.visible = t < 8.6;
      }
      if (t > 9.8) finish();
    };

    Promise.race([document.fonts.load("400 190px Fraunces"), new Promise((r) => setTimeout(r, 900))]).then(() => {
      if (!cancelled) stage.start(frame);
    });

    return () => {
      cancelled = true;
      stage.dispose();
      glowTex.dispose();
      moteTex.dispose();
      lockScroll("intro", false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const m = wordmark(portrait);
  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 55%, #2a170c 0%, #0b0807 62%)", clipPath: "circle(150% at 50% 50%)" }}
      role="dialog"
      aria-label="SOULSTOONES opening sequence"
    >
      <div ref={host} className="absolute inset-0" />
      <div ref={flash} className="pointer-events-none absolute inset-0 opacity-0" style={{ background: "radial-gradient(circle at 50% 75%, rgba(255,190,100,.55), transparent 55%)" }} />
      <svg
        ref={mark}
        viewBox={`0 0 ${m.w} ${m.h}`}
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0"
        style={{ top: "50%" }}
        aria-hidden
      >
        {m.lines.map(([text, y], i) => (
          <text key={text} x={m.w / 2} y={y} textAnchor="middle" textLength={m.fit[i]} lengthAdjust="spacingAndGlyphs" fill="#f3e6cf" fontSize={m.size} style={{ fontFamily: "Fraunces", fontWeight: 400, fontOpticalSizing: "none" }}>
            {text}
          </text>
        ))}
      </svg>
      <p key={caption} className="rise eyebrow absolute bottom-10 left-6 text-ivory/60 md:left-12">
        {caption}
      </p>
      <button onClick={finish} className="btn absolute right-5 bottom-6 !py-3 md:right-10">
        Skip intro
      </button>
    </div>
  );
}
