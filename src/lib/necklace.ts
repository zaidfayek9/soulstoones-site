import * as THREE from "three";
import type { StoneInfo } from "../data";
import { seeded } from "./env";
import { makeSurface, stoneGeometry, stoneMaterial } from "./stone";

/* ---------------- procedural cord & wood textures ---------------- */
function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export function cordMaterial() {
  const map = canvasTexture(64, 64, (c) => {
    c.fillStyle = "#6a3b1f";
    c.fillRect(0, 0, 64, 64);
    for (let i = -64; i < 128; i += 10) {
      c.strokeStyle = "#3a1d0d";
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 40, 64);
      c.stroke();
      c.strokeStyle = "#9a6038";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(i + 4.5, 0);
      c.lineTo(i + 44.5, 64);
      c.stroke();
    }
  });
  map.repeat.set(40, 1);
  return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.5, roughness: 0.82, metalness: 0 });
}

export function woodMaterial() {
  const r = seeded(8);
  const map = canvasTexture(256, 128, (c) => {
    c.fillStyle = "#8a5126";
    c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 70; i++) {
      c.strokeStyle = r() > 0.45 ? `rgba(58,28,10,${0.2 + r() * 0.5})` : `rgba(196,136,78,${0.2 + r() * 0.4})`;
      c.lineWidth = 0.6 + r() * 2.6;
      const y = r() * 128;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(80, y + r() * 14 - 7, 170, y + r() * 14 - 7, 256, y);
      c.stroke();
    }
  });
  return new THREE.MeshStandardMaterial({ map, roughness: 0.48, metalness: 0.05 });
}

export function addWarmLights(scene: THREE.Scene, shadows = false) {
  scene.add(new THREE.HemisphereLight(0xffe4c4, 0x140a05, 1.1));
  const key = new THREE.DirectionalLight(0xffd9a8, 2.8);
  key.position.set(-4, 7, 6);
  if (shadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    const s = key.shadow.camera;
    s.left = s.bottom = -7;
    s.right = s.top = 7;
    key.shadow.bias = -0.002;
  }
  const rim = new THREE.DirectionalLight(0xff7a2a, 2.2);
  rim.position.set(5, 1, -4);
  scene.add(key, rim);
  return key;
}

