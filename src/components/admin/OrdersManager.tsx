"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";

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

const STATUS = ["pendiente", "confirmado", "enviado", "entregado", "cancelado"];
const STATUS_COLOR: Record<string, string> = {
  pendiente: "bg-yellow-100 text-yellow-700",
  confirmado: "bg-blue-100 text-blue-700",
  enviado: "bg-purple-100 text-purple-700",
  entregado: "bg-green-100 text-green-700",
  cancelado: "bg-red-100 text-red-600",
};

export default function OrdersManager({
  orders,
  currency,
  whatsapp,
  onRefresh,
}: {
  orders: OrderRow[];
  currency: string;
  whatsapp: string;
  onRefresh: () => Promise<void>;
}) {
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState<number | null>(null);

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const setStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await onRefresh();
  };

  const del = async (id: number) => {
    if (!confirm("¿Eliminar pedido?")) return;
    await fetch(`/api/orders/${id}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {["all", ...STATUS].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`text-xs font-bold px-4 py-2 rounded-full border ${filter === s ? "bg-gray-900 text-white border-gray-900" : "bg-white border-gray-200 text-gray-600 hover:border-gray-400"}`}
          >
            {s === "all" ? `Todos (${orders.length})` : `${s} (${orders.filter((o) => o.status === s).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-10 text-center text-gray-500">
          🧾 Sin pedidos en este estado
        </div>
      )}

      {filtered.map((o) => (
        <div key={o.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <button onClick={() => setExpanded(expanded === o.id ? null : o.id)} className="w-full flex flex-wrap items-center gap-3 p-4 text-left hover:bg-gray-50">
            <span className="font-extrabold text-gray-900">#{o.id}</span>
            <span className="font-semibold text-sm">{o.customerName}</span>
            <span className="text-xs text-gray-500">📞 {o.customerPhone}</span>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLOR[o.status] ?? "bg-gray-100"}`}>{o.status}</span>
            <span className="text-xs bg-gray-100 rounded-full px-2.5 py-1 font-semibold">{o.paymentMethod}</span>
            {o.receiptUrl && <span className="text-xs bg-purple-100 text-purple-700 rounded-full px-2.5 py-1 font-bold">🧾 recibo</span>}
            <span className="ml-auto font-extrabold text-blue-600">{formatPrice(o.total, currency)}</span>
            <span className="text-gray-400 text-xs">{new Date(o.createdAt).toLocaleString("es-DO")}</span>
          </button>
          {expanded === o.id && (
            <div className="border-t border-gray-100 p-4 space-y-3 animate-fade-in">
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="text-xs font-bold text-gray-500 uppercase mb-1">Cliente</div>
                  <div className="font-semibold">{o.customerName}</div>
                  <div className="text-gray-600">{o.customerPhone}</div>
                  {o.customerEmail && <div className="text-gray-600">{o.customerEmail}</div>}
                  {o.address && <div className="text-gray-600">📍 {o.address}</div>}
                  {o.notes && <div className="text-gray-600 mt-1">📝 {o.notes}</div>}
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="text-xs font-bold text-gray-500 uppercase mb-1">Resumen</div>
                  <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(o.subtotal, currency)}</span></div>
                  <div className="flex justify-between text-sm"><span>Envío</span><span>{formatPrice(o.shipping, currency)}</span></div>
                  <div className="flex justify-between font-bold"><span>Total</span><span>{formatPrice(o.total, currency)}</span></div>
                </div>
              </div>
              {o.receiptUrl && (
                <a
                  href={o.receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 bg-purple-50 border border-purple-200 rounded-xl p-3 hover:bg-purple-100 transition-colors"
                >
                  {o.receiptUrl.endsWith(".pdf") ? (
                    <span className="text-3xl">📄</span>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={o.receiptUrl} alt="Comprobante" className="w-14 h-14 object-cover rounded-lg border" />
                  )}
                  <span>
                    <span className="block text-sm font-bold text-purple-800">🧾 Ver comprobante de transferencia</span>
                    <span className="text-xs text-purple-600">Clic para abrir en tamaño completo</span>
                  </span>
                </a>
              )}
              <div className="space-y-2">
                {o.items.map((it, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm bg-gray-50 rounded-xl px-3 py-2">
                    {it.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    )}
                    <span className="font-semibold">{it.qty}x {it.name}</span>
                    <span className="text-xs text-gray-500">{[it.color, it.storage].filter(Boolean).join(" · ")}</span>
                    <span className="ml-auto font-bold">{formatPrice(it.price * it.qty, currency)}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={o.status}
                  onChange={(e) => setStatus(o.id, e.target.value)}
                  className="text-sm border border-gray-300 rounded-xl px-3 py-2 bg-white"
                >
                  {STATUS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <a
                  href={`https://wa.me/${o.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hola ${o.customerName}, sobre tu pedido #${o.id} de ${formatPrice(o.total, currency)}:`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-bold px-4 py-2 rounded-xl bg-[#25D366] text-white"
                >
                  💬 WhatsApp cliente
                </a>
                <button onClick={() => del(o.id)} className="text-sm font-bold px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 ml-auto">
                  Eliminar
                </button>
              </div>
              <p className="text-[11px] text-gray-400">Tienda WhatsApp: {whatsapp}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
