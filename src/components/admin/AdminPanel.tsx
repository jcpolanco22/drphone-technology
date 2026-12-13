"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { CategoryItem, ProductWithColors, StoreSettings } from "@/lib/types";
import Dashboard from "./Dashboard";
import ProductManager from "./ProductManager";
import CategoryManager from "./CategoryManager";
import OrdersManager from "./OrdersManager";
import SettingsForm from "./SettingsForm";
import TemplateEditor from "./TemplateEditor";

interface OrderRow {
  id: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  items: { name: string; color?: string; storage?: string; qty: number; price: number; image?: string }[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  status: string;
  notes: string;
  receiptUrl: string;
  createdAt: string;
}

const TABS = [
  { id: "dashboard", label: "Panel", icon: "📊" },
  { id: "products", label: "Productos", icon: "📦" },
  { id: "categories", label: "Categorías", icon: "🗂️" },
  { id: "orders", label: "Pedidos", icon: "🧾" },
  { id: "settings", label: "Ajustes", icon: "⚙️" },
  { id: "template", label: "Plantilla", icon: "🎨" },
];

export default function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState("dashboard");
  const [products, setProducts] = useState<ProductWithColors[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const [p, c, o, s] = await Promise.all([
        fetch("/api/products", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/categories", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/orders", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { orders: [] })),
        fetch("/api/settings", { cache: "no-store" }).then((r) => r.json()),
      ]);
      setProducts(p.products ?? []);
      setCategories(c.categories ?? []);
      setOrders(o.orders ?? []);
      if (s.settings) setSettings(s.settings);
    } catch {}
    finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [p, c, o, s] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }).then((r) => r.json()),
          fetch("/api/categories", { cache: "no-store" }).then((r) => r.json()),
          fetch("/api/orders", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { orders: [] })),
          fetch("/api/settings", { cache: "no-store" }).then((r) => r.json()),
        ]);
        if (!active) return;
        setProducts(p.products ?? []);
        setCategories(c.categories ?? []);
        setOrders(o.orders ?? []);
        if (s.settings) setSettings(s.settings);
      } catch {}
      finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    onLogout();
  };

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-2 animate-pulse">⚙️</div>
          <p className="text-gray-500 font-semibold">Cargando panel...</p>
        </div>
      </div>
    );
  }

  const pending = orders.filter((o) => o.status === "pendiente").length;

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex w-64 bg-gray-900 text-white flex-col flex-shrink-0">
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center text-xl">📱</span>
            <div>
              <div className="font-bold text-sm">{settings.storeName}</div>
              <div className="text-xs text-gray-400">Panel Admin</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                tab === t.id ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <span className="text-lg">{t.icon}</span> {t.label}
              {t.id === "orders" && pending > 0 && (
                <span className="ml-auto bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{pending}</span>
              )}
              {t.id === "products" && (
                <span className="ml-auto text-[11px] bg-gray-800 px-2 py-0.5 rounded-full">{products.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800 space-y-2">
          <Link href="/" className="block text-center text-sm font-semibold bg-gray-800 hover:bg-gray-700 rounded-xl py-2.5">🏪 Ver tienda</Link>
          <button onClick={logout} className="w-full text-sm font-semibold bg-red-600/20 text-red-300 hover:bg-red-600 hover:text-white rounded-xl py-2.5">🚪 Cerrar sesión</button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center gap-3 sticky top-0 z-30">
          <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center text-xl">☰</button>
          <h1 className="font-bold text-gray-900 text-lg">
            {TABS.find((t) => t.id === tab)?.icon} {TABS.find((t) => t.id === tab)?.label}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={load} className="text-xs font-bold border border-gray-200 rounded-xl px-3 py-2 hover:bg-gray-50">🔄 Actualizar</button>
            <button onClick={logout} className="lg:hidden text-xs font-bold bg-red-50 text-red-600 border border-red-200 rounded-xl px-3 py-2">Salir</button>
          </div>
        </header>

        {menuOpen && (
          <div className="lg:hidden bg-gray-900 text-white p-4 grid grid-cols-3 gap-2 animate-fade-in">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setMenuOpen(false); }}
                className={`rounded-xl py-3 text-xs font-bold ${tab === t.id ? "bg-blue-600" : "bg-gray-800"}`}
              >
                {t.icon}<br />{t.label}
              </button>
            ))}
            <Link href="/" className="rounded-xl py-3 text-xs font-bold bg-gray-800 text-center">🏪<br />Tienda</Link>
          </div>
        )}

        <main className="p-4 sm:p-6 max-w-6xl mx-auto">
          {tab === "dashboard" && (
            <Dashboard products={products} categories={categories} orders={orders} currency={settings.currency} onGo={setTab} />
          )}
          {tab === "products" && (
            <ProductManager products={products} categories={categories} currency={settings.currency} onRefresh={load} />
          )}
          {tab === "categories" && <CategoryManager categories={categories} onRefresh={load} />}
          {tab === "orders" && (
            <OrdersManager orders={orders} currency={settings.currency} whatsapp={settings.whatsapp} onRefresh={load} />
          )}
          {tab === "settings" && <SettingsForm key={`s-${settings.storeName}-${settings.phone}`} settings={settings} onRefresh={load} />}
          {tab === "template" && <TemplateEditor key={`t-${settings.heroTitle}`} settings={settings} onRefresh={load} />}
        </main>
      </div>
    </div>
  );
}
