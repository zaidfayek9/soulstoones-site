import "./intro.css";
import { createRoot } from "react-dom/client";
import Intro from "./components/Intro";

/* Standalone mount for the SOULSTOONES opening sequence.
   Falls back to no intro at all when WebGL is missing. */
const webgl = (() => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
})();

const host = document.getElementById("soul-intro-root");
if (host) {
  if (!webgl) {
    host.style.display = "none";
  } else {
    createRoot(host).render(<Intro onDone={() => {}} />);
  }
}
