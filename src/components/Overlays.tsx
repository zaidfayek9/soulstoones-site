import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  PIECE_NOTE,
  PIECE_SIZING,
  STATUS_LABEL,
  allPieces,
  collectionById,
  orderLink,
  stoneById,
  type Piece,
} from "../data";
import { useStore } from "../store";

function Sheet({ label, children, glow }: { label: string; children: ReactNode; glow: string }) {
  return (
    <div className="unveil fixed inset-0 z-[65] overflow-y-auto bg-coal" data-lenis-prevent role="dialog" aria-modal="true" aria-label={label}>
      <div className="pointer-events-none fixed inset-0" style={{ background: `radial-gradient(ellipse at 30% 40%, ${glow}55, transparent 65%)` }} />
      <div className="relative min-h-full px-5 pt-24 pb-16 md:px-12">{children}</div>
    </div>
  );
}

/* A full-screen page for one collection: one piece at a time, its own
   photograph, arrows or a swipe to move, and one way to order. */
function Viewer({ collectionId, startId }: { collectionId: string; startId?: string }) {
  const { open } = useStore();
  const col = collectionById(collectionId);
  const stone = stoneById(col.stone);
  const start = Math.max(0, col.pieces.findIndex((p) => p.id === startId));
  const [i, setI] = useState(start);
  const piece: Piece = col.pieces[i];
  const count = col.pieces.length;
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const go = (d: number) => setI((v) => (v + d + count) % count);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  useEffect(() => {
    history.replaceState(null, "", `#${piece.id}`);
  }, [piece.id]);

  return (
    <Sheet label={`${piece.name} — ${col.name}`} glow={stone.glow}>
      <div className="flex items-center justify-between gap-3">
        <button className="eyebrow hover:text-amber" onClick={() => open(null)}>
          ← All collections
        </button>
        <button className="btn !py-2.5" onClick={() => open(null)}>
          Close ×
        </button>
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-16">
        <div
          className="relative"
          onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
          onPointerCancel={() => (swipe.current = null)}
          onPointerUp={(e) => {
            const s = swipe.current;
            swipe.current = null;
            if (!s || count < 2) return;
            const dx = e.clientX - s.x;
            const dy = e.clientY - s.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
          }}
        >
          <figure className="overflow-hidden rounded-t-[999px] rounded-b-2xl border border-ivory/10 bg-char" style={{ touchAction: "pan-y" }}>
            <img
              key={piece.id}
              src={piece.photo.src}
              srcSet={piece.photo.srcSet}
              sizes="(max-width: 768px) 90vw, 520px"
              width={piece.photo.width}
              height={piece.photo.height}
              alt={`${piece.name} — ${col.line}`}
              draggable={false}
              className="unveil aspect-[4/5] h-full w-full object-cover select-none"
            />
          </figure>

          {count > 1 && (
            <>
              <button onClick={() => go(-1)} aria-label="Previous piece" className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/30 bg-coal/60 text-ivory backdrop-blur transition-colors hover:border-amber hover:text-amber md:left-5">
                ←
              </button>
              <button onClick={() => go(1)} aria-label="Next piece" className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/30 bg-coal/60 text-ivory backdrop-blur transition-colors hover:border-amber hover:text-amber md:right-5">
                →
              </button>
              <p className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full border border-ivory/20 bg-coal/60 px-4 py-1.5 text-xs tracking-[.2em] text-ivory/75 uppercase backdrop-blur">
                {String(i + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </p>
            </>
          )}
        </div>

        <div key={piece.id} className="rise">
          <p className="eyebrow text-amber">
            {piece.eyebrowGroup ?? col.name} · {piece.form}
          </p>
          <h1 className="display mt-3 text-5xl md:text-7xl">{piece.name}</h1>
          <p className="mt-4">
            <span className={`rounded-full border px-3 py-1 text-xs tracking-[.2em] uppercase ${piece.status === "available" ? "border-amber/60 text-amber" : piece.status === "sold-out" ? "border-ivory/25 text-ivory/45" : "border-copper/60 text-copper"}`}>
              {STATUS_LABEL[piece.status]}
            </span>
          </p>
          <p className="mt-5 max-w-md fs-body leading-relaxed text-ivory/75">{piece.blurb}</p>
          <p className="mt-6 max-w-md fs-body leading-relaxed text-ivory/65">{piece.note ?? PIECE_NOTE}</p>
          <p className="mt-3 max-w-md fs-body leading-relaxed text-ivory/65">{piece.sizing ?? PIECE_SIZING}</p>
          <a href={orderLink(piece.name)} target="_blank" rel="noreferrer" className="btn btn-solid mt-8 inline-flex w-full justify-center md:w-auto md:!px-12">
            Ask on Instagram
          </a>
          <p className="mt-3 fs-small text-ivory/40">Opens @soulstoones in Instagram. No prices are listed.</p>
        </div>
      </div>
    </Sheet>
  );
}

export default function Overlays() {
  const { panel, open } = useStore();

  // a piece has its own address: #moonstone-pendant
  useEffect(() => {
    const id = location.hash.replace(/^#\/?/, "");
    if (!id) return;
    const found = allPieces().find((p) => p.id === id);
    if (found) open({ type: "collection", id: found.collectionId, pieceId: found.id });
  }, [open]);

  useEffect(() => {
    if (!panel && location.hash) history.replaceState(null, "", location.pathname + location.search);
  }, [panel]);

  if (!panel) return null;
  if (panel.type === "collection") {
    return <Viewer key={panel.id} collectionId={panel.id} startId={panel.pieceId} />;
  }
  return null;
}
