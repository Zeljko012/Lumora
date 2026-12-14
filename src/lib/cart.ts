/**
 * Korpa — čuva se u localStorage, radi potpuno na klijentu.
 * Emituje `window` event "lumora:cart" pri svakoj promeni.
 */
export interface CartItem {
  key: string;
  slug: string;
  name: string;
  color: string;
  colorLabel: string;
  /** cena koju kupac plaća sada (u akciji već umanjena) */
  price: number;
  /** obična cena, samo kad je akcija u toku (za precrtan prikaz) */
  was?: number;
  image: string;
  /** izabrani svetac / prezime na pečatu (već upisani i u naziv) */
  choice?: string;
  surname?: string;
  qty: number;
}

import { px } from "./pixel";
import { effPrice } from "./sale";
import { promoDiscount } from "./promo";

export type CartInput = Omit<CartItem, "key" | "qty">;

const KEY = "lumora.cart.v1";
const EVENT = "lumora:cart";
const MAX_QTY = 20;

function read(): CartItem[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i) => i && typeof i.slug === "string" && typeof i.price === "number" && i.qty > 0,
    );
  } catch {
    return [];
  }
}

/**
 * U localStorage-u se uvek čuva OBIČNA cena. Cena koju kupac vidi i plaća računa se pri svakom čitanju
 * (akcija se uključuje i isključuje po vremenu), pa stara korpa nikad ne zadrži pogrešnu cenu.
 */
function view(items: CartItem[]): CartItem[] {
  return items.map((i) => {
    const p = effPrice(i.price);
    return p === i.price ? { ...i, was: undefined } : { ...i, price: p, was: i.price };
  });
}

function write(items: CartItem[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* private mode / quota — ignoriši */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: view(items) }));
  }
}

const keyFor = (slug: string, color: string, choice = "", surname = "") =>
  choice || surname ? `${slug}::${color}::${choice}::${surname}` : `${slug}::${color}`;

/** Nasumičan ID ove korpe u pregledaču (za podsetnik o napuštenoj korpi). */
export function getCartId(): string {
  try {
    let id = localStorage.getItem("lumora.cartId") || "";
    if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) {
      id = crypto.randomUUID();
      localStorage.setItem("lumora.cartId", id);
    }
    return id;
  } catch {
    return "";
  }
}

export function getCart(): CartItem[] {
  return view(read());
}

export function cartCount(): number {
  return read().reduce((n, i) => n + i.qty, 0);
}

export function cartSubtotal(): number {
  return view(read()).reduce((s, i) => s + i.price * i.qty, 0);
}

/** Popust 2+1 na modlice (0 kad akcija ne traje ili nema dovoljno modlica). */
export function cartDiscount(): number {
  return promoDiscount(view(read()));
}

/** Iznos koji kupac plaća: međuzbir minus popust. */
export function cartTotal(): number {
  return cartSubtotal() - cartDiscount();
}

export function addItem(input: CartInput, qty = 1): CartItem[] {
  const items = read();
  const key = keyFor(input.slug, input.color, input.choice, input.surname);
  const found = items.find((i) => i.key === key);
  if (found) {
    found.qty = Math.min(MAX_QTY, found.qty + qty);
  } else {
    items.push({ ...input, key, qty: Math.min(MAX_QTY, Math.max(1, qty)) });
  }
  write(items);
  px("AddToCart", {
    content_ids: [input.slug],
    contents: [{ id: input.slug, quantity: qty, item_price: effPrice(input.price) }],
    content_type: "product",
    content_name: input.name,
    value: effPrice(input.price) * qty,
    currency: "RSD",
  });
  return items;
}

export function setQty(key: string, qty: number): CartItem[] {
  let items = read();
  if (qty <= 0) {
    items = items.filter((i) => i.key !== key);
  } else {
    const it = items.find((i) => i.key === key);
    if (it) it.qty = Math.min(MAX_QTY, qty);
  }
  write(items);
  return view(items);
}

export function removeItem(key: string): CartItem[] {
  const items = read().filter((i) => i.key !== key);
  write(items);
  return view(items);
}

export function clearCart(): void {
  write([]);
}

export function onCartChange(cb: (items: CartItem[]) => void): () => void {
  const handler = () => cb(view(read()));
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

export const CART_EVENT = EVENT;