/* ---------------- updatable tube (cord that can move) ---------------- */
export class Rope {
  mesh: THREE.Mesh;
  private sides: number;
  private n: number;
  private radius: number;
  constructor(points: THREE.Vector3[], radius: number, material: THREE.Material, sides = 7) {
    this.n = points.length;
    this.sides = sides;
    this.radius = radius;
    const g = new THREE.BufferGeometry();
    const count = this.n * (sides + 1);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const uv = new Float32Array(count * 2);
    const idx: number[] = [];
    for (let i = 0; i < this.n; i++)
      for (let j = 0; j <= sides; j++) {
        uv.set([i / (this.n - 1), j / sides], (i * (sides + 1) + j) * 2);
        if (i < this.n - 1 && j < sides) {
          const a = i * (sides + 1) + j;
          const b = a + sides + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.update(points);
  }
  update(pts: THREE.Vector3[]) {
    const g = this.mesh.geometry;
    const pos = g.attributes.position as THREE.BufferAttribute;
    const nor = g.attributes.normal as THREE.BufferAttribute;
    const t = new THREE.Vector3();
    const u = new THREE.Vector3(0.31, 0.22, 0.92);
    const v = new THREE.Vector3();
    for (let i = 0; i < this.n; i++) {
      t.subVectors(pts[Math.min(i + 1, this.n - 1)], pts[Math.max(i - 1, 0)]).normalize();
      u.addScaledVector(t, -u.dot(t)).normalize();
      v.crossVectors(t, u);
      for (let j = 0; j <= this.sides; j++) {
        const a = (j / this.sides) * Math.PI * 2;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const nx = u.x * c + v.x * s;
        const ny = u.y * c + v.y * s;
        const nz = u.z * c + v.z * s;
        const k = i * (this.sides + 1) + j;
        nor.setXYZ(k, nx, ny, nz);
        pos.setXYZ(k, pts[i].x + nx * this.radius, pts[i].y + ny * this.radius, pts[i].z + nz * this.radius);
      }
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
  }
  /** draw only the first `f` (0..1) of the cord */
  reveal(f: number) {
    const segs = Math.floor((this.n - 1) * Math.max(0, Math.min(1, f)));
    this.mesh.geometry.setDrawRange(0, segs * this.sides * 6);
    this.mesh.visible = segs > 0;
  }
}

/* ---------------- the SOULSTOONES necklace ---------------- */
const sph = (theta: number, phi: number) =>
  new THREE.Vector3(Math.sin(theta) * Math.sin(phi), Math.cos(theta), Math.sin(theta) * Math.cos(phi));

export function buildNecklace(info: StoneInfo, size = 0.95) {
  const cord = cordMaterial();
  const wood = woodMaterial();
  const surf = makeSurface(info, size);
  const stone = new THREE.Mesh(stoneGeometry(info, size, 20), stoneMaterial(info, { facet: 0.6, scale: 1.2 }));
  stone.castShadow = true;

  /* cord net: two opposing families of spirals pressed into the surface → diamond knots */
  const NET = 7;
  const SEG = 46;
  const t0 = 0.5;
  const t1 = 2.75;
  const twist = 1.75;
  const netPoints: THREE.Vector3[][] = [];
  for (let dir = -1; dir <= 1; dir += 2)
    for (let k = 0; k < NET; k++) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < SEG; i++) {
        const s = i / (SEG - 1);
        pts.push(surf(sph(t0 + (t1 - t0) * s, (k / NET) * Math.PI * 2 + dir * s * twist), 0.012));
      }
      netPoints.push(pts);
    }
  // collar wraps at the crown and base of the net
  [t0, t0 + 0.09, t1].forEach((th) => {
    netPoints.push(Array.from({ length: SEG }, (_, i) => surf(sph(th, (i / (SEG - 1)) * Math.PI * 2), 0.02)));
  });
  // four risers gathering the net into the bail
  const bail = surf(sph(0.001, 0)).add(new THREE.Vector3(0, 0.32, 0));
  for (let k = 0; k < 4; k++) {
    const phi = (k / 4) * Math.PI * 2 + 0.4;
    const curve = new THREE.CatmullRomCurve3([surf(sph(t0, phi), 0.02), surf(sph(t0 * 0.5, phi), 0.035), bail.clone()]);
    netPoints.push(curve.getPoints(SEG - 1));
  }
  const net = netPoints.map((pts) => new Rope(pts, 0.036 * size, cord, 6));

  /* knots at net crossings */
  const knotGeo = new THREE.TorusKnotGeometry(0.042 * size, 0.023 * size, 32, 6, 2, 3);
  const knots = new THREE.Group();
  const step = Math.PI / NET / twist;
  for (let row = 0; row <= Math.floor(1 / step); row++) {
    const s = row * step;
    if (s <= 0.02 || s >= 0.98) continue;
    for (let k = 0; k < NET; k++) {
      const phi = (k / NET) * Math.PI * 2 + s * twist;
      const theta = t0 + (t1 - t0) * s;
      const k3 = new THREE.Mesh(knotGeo, cord);
      surf(sph(theta, phi), 0.022, k3.position);
      k3.lookAt(k3.position.clone().multiplyScalar(2));
      knots.add(k3);
    }
  }
  const bottomKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.1 * size, 0.04 * size, 60, 8, 2, 5), cord);
  surf(sph(Math.PI - 0.001, 0), 0.04, bottomKnot.position);
  knots.add(bottomKnot);
  const bailKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.11 * size, 0.045 * size, 60, 8, 2, 3), cord);
  bailKnot.position.copy(bail);
  knots.add(bailKnot);

  /* the long cord: bail → left → nail → right → bail */
  const top = 4.1;
  const loop = new THREE.CatmullRomCurve3(
    [
      bail.clone().add(new THREE.Vector3(-0.06, 0, 0.02)),
      new THREE.Vector3(-0.55, bail.y + 0.42, 0.05),
      new THREE.Vector3(-1.08, bail.y + 1.3, 0),
      new THREE.Vector3(-0.72, top - 0.7, -0.04),
      new THREE.Vector3(0, top, -0.08),
      new THREE.Vector3(0.72, top - 0.7, -0.04),
      new THREE.Vector3(1.08, bail.y + 1.3, 0),
      new THREE.Vector3(0.55, bail.y + 0.42, 0.05),
      bail.clone().add(new THREE.Vector3(0.06, 0, 0.02)),
    ],
    false,
    "catmullrom",
    0.5,
  );
  const cordPoints = loop.getSpacedPoints(89);
  const main = new Rope(cordPoints, 0.04, cord);

  /* wooden beads and small knots strung on the cord */
  const beadGeo = new THREE.SphereGeometry(1, 28, 20);
  const smallKnot = new THREE.TorusKnotGeometry(0.052, 0.028, 48, 6, 2, 3);
  const strung: { mesh: THREE.Mesh; index: number; bead: boolean }[] = [];
  const addBead = (index: number, r: number, squash = 0.86) => {
    const m = new THREE.Mesh(beadGeo, wood);
    m.scale.set(r, r * squash, r);
    m.castShadow = true;
    strung.push({ mesh: m, index, bead: true });
  };
  const addKnot = (index: number) => strung.push({ mesh: new THREE.Mesh(smallKnot, cord), index, bead: false });
  [
    [14, 0.17],
    [20, 0.13],
    [26, 0.1],
  ].forEach(([i, r]) => {
    addBead(i, r);
    addBead(89 - i, r);
  });
  [10, 17, 23, 30, 59, 66, 72, 79].forEach(addKnot);

  const up = new THREE.Vector3(0, 1, 0);
  const tan = new THREE.Vector3();
  const placeStrung = (pts: THREE.Vector3[]) => {
    for (const s of strung) {
      s.mesh.position.copy(pts[s.index]);
      tan.subVectors(pts[s.index + 1], pts[s.index - 1]).normalize();
      s.mesh.quaternion.setFromUnitVectors(up, tan);
    }
  };
  placeStrung(cordPoints);

  const group = new THREE.Group();
  const pendant = new THREE.Group();
  pendant.add(stone, knots);
  net.forEach((n) => pendant.add(n.mesh));
  group.add(pendant, main.mesh, ...strung.map((s) => s.mesh));

  return { group, pendant, stone, knots, net, netPoints, main, cordPoints, strung, placeStrung, bail };
}
