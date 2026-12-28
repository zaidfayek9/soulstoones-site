/* ------------------------------------------------------------------
   SOULSTOONES content — built from the brand's own account.
   No prices are defined anywhere. Every piece carries its own photograph,
   and no photograph appears twice on the page.
------------------------------------------------------------------- */

import { photoByName, type Photo } from "./photos";

export type StoneId = "turquoise" | "quartz" | "citrine" | "obsidian" | "amethyst" | "jasper" | "amber";

export interface StoneInfo {
  id: StoneId;
  name: string;
  type: number;
  seed: number;
  scale: [number, number, number];
  colors: [string, string, string];
  glow: string;
}

export const STONES: StoneInfo[] = [
  { id: "turquoise", name: "Turquoise", type: 1, seed: 11, scale: [1.05, 0.92, 0.86], colors: ["#0b3a3f", "#2f8f96", "#bdf0ea"], glow: "#1f6f74" },
  { id: "quartz", name: "Clear Quartz", type: 3, seed: 31, scale: [1, 1, 0.9], colors: ["#2a2a30", "#9aa3ad", "#f4f6f8"], glow: "#7f8790" },
  { id: "citrine", name: "Citrine", type: 0, seed: 3, scale: [0.95, 1.12, 0.82], colors: ["#4a2606", "#d08a1c", "#ffe3a0"], glow: "#a4650f" },
  { id: "obsidian", name: "Obsidian", type: 2, seed: 23, scale: [0.82, 1.2, 0.72], colors: ["#050404", "#17110e", "#8a6a52"], glow: "#4a3a34" },
  { id: "amethyst", name: "Amethyst", type: 5, seed: 53, scale: [0.9, 1.08, 0.85], colors: ["#22102f", "#6a3f8f", "#e2c9f2"], glow: "#4a2a68" },
  { id: "jasper", name: "Jasper", type: 6, seed: 67, scale: [1.08, 0.95, 0.78], colors: ["#3a1208", "#9c3a1e", "#f0b48a"], glow: "#7a2a14" },
];

/* The opening animation keeps the template's own stone: amber, exactly as the
   arena build had it. Fixed here so the intro never follows the collection list. */
export const INTRO_STONE: StoneInfo = {
  id: "amber", name: "Amber", type: 0, seed: 3,
  scale: [0.95, 1.12, 0.82], colors: ["#7a2a04", "#e8820c", "#ffd27a"], glow: "#a4500f",
};

export const stoneById = (id: StoneId) => STONES.find((s) => s.id === id) ?? STONES[0];

export type PieceStatus = "available" | "sold-out" | "custom-made";

export const STATUS_LABEL: Record<PieceStatus, string> = {
  available: "Available",
  "sold-out": "Sold out",
  "custom-made": "Custom-made",
};

export interface Piece {
  id: string;
  name: string;
  form: string;
  collectionId: string;
  status: PieceStatus;
  blurb: string;
  photo: Photo;
  /* Optional copy overrides, used by pieces that are not a stone necklace. */
  eyebrowGroup?: string;
  sizing?: string;
  note?: string;
}

export interface Collection {
  id: string;
  name: string;
  line: string;
  stone: StoneId;
  pieces: Piece[];
}

const pic = photoByName;

const piece = (
  id: string,
  name: string,
  form: string,
  collectionId: string,
  status: PieceStatus,
  blurb: string,
  photo: string,
): Piece => ({ id, name, form, collectionId, status, blurb, photo: pic(photo) });

