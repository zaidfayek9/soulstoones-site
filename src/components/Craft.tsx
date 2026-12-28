import { useState } from "react";

const STAGES = [
  { title: "Choose", text: "Anwar chooses the stone first. Its weight, its colour, the flaws it came with: all of that decides what the piece will be." },
  { title: "Match", text: "Then the cord: leather, cotton or black, with beads chosen to sit with the stone." },
  { title: "Wrap", text: "Brown cord is laid around the stone in two opposing spirals, crossed and pulled into a diamond net. No glue, no metal setting." },
  { title: "Thread", text: "The cord rises from the crown of the net, and beads are strung one at a time, mirrored on both sides." },
  { title: "Knot", text: "A knot on each side fixes every bead in place. The last tie closes the loop, and the piece is finished. One is made — or tied again on request." },
];

const KNOTS = [
  { label: "The stone", d: "M6 66 C 34 66, 66 62, 66 38 C 66 10, 26 10, 26 36 C 26 56, 44 62, 58 62" },
  { label: "The cord", d: "M6 66 C 34 66, 66 62, 66 38 C 66 10, 26 10, 26 36 C 26 60, 50 70, 52 46 C 54 30, 70 24, 94 24" },
  { label: "The knot", d: "M6 46 C 26 46, 40 46, 46 40 C 58 28, 66 46, 52 54 C 40 60, 36 40, 52 40 C 62 40, 74 46, 94 46" },
];

/* Five steps, no photographs: the section is the words and the knot diagrams,
   so no archive image has to be shown a second time. */
export default function Craft() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="craft" className="relative overflow-hidden bg-coal pb-12 pt-24 md:py-36">
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 55% 65% at 68% 40%, rgba(122,66,26,.42), transparent 70%)" }} />
      <div className="relative mx-auto max-w-6xl px-5 md:px-12">
        <div className="md:grid md:grid-cols-[0.95fr_1.05fr] md:gap-20">
          <div className="md:sticky md:top-28 md:self-start">
            <p className="eyebrow mb-4 text-amber">How each piece is made</p>
            <h2 className="display fs-h2">
              Five steps,
              <br />
              <span className="text-burnt italic">one pair of hands.</span>
            </h2>
            <p className="mt-6 max-w-sm fs-body leading-relaxed text-ivory/65">
              No mould and no machine. A stone is chosen, wrapped, threaded and knotted by hand, and then it is finished.
            </p>
            <div className="mt-10 flex gap-4">
              {KNOTS.map((k) => (
                <figure key={k.label} className="w-20 md:w-24">
                  <svg viewBox="0 0 100 80" className="w-full rounded-full border border-ivory/15 bg-coal/60" aria-hidden>
                    <path d={k.d} fill="none" stroke="#b9774a" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                  <figcaption className="eyebrow mt-2 text-center !tracking-[.14em] text-ivory/55">{k.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>

          <ol className="mt-12 md:mt-0">
            {STAGES.map((s, i) => {
              const isOpen = open === i;
              return (
                <li key={s.title} className="border-t border-ivory/15 first:border-t-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center gap-5 py-5 text-left md:gap-8 md:py-6"
                  >
                    <span className="eyebrow text-copper">0{i + 1}</span>
                    <span className={`display flex-1 fs-h3 transition-colors ${isOpen ? "text-burnt italic" : "group-hover:text-ivory/80"}`}>{s.title}</span>
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden>
                      <path d="M4 12h16" stroke="currentColor" strokeWidth="1.4" className={isOpen ? "text-copper" : "text-ivory/45"} />
                      <path d="M12 4v16" stroke="currentColor" strokeWidth="1.4" className={`origin-center transition-transform duration-500 ${isOpen ? "rotate-90 text-copper" : "text-ivory/45"}`} />
                    </svg>
                  </button>
                  <div className={`grid transition-all duration-500 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-md pb-6 pl-[calc(1.25rem+1.75rem)] fs-body leading-relaxed text-ivory/70 md:pb-8 md:pl-[calc(2rem+2.6rem)]">{s.text}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
