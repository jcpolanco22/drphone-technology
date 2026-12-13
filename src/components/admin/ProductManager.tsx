"use client";

import { useMemo, useState } from "react";
import type { CategoryItem, ProductWithColors } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import ProductModal from "./ProductModal";

export default function ProductManager({
  products,
  categories,
  currency,
  onRefresh,
}: {
  products: ProductWithColors[];
  categories: CategoryItem[];
  currency: string;
  onRefresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductWithColors | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  const filtered = useMemo(() => {
    let list = [...products];
    if (catFilter !== "all") list = list.filter((p) => p.categorySlug === catFilter);
    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(s) || p.brand.toLowerCase().includes(s));
    }
    return list;
  }, [products, catFilter, search]);

  const catName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug;

  const del = async (id: number) => {
    if (!confirm("¿Eliminar este producto y sus colores?")) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      await onRefresh();
    } catch {
      alert("No se pudo eliminar");
    } finally {
      setBusy(null);
    }
  };

  const toggleFeatured = async (p: ProductWithColors) => {
    try {
      await fetch(`/api/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !p.featured }),
      });
      await onRefresh();
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o marca..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm bg-white"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.icon} {c.name}</option>
          ))}
        </select>
        <button
          onClick={() => { setEditing(null); setModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm"
        >
          + Nuevo producto
        </button>
      </div>

      <div className="text-sm text-gray-500">{filtered.length} de {products.length} productos</div>

      <div className="grid gap-3">
        {filtered.map((p) => {
          const main = p.colors[0]?.images[0] ?? p.images[0] ?? "";
          return (
            <div key={p.id} className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-wrap items-center gap-4 hover:shadow-md transition-shadow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={main} alt="" className="w-16 h-16 rounded-xl object-cover bg-gray-100 flex-shrink-0" />
              <div className="flex-1 min-w-[200px]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-gray-900">{p.name}</span>
                  {p.featured && <span className="text-[11px] bg-yellow-100 text-yellow-700 font-bold px-2 py-0.5 rounded-full">⭐ Destacado</span>}
                  {p.badge && <span className="text-[11px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full">{p.badge}</span>}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {p.brand} · {catName(p.categorySlug)} · ⭐ {p.rating} ({p.reviews}) · Stock: {p.stock}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  {p.colors.map((c) => (
                    <span key={c.id} title={`${c.name} · ${c.images.length} fotos`} className="flex items-center gap-1 text-[11px] bg-gray-50 border border-gray-200 rounded-full pl-1 pr-2 py-0.5">
                      <span className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: c.hex }} />
                      {c.name}
                      <span className={`font-bold ${c.images.length >= 2 ? "text-green-600" : "text-red-500"}`}>·{c.images.length}📷</span>
                    </span>
                  ))}
                  {p.colors.length === 0 && <span className="text-[11px] text-gray-400">Sin colores · {p.images.length} fotos generales</span>}
                </div>
              </div>
              <div className="text-right">
                <div className="font-extrabold text-blue-600">{formatPrice(p.price, currency)}</div>
                {p.originalPrice && <div className="text-xs text-gray-400 line-through">{formatPrice(p.originalPrice, currency)}</div>}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggleFeatured(p)} title="Destacar" className="w-9 h-9 rounded-xl border border-gray-200 hover:bg-yellow-50 text-lg">
                  {p.featured ? "⭐" : "☆"}
                </button>
                <button
                  onClick={() => { setEditing(p); setModalOpen(true); }}
                  className="px-4 py-2 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-700"
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => del(p.id)}
                  disabled={busy === p.id}
                  className="w-9 h-9 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-50"
                  title="Eliminar"
                >
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-10 text-center text-gray-500">
            No hay productos con ese filtro
          </div>
        )}
      </div>

      {modalOpen && (
        <ProductModal
          editing={editing}
          categories={categories}
          onClose={() => { setModalOpen(false); setEditing(null); }}
          onSaved={async () => { setModalOpen(false); setEditing(null); await onRefresh(); }}
        />
      )}
    </div>
  );
}
