import { CONTACT_HREF, INSTAGRAM_DM } from "../data";
import Split from "./Split";

/* The last block of the page is the conversation: one line, one way to write.
   Centred composition: everything on one axis, closed by two hairlines. */

/* The order button is one slab of stone with the label chiselled into it.
   Carved, not moulded: flat chisel facets, angular chipped corners, a matte
   mineral face (coarse grain, a few flecks), a tight contact shadow so the slab
   sits on the dark ground, and the label sunk into the face - the letter is the
   same stone a shade darker, a hard shadow in the upper part of the groove and
   light only on the lower lip inside it. No outer highlight. */

const STONE = {
  name: "Limestone",
  face: ["#e7dccb", "#ded1bb", "#c8b295"],
  facet: ["#f6efe2", "#5d4728"],
  edge: ["#fdf7ec", "#3a2913"],
  ink: "#8f7146",
  lip: "rgba(255,252,244,.62)",
  cut: "rgba(34,22,9,.92)",
};

/* chiselled block: straight runs, flat chamfers on the corners, no spikes */
const SLAB_PATH =
  "M13.2 3.4 L52 2.7 L90 3.3 L148.2 2.9 L149 9.6 L148.9 37.6 L140.4 45.1 L96 44.6 L50 45.2 L12.6 44.9 L3.4 41.2 L3.1 12.4 Z";
  "M17 3.3 L53 2.6 L89 3.4 L123 2.7 L139.5 3.2 L148.2 10.4 L148.9 24.5 L148.6 33.4 L145.4 44.3 L127 45.4 L97 44.6 L67 45.5 L35 44.8 L12.5 45.3 L4.3 39.4 L3.1 15.2 L7.9 7.5 Z";

function StoneButton() {
  const s = STONE;
  const id = "slab";
  return (
    <a
      href={CONTACT_HREF}
      target="_blank"
      rel="noreferrer"
      className="group relative mt-9 inline-flex h-14 items-center justify-center overflow-visible px-8 transition-transform duration-500 hover:-translate-y-0.5"
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 152 48" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.face[0]} />
            <stop offset=".42" stopColor={s.face[1]} />
            <stop offset="1" stopColor={s.face[2]} />
          </linearGradient>
          <linearGradient id={`${id}-topfacet`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.facet[0]} stopOpacity=".17" />
            <stop offset="1" stopColor={s.facet[0]} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-lowfacet`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.facet[1]} stopOpacity="0" />
            <stop offset="1" stopColor={s.facet[1]} stopOpacity=".3" />
          </linearGradient>
          <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.edge[0]} stopOpacity=".7" />
            <stop offset=".3" stopColor={s.edge[0]} stopOpacity="0" />
            <stop offset=".75" stopColor={s.edge[1]} stopOpacity="0" />
            <stop offset="1" stopColor={s.edge[1]} stopOpacity="1" />
          </linearGradient>
          <filter id={`${id}-soft`} x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
          <filter id={`${id}-grain`} x="-6%" y="-12%" width="112%" height="124%">
            <feTurbulence type="fractalNoise" baseFrequency=".46" numOctaves="4" seed="7" result="coarse" />
            <feColorMatrix in="coarse" type="saturate" values="0" result="grey" />
            <feComponentTransfer in="grey" result="soft">
              <feFuncA type="linear" slope="1.15" intercept="0" />
            </feComponentTransfer>
            <feComposite in="soft" in2="SourceGraphic" operator="in" />
          </filter>
          <filter id={`${id}-fleck`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="23" result="fine" />
            <feColorMatrix in="fine" type="saturate" values="0" result="g" />
            <feComponentTransfer in="g" result="sparse">
              <feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 .5 1" />
            </feComponentTransfer>
            <feComposite in="sparse" in2="SourceGraphic" operator="in" />
          </filter>
          {/* tight contact shadow: the slab rests on the ground */}
          <filter id={`${id}-drop`} x="-12%" y="-30%" width="124%" height="170%">
            <feDropShadow dx="0" dy="1.1" stdDeviation=".7" floodColor="#000" floodOpacity=".85" />
          </filter>
        </defs>
        <path d={SLAB_PATH} fill="#000" filter={`url(#${id}-drop)`} />
        <path d={SLAB_PATH} fill={`url(#${id}-body)`} />
        <g filter={`url(#${id}-soft)`}>
          <path d="M2 4 L150 1.5 L150 12 L2 17 Z" fill={`url(#${id}-topfacet)`} />
          <path d="M2 31 L150 28.5 L150 34 L147 45.5 L18 46.5 Z" fill={`url(#${id}-lowfacet)`} />
        </g>
        <path d={SLAB_PATH} fill={s.facet[0]} filter={`url(#${id}-grain)`} opacity=".3" />
        <path d={SLAB_PATH} fill={s.facet[0]} filter={`url(#${id}-fleck)`} opacity=".45" />
        <path d={SLAB_PATH} fill="none" stroke={`url(#${id}-edge)`} strokeWidth="1.4" strokeLinejoin="miter" />
      </svg>
      <span
        className="relative uppercase"
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 500,
          fontSize: ".75rem",
          letterSpacing: ".26em",
          color: s.ink,
          textShadow: `0 -1px 0 ${s.cut}, 0 1px 0 ${s.lip}`,
        }}
      >
        Order now
      </span>
    </a>
  );
}

