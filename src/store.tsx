import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface CartItem {
  key: string;
  pieceId: string;
  name: string;
  detail: string;
  image: string;
  qty: number;
}

export type Panel =
  | { type: "menu" }
  | { type: "bag" }
  | { type: "collection"; id: string; pieceId?: string }
  | null;

interface Store {
  cart: CartItem[];
  count: number;
  add: (i: Omit<CartItem, "qty">) => void;
  setQty: (key: string, qty: number) => void;
  panel: Panel;
  open: (p: Panel) => void;
}

const Ctx = createContext<Store>(null!);
export const useStore = () => useContext(Ctx);

const load = (): CartItem[] => {
  try {
    const v = JSON.parse(localStorage.getItem("ss-bag") || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(load);
  const [panel, open] = useState<Panel>(null);

  useEffect(() => {
    try {
      // study renders are regenerated on demand, so they are not persisted
      localStorage.setItem("ss-bag", JSON.stringify(cart.map((c) => ({ ...c, image: c.image.startsWith("data:") ? "" : c.image }))));
    } catch {
      /* storage unavailable */
    }
  }, [cart]);

  const value = useMemo<Store>(
    () => ({
      cart,
      count: cart.reduce((a, c) => a + c.qty, 0),
      add: (item) =>
        setCart((c) =>
          c.some((x) => x.key === item.key)
            ? c.map((x) => (x.key === item.key ? { ...x, qty: x.qty + 1 } : x))
            : [...c, { ...item, qty: 1 }],
        ),
      setQty: (key, qty) => setCart((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty } : x)))),
      panel,
      open,
    }),
    [cart, panel],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
