import { Suspense, lazy, useEffect, useLayoutEffect, useState } from "react";
import { StoreProvider, useStore } from "./store";
import { initScroll, lockScroll, ScrollTrigger } from "./lib/scroll";
import { hasWebGL, reducedMotion } from "./lib/env";
/* The opening is a WebGL scene and carries three.js: it loads only when it is
   actually about to run, so a returning visit never pays for it. */
const Intro = lazy(() => import("./components/Intro"));
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Manifesto from "./components/Manifesto";
import LivingTree from "./components/LivingTree";
import Craft from "./components/Craft";
import Story from "./components/Story";
import Footer from "./components/Footer";
import Overlays from "./components/Overlays";
import Ambient from "./components/Ambient";

const INTRO_KEY = "ss-intro-seen";

const seenIntro = () => {
  try {
    return !!sessionStorage.getItem(INTRO_KEY);
  } catch {
    return false;
  }
};

function Site() {
  const { panel, open } = useStore();
  const [intro, setIntro] = useState(() => (!reducedMotion && hasWebGL && !seenIntro() ? 1 : 0));
  const [ready, setReady] = useState(() => intro === 0);

  useEffect(() => {
    const stop = initScroll();
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    const gone = () => setIntro(0);
    window.addEventListener("intro:gone", gone);
    return () => {
      window.removeEventListener("intro:gone", gone);
      stop();
    };
  }, []);

  useLayoutEffect(() => {
    lockScroll("panel", !!panel);
    if (!panel) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && open(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [panel, open]);

  return (
    <>
      {intro > 0 && (
        <Suspense fallback={null}>
          <Intro
            key={intro}
            onDone={() => {
              setReady(true);
              try {
                sessionStorage.setItem(INTRO_KEY, "1");
              } catch {
                /* storage unavailable */
              }
            }}
          />
        </Suspense>
      )}
      <div inert={!ready}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[200] focus:rounded-full focus:bg-ivory focus:px-5 focus:py-2 focus:text-sm focus:text-coal"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" inert={!!panel}>
          <Hero ready={ready} />
          <Manifesto />
          <LivingTree />
          <Story />
          <Craft />
        </main>
        <div inert={!!panel}>
          <Footer />
        </div>
        <Overlays />
      </div>
      <Ambient />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Site />
    </StoreProvider>
  );
}
