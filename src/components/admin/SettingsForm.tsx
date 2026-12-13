"use client";

import { useState } from "react";
import type { StoreSettings } from "@/lib/types";

interface BankAccount {
  bank: string;
  type: string;
  number: string;
  holder: string;
}

const DEFAULT_BANKS: BankAccount[] = [
  { bank: "Banreservas", type: "Cuenta de ahorro", number: "9602402619", holder: "DrPhone Technology" },
  { bank: "Banco BHD", type: "Cuenta de ahorro", number: "04863550055", holder: "DrPhone Technology" },
];

export default function SettingsForm({
  settings,
  onRefresh,
}: {
  settings: StoreSettings;
  onRefresh: () => Promise<void>;
}) {
  const [form, setForm] = useState({
    storeName: settings.storeName,
    tagline: settings.tagline,
    currency: settings.currency,
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
    whatsapp: settings.whatsapp,
    paypalEmail: settings.paypalEmail,
    adminPassword: "",
    paymentMethods: { ...settings.paymentMethods },
  });
  const [banks, setBanks] = useState<BankAccount[]>(
    settings.bankAccounts?.length ? settings.bankAccounts.map((b) => ({ ...b })) : DEFAULT_BANKS
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const payload: Record<string, unknown> = { ...form, bankAccounts: banks };
      if (!payload.adminPassword) delete payload.adminPassword;
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      setMsg("✅ Ajustes guardados");
      setForm((p) => ({ ...p, adminPassword: "" }));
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
        <h3 className="font-bold text-gray-900">🏪 Información de la tienda</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={label}>Nombre</label><input value={form.storeName} onChange={(e) => set("storeName", e.target.value)} className={input} /></div>
          <div><label className={label}>Moneda</label><input value={form.currency} onChange={(e) => set("currency", e.target.value)} className={input} /></div>
        </div>
        <div><label className={label}>Tagline</label><input value={form.tagline} onChange={(e) => set("tagline", e.target.value)} className={input} /></div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-gray-900">📞 Contacto</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={label}>Teléfono</label><input value={form.phone} onChange={(e) => set("phone", e.target.value)} className={input} /></div>
          <div><label className={label}>WhatsApp (solo números + código país)</label><input value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="18094226985" className={input} /></div>
          <div><label className={label}>Email</label><input value={form.email} onChange={(e) => set("email", e.target.value)} className={input} /></div>
          <div><label className={label}>Dirección</label><input value={form.address} onChange={(e) => set("address", e.target.value)} className={input} /></div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-gray-900">💳 Pagos</h3>
        <div><label className={label}>Correo PayPal</label><input value={form.paypalEmail} onChange={(e) => set("paypalEmail", e.target.value)} className={input} /></div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(["whatsapp", "paypal", "transfer", "card"] as const).map((m) => (
            <label key={m} className="flex items-center gap-2 text-sm font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.paymentMethods[m]}
                onChange={(e) => setForm((p) => ({ ...p, paymentMethods: { ...p.paymentMethods, [m]: e.target.checked } }))}
                className="w-4 h-4 accent-blue-600"
              />
              {m === "whatsapp" ? "💬 WhatsApp" : m === "paypal" ? "🅿️ PayPal" : m === "transfer" ? "🏦 Transfer" : "💳 Tarjeta"}
            </label>
          ))}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900">🏦 Cuentas para transferencia</h3>
            <p className="text-xs text-gray-500 mt-0.5">Se muestran al cliente al elegir pago por transferencia.</p>
          </div>
          <button
            type="button"
            onClick={() => setBanks((p) => [...p, { bank: "", type: "Cuenta de ahorro", number: "", holder: form.storeName }])}
            className="text-xs font-bold px-3 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
          >
            + Agregar
          </button>
        </div>
        {banks.map((b, i) => (
          <div key={i} className="bg-gray-50 border border-gray-200 rounded-xl p-4 grid sm:grid-cols-2 gap-3">
            <div><label className={label}>Banco</label><input value={b.bank} onChange={(e) => setBanks((p) => { const n = [...p]; n[i] = { ...n[i], bank: e.target.value }; return n; })} placeholder="Banreservas" className={input} /></div>
            <div><label className={label}>Tipo de cuenta</label><input value={b.type} onChange={(e) => setBanks((p) => { const n = [...p]; n[i] = { ...n[i], type: e.target.value }; return n; })} placeholder="Cuenta de ahorro" className={input} /></div>
            <div><label className={label}>Número de cuenta</label><input value={b.number} onChange={(e) => setBanks((p) => { const n = [...p]; n[i] = { ...n[i], number: e.target.value }; return n; })} placeholder="0000000000" className={`${input} font-mono`} /></div>
            <div><label className={label}>Titular</label><input value={b.holder} onChange={(e) => setBanks((p) => { const n = [...p]; n[i] = { ...n[i], holder: e.target.value }; return n; })} className={input} /></div>
            <button type="button" onClick={() => setBanks((p) => p.filter((_, x) => x !== i))} className="sm:col-span-2 text-xs font-bold text-red-600 hover:underline text-left">
              🗑 Quitar esta cuenta
            </button>
          </div>
        ))}
        {banks.length === 0 && <p className="text-sm text-gray-500">Sin cuentas. Agrega al menos una para aceptar transferencias.</p>}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-gray-900">🔐 Seguridad</h3>
        <div>
          <label className={label}>Nueva contraseña admin (vacío = no cambiar)</label>
          <input type="password" value={form.adminPassword} onChange={(e) => set("adminPassword", e.target.value)} placeholder="••••••••" className={input} />
        </div>
      </div>

      <button type="submit" disabled={saving} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50">
        {saving ? "Guardando..." : "💾 Guardar ajustes"}
      </button>
    </form>
  );
}
