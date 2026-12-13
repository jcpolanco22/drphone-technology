"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, CategoryItem, ProductWithColors, StoreSettings } from "./types";

interface StoreState {
  products: ProductWithColors[];
  categories: CategoryItem[];
  totalCount: number;
  settings: StoreSettings;
  cart: CartItem[];
  cartOpen: boolean;
  checkoutOpen: boolean;
  selectedProduct: ProductWithColors | null;
  detailsOpen: boolean;
  toast: string;
  search: string;
  activeCategory: string;
  wishlist: number[];
  addToCart: (item: Omit<CartItem, "key" | "qty">, qty?: number) => void;
  updateQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  setCartOpen: (v: boolean) => void;
  setCheckoutOpen: (v: boolean) => void;
  openDetails: (p: ProductWithColors) => void;
  closeDetails: () => void;
  showToast: (msg: string) => void;
  setSearch: (v: string) => void;
  setActiveCategory: (v: string) => void;
  toggleWishlist: (id: number) => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<StoreState | null>(null);

function cartKey(p: Omit<CartItem, "key" | "qty">): string {
  return `${p.productId}|${p.color ?? ""}|${p.storage ?? ""}`;
}

export function StoreProvider({
  children,
  initialProducts,
  initialCategories,
  initialTotal,
  initialSettings,
}: {
  children: React.ReactNode;
  initialProducts: ProductWithColors[];
  initialCategories: CategoryItem[];
  initialTotal: number;
  initialSettings: StoreSettings;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [totalCount, setTotalCount] = useState(initialTotal);
  const [settings, setSettings] = useState(initialSettings);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductWithColors | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [wishlist, setWishlist] = useState<number[]>([]);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem("drphone_cart");
        if (raw) setCart(JSON.parse(raw));
        const w = localStorage.getItem("drphone_wishlist");
        if (w) setWishlist(JSON.parse(w));
      } catch {}
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("drphone_cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("drphone_wishlist", JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2600);
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, "key" | "qty">, qty = 1) => {
      const key = cartKey(item);
      setCart((prev) => {
        const found = prev.find((i) => i.key === key);
        if (found) {
          return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
        }
        return [...prev, { ...item, key, qty }];
      });
      showToast(`✅ ${item.name} añadido al carrito`);
    },
    [showToast]
  );

  const updateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const openDetails = useCallback((p: ProductWithColors) => {
    setSelectedProduct(p);
    setDetailsOpen(true);
  }, []);

  const closeDetails = useCallback(() => {
    setDetailsOpen(false);
    window.setTimeout(() => setSelectedProduct(null), 200);
  }, []);

  const toggleWishlist = useCallback(
    (id: number) => {
      setWishlist((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        showToast("❤️ Añadido a favoritos");
        return [...prev, id];
      });
    },
    [showToast]
  );

  const refresh = useCallback(async () => {
    try {
      const [pRes, cRes, sRes] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);
      if (pRes.ok) {
        const j = await pRes.json();
        setProducts(j.products ?? []);
      }
      if (cRes.ok) {
        const j = await cRes.json();
        setCategories(j.categories ?? []);
        setTotalCount(j.total ?? 0);
      }
      if (sRes.ok) {
        const j = await sRes.json();
        if (j.settings) setSettings(j.settings);
      }
    } catch {}
  }, []);

  const value = useMemo<StoreState>(
    () => ({
      products, categories, totalCount, settings, cart, cartOpen, checkoutOpen,
      selectedProduct, detailsOpen, toast, search, activeCategory, wishlist,
      addToCart, updateQty, removeFromCart, clearCart,
      setCartOpen, setCheckoutOpen, openDetails, closeDetails,
      showToast, setSearch, setActiveCategory, toggleWishlist, refresh,
    }),
    [products, categories, totalCount, settings, cart, cartOpen, checkoutOpen, selectedProduct, detailsOpen, toast, search, activeCategory, wishlist, addToCart, updateQty, removeFromCart, clearCart, openDetails, closeDetails, showToast, toggleWishlist, refresh]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore fuera de StoreProvider");
  return v;
}
