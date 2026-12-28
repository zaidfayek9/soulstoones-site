import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StoneInfo } from "../data";
import { seeded } from "./env";

/** Deterministic raw-stone radius for any direction: soft noise plus chiselled planes. */
export function makeRadius(seed: number) {
  const r = seeded(seed);
  const waves = Array.from({ length: 7 }, (_, i) => ({
    d: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
    f: 1.4 + i * 0.85 + r(),
    p: r() * 6.28,
    a: 0.13 / (1 + i * 0.7),
  }));
  const planes = Array.from({ length: 16 }, () => ({
    n: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
    d: 0.86 + r() * 0.2,
  }));
  return (dir: THREE.Vector3) => {
    let v = 1;
    for (const w of waves) v += Math.sin(dir.dot(w.d) * w.f * 2 + w.p) * w.a;
    for (const p of planes) {
      const c = dir.dot(p.n);
      if (c > 0.2) {
        const lim = p.d / c;
        if (lim < v) v = lim + (v - lim) * 0.12;
      }
    }
    return v;
  };
}

/** Surface point on a stone for a direction, scaled; `off` pushes it proud of the surface. */
export function makeSurface(info: StoneInfo, size = 1) {
  const radius = makeRadius(info.seed);
  return (dir: THREE.Vector3, off = 0, out = new THREE.Vector3()) => {
    const r = radius(dir) * size;
    return out.set(dir.x * info.scale[0] * (r + off), dir.y * info.scale[1] * (r + off), dir.z * info.scale[2] * (r + off));
  };
}

export function stoneGeometry(info: StoneInfo, size = 1, detail = 24) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  g = mergeVertices(g);
  const surf = makeSurface(info, size);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    surf(v, 0, v);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const vertex = /* glsl */ `
varying vec3 vObj; varying vec3 vN; varying vec3 vW; varying vec3 vCamObj;
void main(){
  vec4 p = vec4(position,1.0);
  vec3 n = normal;
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = modelMatrix * instanceMatrix;
  #endif
  vObj = position;
  vec4 w = m * p;
  vW = w.xyz;
  vN = normalize(mat3(m) * n);
  vCamObj = (inverse(m) * vec4(cameraPosition,1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragment = /* glsl */ `
precision highp float;
uniform float uType, uTime, uFacet, uInner, uScale, uOpacity, uReveal;
uniform vec3 uA, uB, uC, uLight;
uniform vec3 uSpot[3];
varying vec3 vObj; varying vec3 vN; varying vec3 vW; varying vec3 vCamObj;

float hash(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y), f.z);
}
float fbm(vec3 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.13; a*=0.5; } return v; }

