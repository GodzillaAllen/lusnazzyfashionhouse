"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";

export type CartItem = {
  id: string; // unique line id: productId + variant (+ custom measurements)
  productId: string;
  slug: string;
  name: string;
  price: number; // unit price incl. any custom tailoring surcharge
  image: string;
  variantLabel?: string;
  isCustom?: boolean;
  measurements?: Record<string, string>;
  quantity: number;
  maxStock: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  ready: boolean;
  open: () => void;
  close: () => void;
  add: (item: Omit<CartItem, "id">, openDrawer?: boolean) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "kh_cart_v1";

function lineId(productId: string, variantLabel?: string, measurements?: Record<string, string>) {
  const m = measurements ? JSON.stringify(measurements) : "";
  return `${productId}::${variantLabel ?? "default"}::${m}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // Load once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  // Persist
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, ready]);

  const add = useCallback<CartContextValue["add"]>((item, openDrawer = true) => {
    setItems((prev) => {
      const id = lineId(item.productId, item.variantLabel, item.measurements);
      const existing = prev.find((p) => p.id === id);
      if (existing) {
        const quantity = Math.min(existing.quantity + item.quantity, item.maxStock || 99);
        return prev.map((p) => (p.id === id ? { ...p, quantity } : p));
      }
      return [...prev, { ...item, id, quantity: Math.min(item.quantity, item.maxStock || 99) }];
    });
    if (openDrawer) setIsOpen(true);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, quantity: Math.max(0, Math.min(quantity, p.maxStock || 99)) } : p))
        .filter((p) => p.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((n, i) => n + i.quantity, 0);
    const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
    return {
      items,
      count,
      subtotal,
      isOpen,
      ready,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add,
      remove,
      setQuantity,
      clear,
    };
  }, [items, isOpen, ready, add, remove, setQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
