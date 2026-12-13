"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store-context";
import ProductCard from "./ProductCard";

export default function ProductGrid() {
  const { products, search, activeCategory, setActiveCategory, settings } = useStore();
  const [sort, setSort] = useState("featured");
  const [visible, setVisible] = useState(12);

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeCategory !== "all") {
      list = list.filter((p) => p.categorySlug === activeCategory);
    }
    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          p.brand.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s)
      );
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return list;
  }, [products, activeCategory, search, sort]);

  const shown = filtered.slice(0, visible);

  return (
    <section id="catalogo" className="relative py-12 bg-gray-50 overflow-hidden">
      {/* Fondo tecnológico sutil en el catálogo */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/hero-tech-bg.jpg"
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover opacity-[0.06] pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50/70 via-transparent to-gray-50/90 pointer-events-none" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {activeCategory === "all" ? "Productos Destacados" : "Catálogo"}
              {search ? <span className="text-blue-600"> · “{search}”</span> : null}
            </h2>
            <p className="text-sm text-gray-500 mt-1">{filtered.length} productos disponibles</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="text-sm border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="featured">Destacados</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
              <option value="rating">Mejor valorados</option>
            </select>
            {activeCategory !== "all" && (
              <button
                onClick={() => setActiveCategory("all")}
                className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
              >
                Ver todos
              </button>
            )}
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <div className="text-5xl mb-4">🔍</div>
            <p className="font-semibold text-gray-900">No encontramos productos</p>
            <p className="text-sm text-gray-500 mt-1">Prueba con otra búsqueda o categoría</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {shown.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            {visible < filtered.length && (
              <div className="text-center mt-8">
                <button
                  onClick={() => setVisible((v) => v + 8)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-semibold transition-colors shadow-lg shadow-blue-500/30"
                >
                  Ver más productos ({filtered.length - visible} restantes)
                </button>
              </div>
            )}
          </>
        )}

        <p className="text-xs text-gray-400 text-center mt-8">
          Precios en {settings.currency} · Impuestos incluidos · {settings.storeName}
        </p>
      </div>
    </section>
  );
}