void main(){
  vec3 p = vObj * uScale;
  vec3 V = normalize(cameraPosition - vW);
  vec3 flatN = normalize(cross(dFdx(vW), dFdy(vW)));
  vec3 N = normalize(mix(normalize(vN), flatN, uFacet));
  vec3 bump = vec3(noise(p*9.0), noise(p*9.0+11.0), noise(p*9.0+23.0)) - 0.5;
  vec3 bump2 = vec3(noise(p*28.0), noise(p*28.0+5.0), noise(p*28.0+9.0)) - 0.5;
  N = normalize(N + bump*0.22 + bump2*0.14);
  vec3 L = normalize(uLight);
  vec3 H = normalize(L + V);

  float n1 = fbm(p*2.2);
  float n2 = fbm(p*5.0 + n1*3.0);
  float vein = smoothstep(0.035, 0.0, abs(n2 - 0.5));
  vec3 base; float trans = 0.0; float gloss = 70.0; float spec = 0.55; vec3 extra = vec3(0.0);

  if(uType < 0.5){
    base = mix(uA, uB, smoothstep(0.32,0.72,n1));
    base = mix(base, uC, vein*0.45);
    base *= 0.75 + 0.5*noise(p*14.0);
    trans = 1.0; gloss = 90.0;
  } else if(uType < 1.5){
    float band = 0.5+0.5*sin(p.y*13.0 + fbm(p*1.7)*11.0 + p.x*2.0);
    base = mix(uA, uB, smoothstep(0.25,0.8,band));
    float fib = noise(vec3(p.x*40.0, p.y*3.0, p.z*40.0));
    float cat = pow(max(dot(N,H),0.0), 7.0);
    extra = uC * cat * smoothstep(0.35,0.9,band) * (0.5+fib) * 1.1;
  } else if(uType < 2.5){
    base = mix(uA, uB, smoothstep(0.45,0.75,n2));
    float ripple = smoothstep(0.85,1.0, sin(length(p-vec3(.9,.4,.6))*26.0 + n1*4.0));
    base += uC*ripple*0.05;
    extra = uC * pow(max(dot(N,H),0.0), 6.0) * n1 * 0.35;
    gloss = 160.0; spec = 1.1;
  } else if(uType < 3.5){
    base = mix(uA, uB, smoothstep(0.3,0.68,n1));
    base = mix(base, uC, vein*0.55 + smoothstep(0.6,0.8,n2)*0.35);
    trans = 0.55;
  } else if(uType < 4.5){
    base = mix(uA, uB, smoothstep(0.35,0.72,n2));
    base = mix(base, vec3(0.55,0.58,0.66), smoothstep(0.66,0.74,fbm(p*3.4+7.0))*0.8);
    float fl = step(0.79, noise(p*34.0)) * smoothstep(0.4,0.65,fbm(p*3.0+2.0));
    base = mix(base, uC*0.6, fl);
    extra = uC * fl * pow(max(dot(N,H),0.0), 4.0) * 1.6;
    spec = 0.3; gloss = 40.0;
  } else if(uType < 5.5){
    base = mix(uA, uB, smoothstep(0.3,0.75,n1*0.6+n2*0.4));
    float g = step(0.8, noise(p*46.0));
    extra = uC * g * pow(max(dot(normalize(N+bump2*1.4),H),0.0), 8.0) * 2.0;
    trans = 0.35;
  } else {
    base = mix(uA, uB, smoothstep(0.35,0.7,n2));
    float layer = fbm(vec3(p.x*1.4, p.y*4.0, p.z*1.4) + 3.0);
    float ang = dot(reflect(-V,N), normalize(vec3(0.3,0.7,0.5)));
    float flash = smoothstep(0.45,0.62,layer) * smoothstep(-0.1,0.9,ang + (n1-0.5)*0.8);
    vec3 irid = mix(uC, vec3(0.75,0.48,0.08), smoothstep(0.45,0.65,fbm(p*1.3+9.0)));
    extra = irid * flash * 0.95;
    gloss = 100.0; spec = 0.8;
  }

  float diff = max(dot(N,L),0.0);
  float wrap = max(dot(N,L)*0.5+0.5, 0.0);
  vec3 col = base * (0.07 + diff*0.85 + wrap*0.28);

  vec3 R = reflect(-V,N);
  float soft = smoothstep(0.78,0.99, dot(R, normalize(vec3(-0.55,0.65,0.52))));
  float strip = smoothstep(0.13,0.0, abs(R.x-0.72)) * smoothstep(-0.3,0.5,R.y);
  float floorGlow = smoothstep(-0.1,-0.95,R.y);
  float fres = pow(1.0 - max(dot(N,V),0.0), 3.0);

  if(trans > 0.0){
    vec3 rd = normalize(vObj - vCamObj);
    vec3 q = p; float acc = 0.0;
    for(int i=0;i<6;i++){
      q += rd*0.19;
      float d = fbm(q*3.1 + vec3(0.0, uTime*0.03, 0.0));
      acc += smoothstep(0.52,0.8,d) * (1.0 - float(i)/7.0);
    }
    float back = pow(max(dot(-L, V)*0.5+0.5, 0.0), 2.0);
    float core = pow(max(dot(N,V),0.0), 1.6);
    col += (uB*acc*0.55 + uC*acc*acc*0.22) * trans * uInner;
    col += uB * core * (0.16 + back*0.35) * trans * uInner;
    // Inclusions suspended inside the stone (hidden details)
    for(int k=0;k<3;k++){
      vec3 rel = uSpot[k] - vObj;
      float t = max(dot(rel, rd), 0.0);
      float d = length(rel - rd*t);
      float shimmer = 0.7 + 0.3*noise(vObj*40.0 + float(k));
      col += vec3(1.0,0.72,0.3) * (smoothstep(0.075,0.0,d)*0.9 + smoothstep(0.24,0.0,d)*0.18) * shimmer * uReveal;
      col *= 1.0 - smoothstep(0.02,0.0,abs(d-0.11)) * 0.5 * uReveal;
    }
  }

  col += extra;
  col += vec3(1.0,0.9,0.76) * pow(max(dot(N,H),0.0), gloss) * spec;
  col += vec3(1.0,0.86,0.66) * soft * 0.35 * spec;
  col += vec3(0.6,0.7,0.85) * strip * 0.09 * spec;
  col += vec3(0.75,0.3,0.06) * floorGlow * 0.12;
  col += mix(uB, vec3(1.0,0.6,0.25), 0.55) * fres * 0.55;

  gl_FragColor = vec4(col, uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function stoneMaterial(info: StoneInfo, opts: { facet?: number; scale?: number } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uType: { value: info.type },
      uTime: { value: 0 },
      uFacet: { value: opts.facet ?? 0.5 },
      uInner: { value: 1 },
      uScale: { value: opts.scale ?? 1 },
      uOpacity: { value: 1 },
      uReveal: { value: 0 },
      uA: { value: new THREE.Color(info.colors[0]) },
      uB: { value: new THREE.Color(info.colors[1]) },
      uC: { value: new THREE.Color(info.colors[2]) },
      uLight: { value: new THREE.Vector3(-0.5, 0.7, 0.8) },
      uSpot: { value: [new THREE.Vector3(9, 9, 9), new THREE.Vector3(9, 9, 9), new THREE.Vector3(9, 9, 9)] },
    },
  });
}
