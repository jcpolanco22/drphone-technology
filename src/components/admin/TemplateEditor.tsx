"use client";

import { useState } from "react";
import type { StoreSettings } from "@/lib/types";

export default function TemplateEditor({
  settings,
  onRefresh,
}: {
  settings: StoreSettings;
  onRefresh: () => Promise<void>;
}) {
  const [form, setForm] = useState({
    heroBadge: settings.heroBadge,
    heroTitle: settings.heroTitle,
    heroSubtitle: settings.heroSubtitle,
    heroCta1: settings.heroCta1,
    heroCta2: settings.heroCta2,
    announcement: settings.announcement || "",
    whyTitle: settings.whyTitle,
    whySubtitle: settings.whySubtitle,
    primaryColor: settings.primaryColor,
    showSections: { ...settings.showSections },
    trustBadges: settings.trustBadges.map((b) => ({ ...b })),
    stats: settings.stats.map((s) => ({ ...s })),
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setMsg("✅ Plantilla actualizada. Recarga la tienda para ver los cambios.");
      await onRefresh();
    } catch {
      setMsg("⚠️ Error guardando");
    } finally {
      setSaving(false);
    }
  };

  const input = "mt-1 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none";
  const label = "text-xs font-bold text-gray-600 uppercase";

  return (
    <form onSubmit={save} className="space-y-6 max-w-3xl">
      {msg && <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3">{msg}</div>}

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-gray-900">🎨 Apariencia — misma plantilla</h3>
        <p className="text-xs text-gray-500">Se mantiene la plantilla actual (header blanco, héroe azul oscuro, tarjetas blancas, footer oscuro). Aquí solo editas textos, colores de acento y secciones visibles.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>Color primario</label>
            <div className="flex gap-2 mt-1">
              <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(form.primaryColor) ? form.primaryColor : "#2563eb"} onChange={(e) => set("primaryColor", e.target.value)} className="w-12 h-11 rounded-xl border p-1 cursor-pointer" />
              <input value={form.primaryColor} onChange={(e) => set("primaryColor", e.target.value)} className={`${input} mt-0 font-mono`} />
            </div>
          </div>
          <div>
            <label className={label}>Anuncio superior (vacío = ocultar)</label>
            <input value={form.announcement} onChange={(e) => set("announcement", e.target.value)} placeholder="🎉 Envío gratis este fin de semana" className={input} />
          </div>
        </div>
        <div>
          <label className={label}>Secciones visibles</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
            {(
              [
                ["hero", "🦸 Héroe"],
                ["trustBadges", "🛡️ Beneficios"],
                ["categories", "🗂️ Categorías"],
                ["featured", "⭐ Destacados"],
                ["why", "💡 Por qué nosotros"],
                ["newsletter", "✉️ Newsletter"],
              ] as const
            ).map(([k, labelText]) => (
              <label key={k} className="flex items-center gap-2 text-sm font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showSections[k]}
                  onChange={(e) => setForm((p) => ({ ...p, showSections: { ...p.showSections, [k]: e.target.checked } }))}
                  className="w-4 h-4 accent-blue-600"
                />
                {labelText}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-gray-900">🦸 Sección Héroe</h3>
        <div><label className={label}>Insignia superior</label><input value={form.heroBadge} onChange={(e) => set("heroBadge", e.target.value)} className={input} /></div>
        <div><label className={label}>Título</label><input value={form.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} className={input} /></div>
        <div><label className={label}>Subtítulo</label><textarea value={form.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} rows={2} className={input} /></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={label}>Botón 1</label><input value={form.heroCta1} onChange={(e) => set("heroCta1", e.target.value)} className={input} /></div>
          <div><label className={label}>Botón 2 (WhatsApp)</label><input value={form.heroCta2} onChange={(e) => set("heroCta2", e.target.value)} className={input} /></div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-gray-900">🛡️ Beneficios (4 tarjetas del héroe)</h3>
        {form.trustBadges.map((b, i) => (
          <div key={i} className="grid grid-cols-4 gap-2">
            <input value={b.icon} onChange={(e) => setForm((p) => { const t = [...p.trustBadges]; t[i] = { ...t[i], icon: e.target.value }; return { ...p, trustBadges: t }; })} className="border border-gray-300 rounded-xl px-3 py-2 text-sm text-center" />
            <input value={b.title} onChange={(e) => setForm((p) => { const t = [...p.trustBadges]; t[i] = { ...t[i], title: e.target.value }; return { ...p, trustBadges: t }; })} className="border border-gray-300 rounded-xl px-3 py-2 text-sm col-span-1" />
            <input value={b.subtitle} onChange={(e) => setForm((p) => { const t = [...p.trustBadges]; t[i] = { ...t[i], subtitle: e.target.value }; return { ...p, trustBadges: t }; })} className="border border-gray-300 rounded-xl px-3 py-2 text-sm col-span-2" />
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-gray-900">💡 Sección “Por qué nosotros”</h3>
        <div><label className={label}>Título</label><input value={form.whyTitle} onChange={(e) => set("whyTitle", e.target.value)} className={input} /></div>
        <div><label className={label}>Subtítulo</label><textarea value={form.whySubtitle} onChange={(e) => set("whySubtitle", e.target.value)} rows={2} className={input} /></div>
        <label className={label}>Estadísticas</label>
        {form.stats.map((s, i) => (
          <div key={i} className="grid grid-cols-4 gap-2">
            <input value={s.icon} onChange={(e) => setForm((p) => { const t = [...p.stats]; t[i] = { ...t[i], icon: e.target.value }; return { ...p, stats: t }; })} className="border border-gray-300 rounded-xl px-3 py-2 text-sm text-center" />
            <input value={s.value} onChange={(e) => setForm((p) => { const t = [...p.stats]; t[i] = { ...t[i], value: e.target.value }; return { ...p, stats: t }; })} className="border border-gray-300 rounded-xl px-3 py-2 text-sm" />
            <input value={s.label} onChange={(e) => setForm((p) => { const t = [...p.stats]; t[i] = { ...t[i], label: e.target.value }; return { ...p, stats: t }; })} className="border border-gray-300 rounded-xl px-3 py-2 text-sm col-span-2" />
          </div>
        ))}
      </div>

      <button type="submit" disabled={saving} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50">
        {saving ? "Guardando..." : "💾 Guardar plantilla"}
      </button>
    </form>
  );
}
