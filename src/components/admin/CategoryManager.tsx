"use client";

import { useState } from "react";
import type { CategoryItem } from "@/lib/types";

const EMOJIS = ["📱", "📟", "💻", "🎧", "⌚", "🔌", "🎮", "📷", "🖥️", "⌨️", "🔋", "📦", "🏷️", "⭐", "💎", "🔥"];

export default function CategoryManager({
  categories,
  onRefresh,
}: {
  categories: CategoryItem[];
  onRefresh: () => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("📦");
  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() && !editing) return;
    setBusy(true);
    try {
      if (editing) {
        await fetch(`/api/categories/${editing.slug}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name || editing.name, icon }),
        });
      } else {
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, icon, sortOrder: categories.length }),
        });
        if (!res.ok) {
          const j = await res.json();
          throw new Error(j.error || "Error");
        }
      }
      setName("");
      setIcon("📦");
      setEditing(null);
      await onRefresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  const del = async (slug: string) => {
    if (!confirm(`¿Eliminar la categoría "${slug}"? Los productos quedarán sin categoría visible.`)) return;
    await fetch(`/api/categories/${slug}`, { method: "DELETE" });
    await onRefresh();
  };

  const startEdit = (c: CategoryItem) => {
    setEditing(c);
    setName(c.name);
    setIcon(c.icon);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 h-fit">
        <h3 className="font-bold text-gray-900 mb-4">{editing ? "✏️ Editar categoría" : "+ Nueva categoría"}</h3>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-600 uppercase">Nombre</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Smartphones" className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 uppercase">Icono</label>
            <div className="flex items-center gap-2 mt-2">
              <span className="w-12 h-12 text-3xl bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center">{icon}</span>
              <div className="grid grid-cols-8 gap-1.5 flex-1">
                {EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setIcon(em)}
                    className={`w-9 h-9 rounded-lg border text-lg ${icon === em ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {editing && (
              <button type="button" onClick={() => { setEditing(null); setName(""); setIcon("📦"); }} className="flex-1 border border-gray-300 rounded-xl py-2.5 text-sm font-semibold">
                Cancelar
              </button>
            )}
            <button type="submit" disabled={busy} className="flex-1 bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50">
              {busy ? "Guardando..." : editing ? "💾 Guardar" : "+ Crear"}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-3">
        {categories.map((c) => (
          <div key={c.slug} className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-4">
            <span className="w-12 h-12 text-2xl bg-gray-50 rounded-xl flex items-center justify-center">{c.icon}</span>
            <div className="flex-1">
              <div className="font-bold text-gray-900">{c.name}</div>
              <div className="text-xs text-gray-500">/{c.slug} · {c.count ?? 0} productos</div>
            </div>
            <button onClick={() => startEdit(c)} className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-bold">Editar</button>
            <button onClick={() => del(c.slug)} className="w-9 h-9 rounded-lg border border-red-200 text-red-500 hover:bg-red-50">🗑️</button>
          </div>
        ))}
        {categories.length === 0 && <p className="text-sm text-gray-500">Sin categorías</p>}
      </div>
    </div>
  );
}
