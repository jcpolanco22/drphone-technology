"use client";

import { useStore } from "@/lib/store-context";
import { formatPrice } from "@/lib/format";

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateQty, removeFromCart, settings, setCheckoutOpen } = useStore();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((a, i) => a + i.price * i.qty, 0);
  const shipping = subtotal >= 500 || subtotal === 0 ? 0 : 250;
  const total = subtotal + shipping;

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
      <div className="relative bg-white w-full max-w-md h-full overflow-y-auto nice-scroll animate-slide-in-right flex flex-col">
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-xl font-bold text-white">Carrito de Compras ({cart.reduce((a, i) => a + i.qty, 0)})</h2>
          <button onClick={() => setCartOpen(false)} className="text-white/80 hover:text-white text-xl font-bold">✕</button>
        </div>

        <div className="flex-1 p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🛒</div>
              <p className="font-semibold text-gray-900">Tu carrito está vacío</p>
              <p className="text-sm text-gray-500 mt-1 mb-6">Explora el catálogo y encuentra tu próximo equipo</p>
              <button
                onClick={() => {
                  setCartOpen(false);
                  document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-blue-700"
              >
                Ver Catálogo
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.key} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 text-sm truncate">{item.name}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    {item.colorHex && (
                      <span className="w-3 h-3 rounded-full border border-gray-300 inline-block" style={{ backgroundColor: item.colorHex }} />
                    )}
                    {[item.color, item.storage].filter(Boolean).join(" · ")}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQty(item.key, -1)} className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors font-bold">−</button>
                      <span className="text-sm font-semibold w-6 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.key, 1)} className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors font-bold">+</button>
                    </div>
                    <span className="text-sm font-bold text-blue-600">{formatPrice(item.price * item.qty, settings.currency)}</span>
                  </div>
                </div>
                <button onClick={() => removeFromCart(item.key)} className="text-red-500 hover:text-red-700 transition-colors self-start">🗑️</button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 sticky bottom-0">
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <div className="flex justify-between"><span>Subtotal</span><span className="font-semibold">{formatPrice(subtotal, settings.currency)}</span></div>
              <div className="flex justify-between"><span>Envío</span><span className="font-semibold text-green-600">{shipping === 0 ? "Gratis" : formatPrice(shipping, settings.currency)}</span></div>
              {shipping > 0 && (
                <p className="text-xs text-blue-600">💡 Agrega {formatPrice(500 - subtotal, settings.currency)} más para envío gratis</p>
              )}
              <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2"><span>Total</span><span>{formatPrice(total, settings.currency)}</span></div>
            </div>
            <button
              onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}
              className="block w-full bg-blue-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Proceder al Pago →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
