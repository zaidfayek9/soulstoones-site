import * as THREE from "three";

export interface Stage {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  size: { w: number; h: number };
  /** run `frame` while the host is on screen */
  start: (frame: (t: number, dt: number) => void) => void;
  dispose: () => void;
}

export function createStage(host: HTMLElement, fov = 35, onResize?: (w: number, h: number) => void): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.4 : 1.6));
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.z = 10;
  const size = { w: 1, h: 1 };
  const resize = () => {
    size.w = host.clientWidth || 1;
    size.h = host.clientHeight || 1;
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    camera.updateProjectionMatrix();
    onResize?.(size.w, size.h);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let raf = 0;
  let visible = false;
  let last = 0;
  let time = 0;
  let cb: ((t: number, dt: number) => void) | null = null;
  const loop = (now: number) => {
    raf = 0;
    if (!visible || !cb) return;
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    time += dt;
    cb(time, dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && cb) {
      last = 0;
      raf = requestAnimationFrame(loop);
    }
  });
  io.observe(host);

  return {
    renderer,
    scene,
    camera,
    size,
    start(frame) {
      cb = frame;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    },
    dispose() {
      cancelAnimationFrame(raf);
      cb = null;
      io.disconnect();
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((x) => x.dispose());
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
