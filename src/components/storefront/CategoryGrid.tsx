"use client";

import { useStore } from "@/lib/store-context";
import { cx } from "@/lib/format";

export default function CategoryGrid() {
  const { categories, totalCount, activeCategory, setActiveCategory, settings } = useStore();

  if (!settings.showSections.categories) return null;

  const go = (slug: string) => {
    setActiveCategory(slug);
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="categorias" className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Categorías</h2>
          <button onClick={() => go("all")} className="text-blue-600 hover:text-blue-800 transition-colors text-sm font-semibold">
            Ver todas →
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <button
            onClick={() => go("all")}
            className={cx(
              "p-6 rounded-xl border-2 transition-all hover:shadow-lg text-center",
              activeCategory === "all"
                ? "border-blue-600 bg-blue-50"
                : "border-gray-200 bg-white hover:border-blue-400"
            )}
          >
            <div className="text-3xl mb-2">🛒</div>
            <div className="font-semibold text-gray-900 text-sm">Todos</div>
            <div className="text-xs text-gray-500">{totalCount} productos</div>
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => go(c.slug)}
              className={cx(
                "p-6 rounded-xl border-2 transition-all hover:shadow-lg text-center",
                activeCategory === c.slug
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 bg-white hover:border-blue-400"
              )}
            >
              <div className="text-3xl mb-2">{c.icon}</div>
              <div className="font-semibold text-gray-900 text-sm">{c.name}</div>
              <div className="text-xs text-gray-500">{c.count ?? 0} productos</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
