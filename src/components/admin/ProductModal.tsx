"use client";

import { useMemo, useState } from "react";
import type { CategoryItem, ProductWithColors } from "@/lib/types";

interface ColorDraft {
  tempId: string;
  name: string;
  hex: string;
  images: string[];
  stock: number;
  open: boolean;
}

const MARKET_PRESETS = [
  { name: "Titanio Desierto", hex: "#cbb69d" },
  { name: "Titanio Natural", hex: "#9c958b" },
  { name: "Titanio Negro", hex: "#2b2a2c" },
  { name: "Titanio Blanco", hex: "#e8e6e1" },
  { name: "Titanio Azul", hex: "#3b4454" },
  { name: "Negro Medianoche", hex: "#1c1c1e" },
  { name: "Azul Sierra", hex: "#5a7d9a" },
  { name: "Grafito", hex: "#2c2e33" },
  { name: "Plata", hex: "#d7d7d9" },
  { name: "Oro Rosa", hex: "#e8c4b8" },
  { name: "Verde Alpino", hex: "#3d5a45" },
  { name: "Rojo", hex: "#c8102e" },
];

function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}

export default function ProductModal({
  editing,
  categories,
  onClose,
  onSaved,
}: {
  editing: ProductWithColors | null;
  categories: CategoryItem[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [name, setName] = useState(editing?.name ?? "");
  const [brand, setBrand] = useState(editing?.brand ?? "");
  const [categorySlug, setCategorySlug] = useState(editing?.categorySlug ?? "smartphones");
  const [price, setPrice] = useState(String(editing?.price ?? ""));
  const [originalPrice, setOriginalPrice] = useState(editing?.originalPrice ? String(editing.originalPrice) : "");
  const [badge, setBadge] = useState(editing?.badge ?? "");
  const [rating, setRating] = useState(String(editing?.rating ?? "4.5"));
  const [reviews, setReviews] = useState(String(editing?.reviews ?? "0"));
  const [stock, setStock] = useState(String(editing?.stock ?? "10"));
  const [featured, setFeatured] = useState(editing?.featured ?? false);
  const [storageText, setStorageText] = useState((editing?.storageOptions ?? []).join(", "));
  const [description, setDescription] = useState(editing?.description ?? "");
  const [images, setImages] = useState<string[]>(editing?.images ?? []);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [colors, setColors] = useState<ColorDraft[]>(
    (editing?.colors ?? []).map((c) => ({
      tempId: uid(),
      name: c.name,
      hex: c.hex,
      images: [...c.images],
      stock: c.stock ?? 10,
      open: false,
    }))
  );
  const [colorUrlDrafts, setColorUrlDrafts] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [preset, setPreset] = useState("");

  const previewColor = useMemo(() => colors.find((c) => c.open) ?? colors[0], [colors]);

  const uploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const j = await res.json();
    if (!res.ok) {
      alert(j.error || "Error subiendo");
      return null;
    }
    return j.url as string;
  };

  const handleGeneralUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const url = await uploadFile(f);
      if (url) setImages((p) => [...p, url]);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleColorUpload = async (tempId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const url = await uploadFile(f);
      if (url) {
        setColors((prev) => prev.map((c) => (c.tempId === tempId ? { ...c, images: [...c.images, url] } : c)));
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addColor = (fromPreset?: { name: string; hex: string }) => {
    setColors((prev) => [
      ...prev,
      {
        tempId: uid(),
        name: fromPreset?.name ?? `Color ${prev.length + 1}`,
        hex: fromPreset?.hex ?? "#1f2937",
        images: [],
        stock: 10,
        open: true,
      },
    ]);
    // colapsar los demás para enfoque
    setColors((prev) => prev.map((c, i) => ({ ...c, open: i === prev.length - 1 })));
  };

  const addPreset = () => {
    const p = MARKET_PRESETS.find((x) => x.name === preset);
    if (p) {
      addColor(p);
      setPreset("");
    }
  };

  const updateColor = (tempId: string, patch: Partial<ColorDraft>) => {
    setColors((prev) => prev.map((c) => (c.tempId === tempId ? { ...c, ...patch } : c)));
  };

  const removeColor = (tempId: string) => {
    if (!confirm("¿Quitar este color y sus imágenes?")) return;
    setColors((prev) => prev.filter((c) => c.tempId !== tempId));
  };

  const duplicateColor = (tempId: string) => {
    const src = colors.find((c) => c.tempId === tempId);
    if (!src) return;
    setColors((prev) => [
      ...prev.map((c) => ({ ...c, open: false })),
      { ...src, tempId: uid(), name: `${src.name} (copia)`, open: true },
    ]);
  };

  const addColorUrl = (tempId: string) => {
    const v = (colorUrlDrafts[tempId] ?? "").trim();
    if (!v) return;
    updateColor(tempId, {
      images: [...(colors.find((c) => c.tempId === tempId)?.images ?? []), v],
    });
    setColorUrlDrafts((p) => ({ ...p, [tempId]: "" }));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !brand.trim() || !price) {
      setError("Nombre, marca y precio son obligatorios");
      return;
    }
    if (images.length === 0 && colors.every((c) => c.images.length === 0)) {
      setError("Agrega al menos 1 imagen general o imágenes por color");
      return;
    }
    const weak = colors.filter((c) => c.images.length < 2);
    if (weak.length > 0) {
      const ok = confirm(
        `⚠️ Estos colores tienen menos de 2 imágenes desplegables:\n${weak.map((c) => `• ${c.name} (${c.images.length})`).join("\n")}\n\nSe recomienda mínimo 2 fotos por color (frontal + trasera/ángulo) para que el cambio de color se vea profesional.\n\n¿Guardar de todos modos?`
      );
      if (!ok) return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        brand: brand.trim(),
        categorySlug,
        price: Number(price) || 0,
        originalPrice: originalPrice ? Number(originalPrice) : null,
        badge: badge || null,
        rating: Math.min(5, Math.max(0, Number(rating) || 0)),
        reviews: Number(reviews) || 0,
        stock: Number(stock) || 0,
        featured,
        storageOptions: storageText.split(",").map((s) => s.trim()).filter(Boolean),
        description,
        images,
        colors: colors.map((c) => ({ name: c.name, hex: c.hex, images: c.images, stock: c.stock })),
      };
      const url = editing ? `/api/products/${editing.id}` : "/api/products";
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Error");
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error guardando");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto nice-scroll animate-zoom-in">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h3 className="text-lg font-bold text-white">{editing ? "✏️ Editar Producto" : "📦 Nuevo Producto"}</h3>
          <button onClick={onClose} className="text-white/80 hover:text-white text-xl font-bold">✕</button>
        </div>

        <form onSubmit={save} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">⚠️ {error}</div>
          )}

          {/* BÁSICOS */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase">Nombre *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="iPhone 17 Pro Max" className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase">Marca *</label>
              <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Apple" className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase">Categoría</label>
              <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm bg-white">
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase">Badge</label>
              <select value={badge} onChange={(e) => setBadge(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm bg-white">
                <option value="">Sin badge</option>
                <option value="bestseller">🔥 Más Vendido</option>
                <option value="premium">⭐ Premium</option>
                <option value="new">🆕 Nuevo</option>
                <option value="pro">💎 Pro</option>
                <option value="offer">🏷️ Oferta</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase">Precio (RD$) *</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase">Precio original (opcional)</label>
              <input type="number" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="0" className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-700 uppercase">Rating</label>
                <input type="number" step="0.1" min="0" max="5" value={rating} onChange={(e) => setRating(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 uppercase">Reviews</label>
                <input type="number" value={reviews} onChange={(e) => setReviews(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 uppercase">Stock</label>
                <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase">Almacenamiento (coma)</label>
              <input value={storageText} onChange={(e) => setStorageText(e.target.value)} placeholder="256GB, 512GB, 1TB" className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm" />
              <label className="flex items-center gap-2 mt-3 text-sm font-semibold text-gray-700 cursor-pointer">
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="w-4 h-4 accent-blue-600" />
                ⭐ Producto destacado
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 uppercase">Descripción</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Descripción detallada..." className="mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>

          {/* IMÁGENES GENERALES */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
            <h4 className="font-bold text-gray-900 text-sm mb-1">🖼️ Imágenes generales del producto</h4>
            <p className="text-xs text-gray-500 mb-3">Se usan si un color no tiene fotos propias. Puedes subir archivo o pegar URL.</p>
            <div className="flex flex-wrap gap-3">
              {images.map((img, i) => (
                <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-gray-200 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setImages((p) => p.filter((_, x) => x !== i))} className="absolute top-0.5 right-0.5 w-6 h-6 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100">✕</button>
                  <span className="absolute bottom-0.5 left-1 text-[10px] font-bold text-white drop-shadow">{i + 1}</span>
                </div>
              ))}
              <label className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 text-gray-400 hover:text-blue-500">
                <span className="text-2xl">+</span>
                <span className="text-[10px] font-semibold">{uploading ? "..." : "Subir"}</span>
                <input type="file" accept="image/*" onChange={handleGeneralUpload} className="hidden" />
              </label>
            </div>
            <div className="flex gap-2 mt-3">
              <input value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} placeholder="Pegar URL de imagen https://..." className="flex-1 border border-gray-300 rounded-xl px-4 py-2 text-sm" />
              <button type="button" onClick={() => { if (newImageUrl.trim()) { setImages((p) => [...p, newImageUrl.trim()]); setNewImageUrl(""); } }} className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold hover:bg-white">Añadir URL</button>
            </div>
          </div>

          {/* COLORES DEL MERCADO — 2 IMÁGENES DESPLEGABLES */}
          <div className="bg-blue-50/50 border-2 border-blue-100 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
              <div>
                <h4 className="font-bold text-gray-900 text-sm">🎨 Colores según mercado · 2 imágenes desplegables por color</h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  Cada color cambia automáticamente la galería en la tienda. Agrega mínimo <strong>2 fotos</strong> por color (frontal + trasera/ángulo). Haz clic en un color para desplegarlo.
                </p>
              </div>
              <div className="flex gap-2">
                <select value={preset} onChange={(e) => setPreset(e.target.value)} className="text-xs border border-gray-300 rounded-xl px-3 py-2 bg-white max-w-[180px]">
                  <option value="">Preset de mercado...</option>
                  {MARKET_PRESETS.map((p) => (
                    <option key={p.name} value={p.name}>{p.name}</option>
                  ))}
                </select>
                <button type="button" onClick={addPreset} disabled={!preset} className="text-xs font-bold px-3 py-2 rounded-xl bg-gray-900 text-white disabled:opacity-40">+ Preset</button>
                <button type="button" onClick={() => addColor()} className="text-xs font-bold px-3 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700">+ Color</button>
              </div>
            </div>

            {colors.length === 0 && (
              <div className="text-center py-6 text-sm text-gray-500 border border-dashed border-blue-200 rounded-xl mt-3">
                Sin colores todavía. Agrega el primero con <strong>+ Color</strong> o un <strong>preset de mercado</strong>.
              </div>
            )}

            <div className="space-y-3 mt-3">
              {colors.map((c, idx) => (
                <div key={c.tempId} className={`bg-white border-2 rounded-xl overflow-hidden ${c.open ? "border-blue-400" : "border-gray-200"}`}>
                  <button
                    type="button"
                    onClick={() => updateColor(c.tempId, { open: !c.open })}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50"
                  >
                    <span className="w-8 h-8 rounded-full border-2 border-gray-200 flex-shrink-0" style={{ backgroundColor: c.hex }} />
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold text-sm text-gray-900 truncate">{idx + 1}. {c.name || "(sin nombre)"}</span>
                      <span className="text-xs text-gray-500">{c.hex} · stock {c.stock}</span>
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${c.images.length >= 2 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {c.images.length >= 2 ? `✅ ${c.images.length} fotos` : `⚠️ ${c.images.length}/2 fotos`}
                    </span>
                    <span className="text-gray-400">{c.open ? "▲" : "▼"}</span>
                  </button>

                  {c.open && (
                    <div className="px-4 pb-4 pt-1 border-t border-gray-100 space-y-3 animate-fade-in">
                      <div className="grid sm:grid-cols-3 gap-3 mt-3">
                        <div>
                          <label className="text-xs font-bold text-gray-600">Nombre del color</label>
                          <input value={c.name} onChange={(e) => updateColor(c.tempId, { name: e.target.value })} placeholder="Titanio Desierto" className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-gray-600">Tono (hex)</label>
                          <div className="flex gap-2 mt-1">
                            <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : "#1f2937"} onChange={(e) => updateColor(c.tempId, { hex: e.target.value })} className="w-11 h-10 rounded-lg border border-gray-300 cursor-pointer p-1" />
                            <input value={c.hex} onChange={(e) => updateColor(c.tempId, { hex: e.target.value })} className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono" />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-gray-600">Stock del color</label>
                          <input type="number" value={c.stock} onChange={(e) => updateColor(c.tempId, { stock: Number(e.target.value) || 0 })} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-gray-600">
                          📷 Imágenes desplegables de “{c.name || "este color"}” — mínimo 2 (frontal + trasera/ángulo)
                        </label>
                        <div className="flex flex-wrap gap-2.5 mt-2">
                          {c.images.map((img, i) => (
                            <div key={i} className="relative w-[72px] h-[72px] rounded-xl overflow-hidden border-2 border-gray-200 group">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={img} alt="" className="w-full h-full object-cover" />
                              <button type="button" onClick={() => updateColor(c.tempId, { images: c.images.filter((_, x) => x !== i) })} className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] opacity-0 group-hover:opacity-100">✕</button>
                              <span className="absolute bottom-0.5 left-1 text-[10px] font-bold text-white drop-shadow">{i === 0 ? "① Principal" : `② ${i + 1}`}</span>
                            </div>
                          ))}
                          <label className="w-[72px] h-[72px] rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 text-gray-400 text-xl">
                            +
                            <span className="text-[9px] font-semibold">{uploading ? "..." : "Subir"}</span>
                            <input type="file" accept="image/*" onChange={(e) => handleColorUpload(c.tempId, e)} className="hidden" />
                          </label>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <input
                            value={colorUrlDrafts[c.tempId] ?? ""}
                            onChange={(e) => setColorUrlDrafts((p) => ({ ...p, [c.tempId]: e.target.value }))}
                            placeholder="Pegar URL para este color..."
                            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-xs"
                          />
                          <button type="button" onClick={() => addColorUrl(c.tempId)} className="text-xs font-bold px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50">Añadir</button>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button type="button" onClick={() => duplicateColor(c.tempId)} className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50">⧉ Duplicar</button>
                        <button type="button" onClick={() => removeColor(c.tempId)} className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">🗑 Quitar color</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Vista previa */}
            {previewColor && previewColor.images.length > 0 && (
              <div className="mt-4 bg-white border border-blue-100 rounded-xl p-3 flex items-center gap-3">
                <span className="text-xs font-bold text-gray-600">Vista previa tienda:</span>
                <span className="w-6 h-6 rounded-full border" style={{ backgroundColor: previewColor.hex }} />
                <span className="text-xs font-semibold">{previewColor.name}</span>
                <div className="flex gap-1.5 ml-2">
                  {previewColor.images.slice(0, 4).map((img, i) => (
                    <span key={i} className="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 inline-block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </span>
                  ))}
                </div>
                <span className="text-[11px] text-gray-500 ml-auto">Al elegir este color, el cliente verá estas fotos →</span>
              </div>
            )}
          </div>

          <div className="flex gap-3 sticky bottom-0 bg-white pt-2 pb-1">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-300 rounded-xl py-3 font-semibold hover:bg-gray-50 text-sm">Cancelar</button>
            <button type="submit" disabled={saving} className="flex-1 bg-blue-600 text-white rounded-xl py-3 font-semibold hover:bg-blue-700 disabled:opacity-60 text-sm">
              {saving ? "Guardando..." : editing ? "💾 Guardar cambios" : "📦 Crear producto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
