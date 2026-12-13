"use client";

import { useState } from "react";
import { useStore } from "@/lib/store-context";
import { cx, formatPrice, whatsappLink } from "@/lib/format";

const FALLBACK_BANKS = [
  { bank: "Banreservas", type: "Cuenta de ahorro", number: "9602402619", holder: "DrPhone Technology" },
  { bank: "Banco BHD", type: "Cuenta de ahorro", number: "04863550055", holder: "DrPhone Technology" },
];

export default function CheckoutModal() {
  const { checkoutOpen, setCheckoutOpen, cart, settings, clearCart, showToast } = useStore();
  const [method, setMethod] = useState("whatsapp");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [bankUsed, setBankUsed] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [receiptUploading, setReceiptUploading] = useState(false);
  const [copied, setCopied] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<number | null>(null);

  if (!checkoutOpen) return null;

  const banks = settings.bankAccounts?.length ? settings.bankAccounts : FALLBACK_BANKS;
  const subtotal = cart.reduce((a, i) => a + i.price * i.qty, 0);
  const shipping = subtotal >= 500 || subtotal === 0 ? 0 : 250;
  const total = subtotal + shipping;

  const close = () => {
    setCheckoutOpen(false);
    setDone(null);
  };

  const copyNumber = async (number: string) => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(number);
      showToast("📋 Número copiado");
      setTimeout(() => setCopied(""), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = number;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(number);
      setTimeout(() => setCopied(""), 2000);
    }
  };

  const uploadReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setReceiptUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", f);
      const res = await fetch("/api/receipts/upload", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Error");
      setReceiptUrl(j.url);
      showToast("🧾 Comprobante subido");
    } catch (err) {
      showToast(`⚠️ ${err instanceof Error ? err.message : "No se pudo subir"}`);
    } finally {
      setReceiptUploading(false);
      e.target.value = "";
    }
  };

  const receiptAbsolute = receiptUrl ? `${typeof window !== "undefined" ? window.location.origin : ""}${receiptUrl}` : "";

  const receiptWaMessage = (orderId: number) =>
    `🧾 *COMPROBANTE DE TRANSFERENCIA*\n\n🧾 Pedido #${orderId}\n👤 ${name}\n📞 ${phone}\n${bankUsed ? `🏦 Banco: ${bankUsed}\n` : ""}💰 Total: ${formatPrice(total, settings.currency)}\n${receiptAbsolute ? `🔗 Ver comprobante: ${receiptAbsolute}\n` : ""}\nAdjunto la foto del recibo aquí 👇`;

  const submit = async () => {
    if (!name.trim() || !phone.trim()) {
      showToast("⚠️ Nombre y teléfono obligatorios");
      return;
    }
    setLoading(true);
    try {
      const finalNotes = bankUsed && method === "transfer" ? `[Transferencia vía ${bankUsed}] ${notes}`.trim() : notes;
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          customerPhone: phone,
          address,
          notes: finalNotes,
          receiptUrl,
          items: cart.map((i) => ({
            productId: i.productId,
            name: i.name,
            brand: i.brand,
            color: i.color,
            colorHex: i.colorHex,
            storage: i.storage,
            qty: i.qty,
            price: i.price,
            image: i.image,
          })),
          subtotal, shipping, total,
          paymentMethod: method,
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Error");
      setDone(j.order.id);

      if (method !== "transfer") {
        const lines = cart.map((i) => `• ${i.qty}x ${i.name}${i.color ? ` (${i.color})` : ""}${i.storage ? ` [${i.storage}]` : ""} — ${formatPrice(i.price * i.qty, settings.currency)}`).join("\n");
        const msg = `🧾 *NUEVO PEDIDO #${j.order.id}*\n\n👤 ${name}\n📞 ${phone}\n📍 ${address || "Retiro en tienda"}\n💳 Pago: ${method}\n\n${lines}\n\nSubtotal: ${formatPrice(subtotal, settings.currency)}\nEnvío: ${shipping === 0 ? "Gratis" : formatPrice(shipping, settings.currency)}\n*Total: ${formatPrice(total, settings.currency)}*${finalNotes ? `\n\n📝 ${finalNotes}` : ""}`;
        window.open(whatsappLink(settings.whatsapp, msg), "_blank");
      }
      clearCart();
      showToast("✅ ¡Pedido creado!");
    } catch {
      showToast("⚠️ No se pudo crear el pedido");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-zoom-in max-h-[92vh] overflow-y-auto nice-scroll">
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6">
          <h2 className="text-2xl font-bold text-white">Métodos de Pago</h2>
          <p className="text-blue-100 mt-1 text-sm">Completa tu pedido de forma segura</p>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">✅</div>
            <h3 className="text-xl font-bold text-gray-900">¡Pedido #{done} creado!</h3>
            {method === "transfer" ? (
              <>
                <p className="text-sm text-gray-600 mt-2 mb-4">
                  Realiza la transferencia a una de nuestras cuentas y envíanos la foto del recibo por WhatsApp para confirmar tu pedido.
                </p>
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-left text-sm mb-4 space-y-2">
                  {banks.map((b) => (
                    <div key={b.bank} className="flex justify-between gap-2">
                      <span className="font-semibold text-gray-700">🏦 {b.bank}</span>
                      <span className="font-mono font-bold">{b.number}</span>
                    </div>
                  ))}
                </div>
                <a
                  href={whatsappLink(settings.whatsapp, receiptWaMessage(done))}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full bg-[#25D366] text-white text-center py-3.5 rounded-lg font-bold hover:opacity-90 transition-opacity mb-3 text-base"
                >
                  📤 Enviar recibo por WhatsApp
                </a>
                <p className="text-xs text-gray-400 mb-3">Se abrirá WhatsApp con tu pedido listo — solo adjunta la foto del recibo 📷</p>
              </>
            ) : (
              <>
                <p className="text-sm text-gray-500 mt-2 mb-2">
                  Te contactaremos por WhatsApp para confirmar. Si no se abrió WhatsApp, presiona el botón:
                </p>
                <a
                  href={whatsappLink(settings.whatsapp, `Hola, acabo de hacer el pedido #${done} a nombre de ${name}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full bg-green-500 text-white text-center py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors mb-3"
                >
                  💬 Confirmar por WhatsApp
                </a>
              </>
            )}
            <button onClick={close} className="text-sm text-blue-600 font-semibold hover:underline">Seguir comprando</button>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Información de Contacto</h3>
              <div className="space-y-3">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre completo *" className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <div className="grid grid-cols-2 gap-3">
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Teléfono / WhatsApp *" className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Dirección / sector" className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas del pedido (opcional)" rows={2} className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Elige cómo pagar</h3>
              <div className="space-y-3">
                {settings.paymentMethods.whatsapp && (
                  <button
                    onClick={() => setMethod("whatsapp")}
                    className={cx("w-full border-2 rounded-xl p-4 cursor-pointer transition-all text-left", method === "whatsapp" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-green-400 hover:bg-gray-50")}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-2xl">💬</span>
                      <span>
                        <span className="block font-bold text-gray-900">WhatsApp</span>
                        <span className="text-sm text-gray-500">Paga directamente vía WhatsApp</span>
                      </span>
                    </div>
                    {method === "whatsapp" && (
                      <div className="mt-4 pt-4 border-t border-green-200 space-y-3">
                        <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-green-200">
                          <span className="text-sm font-medium text-gray-900">📞 Teléfono</span>
                          <span className="text-sm font-bold">{settings.phone}</span>
                        </div>
                      </div>
                    )}
                  </button>
                )}
                {settings.paymentMethods.paypal && (
                  <button
                    onClick={() => setMethod("paypal")}
                    className={cx("w-full border-2 rounded-xl p-4 cursor-pointer transition-all text-left", method === "paypal" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-400 hover:bg-gray-50")}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-extrabold">P</span>
                      <span>
                        <span className="block font-bold text-gray-900">PayPal</span>
                        <span className="text-sm text-gray-500">Paga con tu cuenta de PayPal</span>
                      </span>
                    </div>
                    {method === "paypal" && (
                      <div className="mt-4 pt-4 border-t border-blue-200 space-y-3">
                        <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-blue-200">
                          <span className="text-sm font-medium text-gray-900">✉️ Correo PayPal</span>
                          <span className="text-sm font-bold truncate ml-2">{settings.paypalEmail}</span>
                        </div>
                        <p className="text-xs text-gray-500">Después de realizar el pago, envía el comprobante por WhatsApp para confirmar tu pedido.</p>
                      </div>
                    )}
                  </button>
                )}
                {settings.paymentMethods.transfer && (
                  <div
                    onClick={() => setMethod("transfer")}
                    className={cx("w-full border-2 rounded-xl p-4 cursor-pointer transition-all text-left", method === "transfer" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-purple-400 hover:bg-gray-50")}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-2xl">🏦</span>
                      <span>
                        <span className="block font-bold text-gray-900">Transferencia bancaria</span>
                        <span className="text-sm text-gray-500">Transfiere y envía el recibo por WhatsApp</span>
                      </span>
                    </div>
                    {method === "transfer" && (
                      <div className="mt-4 pt-4 border-t border-purple-200 space-y-3" onClick={(e) => e.stopPropagation()}>
                        {banks.map((b) => (
                          <div key={`${b.bank}-${b.number}`} className="bg-white p-3.5 rounded-xl border border-purple-200">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-gray-900 text-sm">🏦 {b.bank}</span>
                              <span className="text-[11px] bg-purple-100 text-purple-700 font-bold px-2 py-0.5 rounded-full">{b.type}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-lg font-extrabold tracking-wide">{b.number}</span>
                              <button
                                onClick={() => copyNumber(b.number)}
                                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700"
                              >
                                {copied === b.number ? "✅ Copiado" : "📋 Copiar"}
                              </button>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">Titular: {b.holder}</div>
                            <label className="flex items-center gap-2 mt-2 text-xs font-semibold text-gray-700 cursor-pointer">
                              <input
                                type="radio"
                                name="bankUsed"
                                checked={bankUsed === b.bank}
                                onChange={() => setBankUsed(b.bank)}
                                className="w-4 h-4 accent-purple-600"
                              />
                              Transferí a esta cuenta
                            </label>
                          </div>
                        ))}

                        <div className="bg-white p-3.5 rounded-xl border border-dashed border-purple-300">
                          <div className="text-sm font-bold text-gray-900 mb-1">🧾 Comprobante de transferencia</div>
                          <p className="text-xs text-gray-500 mb-2">Sube la foto o captura del recibo (opcional, también podrás enviarla por WhatsApp).</p>
                          {!receiptUrl ? (
                            <label className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-purple-300 rounded-xl py-3 text-sm font-semibold text-purple-700 cursor-pointer hover:bg-purple-50">
                              {receiptUploading ? "⏳ Subiendo..." : "📷 Subir recibo"}
                              <input type="file" accept="image/*,.pdf" onChange={uploadReceipt} className="hidden" />
                            </label>
                          ) : (
                            <div className="flex items-center gap-3">
                              {receiptUrl.endsWith(".pdf") ? (
                                <span className="text-4xl">📄</span>
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={receiptUrl} alt="Comprobante" className="w-16 h-16 object-cover rounded-lg border" />
                              )}
                              <div className="flex-1">
                                <div className="text-xs font-bold text-green-600">✅ Recibo adjunto</div>
                                <button onClick={() => setReceiptUrl("")} className="text-xs text-red-500 hover:underline">Quitar</button>
                              </div>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">💡 Al confirmar, te mostraremos el botón para enviar el recibo por WhatsApp al {settings.phone}.</p>
                      </div>
                    )}
                  </div>
                )}
                {settings.paymentMethods.card && (
                  <button
                    onClick={() => setMethod("card")}
                    className={cx("w-full border-2 rounded-xl p-4 cursor-pointer transition-all text-left", method === "card" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-400 hover:bg-gray-50")}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-2xl">💳</span>
                      <span>
                        <span className="block font-bold text-gray-900">Tarjeta / Efectivo</span>
                        <span className="text-sm text-gray-500">Pago en tienda o contra entrega</span>
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 text-sm">
              <div className="flex justify-between mb-2"><span className="text-gray-500">Subtotal ({cart.reduce((a, i) => a + i.qty, 0)} items)</span><span className="font-semibold">{formatPrice(subtotal, settings.currency)}</span></div>
              <div className="flex justify-between mb-2"><span className="text-gray-500">Envío</span><span className="font-semibold text-green-600">{shipping === 0 ? "Gratis" : formatPrice(shipping, settings.currency)}</span></div>
              <div className="flex justify-between text-lg font-bold border-t pt-2"><span>Total</span><span className="text-blue-600">{formatPrice(total, settings.currency)}</span></div>
            </div>

            <div className="flex gap-3">
              <button onClick={close} className="flex-1 border border-gray-300 rounded-lg py-3 font-semibold hover:bg-gray-50 text-sm">Cancelar</button>
              <button onClick={submit} disabled={loading || cart.length === 0} className="flex-1 bg-blue-600 text-white rounded-lg py-3 font-semibold hover:bg-blue-700 disabled:opacity-50 text-sm">
                {loading ? "Procesando..." : method === "whatsapp" ? "Iniciar Pago por WhatsApp" : method === "transfer" ? "Confirmar y enviar recibo" : "Confirmar Pedido"}
              </button>
            </div>
            <p className="text-xs text-gray-500 text-center">🔒 Pagos 100% seguros. Tu información está protegida.</p>
          </div>
        )}
      </div>
    </div>
  );
}
