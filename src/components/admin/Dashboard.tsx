"use client";

import type { CategoryItem, ProductWithColors } from "@/lib/types";
import { formatPrice } from "@/lib/format";

interface OrderRow {
  id: number;
  customerName: string;
  total: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  items: { qty: number }[];
}

export default function Dashboard({
  products,
  categories,
  orders,
  currency,
  onGo,
}: {
  products: ProductWithColors[];
  categories: CategoryItem[];
  orders: OrderRow[];
  currency: string;
  onGo: (tab: string) => void;
}) {
  const revenue = orders
    .filter((o) => o.status !== "cancelado")
    .reduce((a, o) => a + o.total, 0);
  const lowStock = products.filter((p) => p.stock <= 5);
  const pending = orders.filter((o) => o.status === "pendiente").length;
  const featured = products.filter((p) => p.featured).length;

  const cards = [
    { icon: "📦", label: "Productos", value: String(products.length), sub: `${featured} destacados`, tab: "products", color: "bg-blue-100 text-blue-600" },
    { icon: "🗂️", label: "Categorías", value: String(categories.length), sub: "activas", tab: "categories", color: "bg-purple-100 text-purple-600" },
    { icon: "🧾", label: "Pedidos", value: String(orders.length), sub: `${pending} pendientes`, tab: "orders", color: "bg-green-100 text-green-600" },
    { icon: "💰", label: "Ingresos", value: formatPrice(revenue, currency), sub: "acumulado", tab: "orders", color: "bg-orange-100 text-orange-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={() => onGo(c.tab)}
            className="bg-white rounded-2xl border border-gray-200 p-5 text-left hover:shadow-lg transition-shadow"
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-3 ${c.color}`}>{c.icon}</div>
            <div className="text-2xl font-bold text-gray-900 truncate">{c.value}</div>
            <div className="text-sm text-gray-500">{c.label} · {c.sub}</div>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">📦 Productos recientes</h3>
            <button onClick={() => onGo("products")} className="text-sm text-blue-600 font-semibold hover:underline">Ver todos</button>
          </div>
          <div className="space-y-3">
            {products.slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.colors[0]?.images[0] ?? p.images[0]} alt="" className="w-11 h-11 rounded-lg object-cover bg-gray-100" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-gray-900 truncate">{p.name}</div>
                  <div className="text-xs text-gray-500">{p.colors.length} colores · {p.stock} stock</div>
                </div>
                <span className="text-sm font-bold text-blue-600">{formatPrice(p.price, currency)}</span>
              </div>
            ))}
            {products.length === 0 && <p className="text-sm text-gray-500">Sin productos</p>}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">🧾 Últimos pedidos</h3>
            <button onClick={() => onGo("orders")} className="text-sm text-blue-600 font-semibold hover:underline">Ver todos</button>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 5).map((o) => (
              <div key={o.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                <div>
                  <div className="text-sm font-semibold text-gray-900">#{o.id} · {o.customerName}</div>
                  <div className="text-xs text-gray-500">{o.paymentMethod} · {o.status}</div>
                </div>
                <span className="text-sm font-bold text-gray-900">{formatPrice(o.total, currency)}</span>
              </div>
            ))}
            {orders.length === 0 && <p className="text-sm text-gray-500">Sin pedidos todavía. Los pedidos de WhatsApp/tienda aparecerán aquí.</p>}
          </div>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6">
          <h3 className="font-bold text-orange-800 mb-2">⚠️ Stock bajo ({lowStock.length})</h3>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((p) => (
              <span key={p.id} className="text-xs bg-white border border-orange-200 rounded-full px-3 py-1.5 font-semibold text-orange-700">
                {p.name} · {p.stock} uds
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