export const COLLECTIONS: Collection[] = [
  {
    id: "turquoise", name: "Turquoise", stone: "turquoise",
    line: "Turquoise, the stone of protection and inner peace.",
    pieces: [
      piece("turquoise-obsidian-glass", "Turquoise & Obsidian Glass Necklace", "Necklace", "turquoise", "sold-out",
        "Turquoise and volcanic glass on one cord: protection and inner peace.", "p-turquoise-obsidian-glass"),
      piece("turquoise-hand-stone", "Turquoise Hand Stone", "Hand stone", "turquoise", "available",
        "A single polished turquoise stone, chosen for its colour and character.", "p-turquoise-hand-stone"),
    ],
  },
  {
    id: "quartz", name: "Clear Quartz", stone: "quartz",
    line: "Clear quartz, the universal stone of energy.",
    pieces: [
      piece("clear-quartz-necklace", "Clear Quartz Necklace", "Necklace", "quartz", "sold-out",
        "Natural clear quartz from Brazil, wrapped in cord: the universal stone of energy.", "p-clear-quartz-necklace"),
    ],
  },
  {
    id: "citrine", name: "Citrine", stone: "citrine",
    line: "Citrine, the sunstone: warmth, creativity and abundance.",
    pieces: [
      piece("citrine-necklace", "Citrine Necklace", "Necklace", "citrine", "sold-out",
        "Natural citrine on a leather cord: the stone of abundance.", "p-citrine-necklace"),
    ],
  },
  {
    id: "obsidian", name: "Obsidian", stone: "obsidian",
    line: "Volcanic glass: black, honey and snowflake, born deep in the earth.",
    pieces: [
      piece("snowflake-obsidian-necklace", "Snowflake Obsidian Necklace", "Necklace", "obsidian", "available",
        "Black volcanic glass with white snowflake patterns, in cream macramé.", "p-snowflake-obsidian-necklace"),
      piece("honey-obsidian-necklace", "Honey Obsidian Necklace", "Necklace", "obsidian", "sold-out",
        "Honey obsidian: protection, balance and a warm honey glow.", "p-honey-obsidian-necklace"),
    ],
  },
  {
    id: "amethyst", name: "Amethyst", stone: "amethyst",
    line: "Amethyst: a calm mind, clear thoughts, quiet protection.",
    pieces: [
      piece("amethyst-necklace", "Amethyst Necklace", "Necklace", "amethyst", "sold-out",
        "Amethyst in a black net on a braided cord: calm and clear thoughts.", "p-amethyst-necklace"),
      piece("amethyst-custom-made", "Amethyst Custom-Made", "Necklace", "amethyst", "custom-made",
        "Made to order in amethyst, the stone of clarity and meditation.", "p-amethyst-custom-made"),
    ],
  },
  {
    id: "jasper", name: "Jasper", stone: "jasper",
    line: "Jasper, the stone of balance and healing.",
    pieces: [
      piece("gothic-jasper-necklace", "Gothic Jasper Necklace", "Necklace", "jasper", "available",
        "Jasper and volcanic glass on red and black cord, with silver charms.", "p-gothic-jasper-necklace"),
    ],
  },
];

/* The gift box is not a collection: it gets its own place on the page. */
export const GIFT: Collection = {
  id: "gift", name: "Gift box", stone: "jasper",
  line: "White box with the SOULSTOONES logo, a printed linen pouch, a handwritten card and dried flowers.",
  pieces: [
    {
      ...piece("gift-box", "Gift Box", "Gift box", "gift", "custom-made",
        "White box with the SOULSTOONES logo, a printed linen pouch, a handwritten card and dried flowers.", "p-gift-box"),
      eyebrowGroup: "Packaging",
      sizing: "Wrapped and sent in Instagram messages.",
      note: "Assembled by hand in Egypt: the box, the linen pouch, the card and the dried flowers.",
    },
  ],
};

export const ALL_COLLECTIONS = [...COLLECTIONS, GIFT];

export const collectionById = (id: string): Collection => ALL_COLLECTIONS.find((c) => c.id === id) ?? ALL_COLLECTIONS[0];

export const allPieces = (): Piece[] => ALL_COLLECTIONS.flatMap((c) => c.pieces);
export const pieceById = (id: string): Piece => allPieces().find((p) => p.id === id) ?? allPieces()[0];
export const nextPiece = (p: Piece): Piece => {
  const all = allPieces();
  return all[(all.indexOf(p) + 1) % all.length];
};

export const collectionPhoto = (collectionId: string): Photo | undefined =>
  collectionById(collectionId).pieces[0]?.photo;

/* Orders go to the brand, not to the site owner. No number is published yet,
   so every contact link points at the brand's Instagram DM. When a number is
   provided, put it in STUDIO_WHATSAPP and every button switches on next build. */
export const STUDIO_WHATSAPP = "";
export const INSTAGRAM_DM = "https://instagram.com/soulstoones";

export const CONTACT_LABEL = STUDIO_WHATSAPP ? "Order on WhatsApp" : "Ask on Instagram";
export const CONTACT_HREF = STUDIO_WHATSAPP ? `https://wa.me/${STUDIO_WHATSAPP}` : INSTAGRAM_DM;
export const orderLink = (pieceName: string) =>
  STUDIO_WHATSAPP
    ? `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(`Hello SOULSTOONES, I would like to order the ${pieceName}.`)}`
    : INSTAGRAM_DM;

export const SOCIALS: { label: string; url: string }[] = [{ label: "Instagram", url: INSTAGRAM_DM }];

export const PIECE_NOTE = "Natural stone, knotted by hand in Egypt. Each design is made once — custom pieces on request.";
export const PIECE_SIZING = "Cord and length agreed in messages.";