/* Small carved stone piece for a social link: same limestone face, grain and
   chisel rule as the ORDER NOW slab, with the glyph cut into the stone (hard
   shadow in the upper groove, light on the lower lip) instead of drawn on top. */
function StoneIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 34 34" className="h-[30px] w-[30px]" aria-hidden>
      <defs>
        <linearGradient id="ico-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e7dccb" />
          <stop offset=".45" stopColor="#ded1bb" />
          <stop offset="1" stopColor="#c8b295" />
        </linearGradient>
        <linearGradient id="ico-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf7ec" stopOpacity=".75" />
          <stop offset=".35" stopColor="#fdf7ec" stopOpacity="0" />
          <stop offset=".72" stopColor="#3a2913" stopOpacity="0" />
          <stop offset="1" stopColor="#3a2913" stopOpacity=".95" />
        </linearGradient>
        <filter id="ico-grain" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="4" seed="7" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" result="g" />
          <feComponentTransfer in="g" result="s">
            <feFuncA type="linear" slope="1.1" intercept="0" />
          </feComponentTransfer>
          <feComposite in="s" in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="ico-drop" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="1" stdDeviation=".7" floodColor="#000" floodOpacity=".8" />
        </filter>
      </defs>
      <path d="M6.2 2.6 L27.8 2.6 L31.4 6.2 L31.4 27.8 L27.8 31.4 L6.2 31.4 L2.6 27.8 L2.6 6.2 Z" fill="#000" filter="url(#ico-drop)" />
      <path d="M6.2 2.6 L27.8 2.6 L31.4 6.2 L31.4 27.8 L27.8 31.4 L6.2 31.4 L2.6 27.8 L2.6 6.2 Z" fill="url(#ico-body)" />
      <path d="M6.2 2.6 L27.8 2.6 L31.4 6.2 L31.4 27.8 L27.8 31.4 L6.2 31.4 L2.6 27.8 L2.6 6.2 Z" fill="#f6efe2" filter="url(#ico-grain)" opacity=".3" />
      <path d="M6.2 2.6 L27.8 2.6 L31.4 6.2 L31.4 27.8 L27.8 31.4 L6.2 31.4 L2.6 27.8 L2.6 6.2 Z" fill="none" stroke="url(#ico-edge)" strokeWidth="1.1" strokeLinejoin="miter" />
      <g fill="none" strokeLinecap="round">
        <g transform="translate(0 .8)" stroke="rgba(255,252,244,.72)" strokeWidth="1.55">{children}</g>
        <g transform="translate(0 -.8)" stroke="rgba(34,22,9,.82)" strokeWidth="1.55">{children}</g>
        <g stroke="#8f7146" strokeWidth="1.55">{children}</g>
      </g>
    </svg>
  );
}

export default function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-coal pt-10 md:pt-20">
      <div className="breathe absolute -bottom-1/3 left-1/2 h-[80vmin] w-[140vw] -translate-x-1/2 rounded-[50%]" style={{ background: "radial-gradient(ellipse, rgba(196,88,26,.35), transparent 65%)" }} />
      <div className="relative px-5 md:px-12">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <p className="eyebrow mb-5 text-amber">Contact</p>
          <Split as="h2" text="Tell us which stone calls you." className="display block fs-h2" />
          <p className="mt-6 max-w-md fs-body leading-relaxed text-ivory/60">
            Every conversation happens in Instagram messages: that is where a piece is chosen and sent.
          </p>
          <StoneButton />
        </div>

        <div className="mt-12 border-t border-ivory/15 pt-7 md:mt-14">
          <div className="flex items-center justify-center gap-6">
            {/* No page for the brand yet, so this chip is a shape, not a link. */}
            <span role="img" aria-label="Facebook — icon only, not a link">
              <StoneIcon>
                <path d="M20.7 10.1 h-1.9 c-1.5 0-2.4 1-2.4 2.6 v11.8" />
                <path d="M13.3 17.2 h7.2" />
              </StoneIcon>
            </span>
            <a
              href={INSTAGRAM_DM}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="inline-flex transition-transform duration-500 hover:-translate-y-0.5"
            >
              <StoneIcon>
                <rect x="8.5" y="8.5" width="17" height="17" rx="4.92" />
                <circle cx="17" cy="17" r="4.2" />
                <circle cx="21.9" cy="12.1" r="1.16" />
              </StoneIcon>
            </a>
            {/* No published number, so this chip is a shape, not a link. */}
            <span role="img" aria-label="WhatsApp — icon only, not a link">
              <StoneIcon>
                <circle cx="17.2" cy="15.9" r="7" />
                <path d="M12.3 20.9 L11.1 24.5 L14.5 23.3" />
                <path d="M15.9 13.5 a4.4 4.4 0 0 0 4.3 4.3" />
                <path d="M15.9 13.5 l-1.1-1.1" />
                <path d="M20.2 17.8 l1.1 1.1" />
              </StoneIcon>
            </span>
          </div>
        </div>
      </div>

      <div className="relative mt-10 border-t border-ivory/15 px-5 py-5 fs-small text-ivory/45 md:mt-12 md:px-12">
        <div className="flex flex-col items-center gap-1.5 text-center md:flex-row md:justify-between md:gap-6 md:text-left">
          <span>© {new Date().getFullYear()} SOULSTOONES</span>
          <span>Handmade natural stone jewelry</span>
        </div>
      </div>
    </footer>
  );
}
