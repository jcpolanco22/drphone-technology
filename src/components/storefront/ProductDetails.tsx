"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store-context";
import { BADGE_LABELS, type ProductWithColors } from "@/lib/types";
import { cx, discountPercent, formatPrice, whatsappLink } from "@/lib/format";

export default function ProductDetails() {
  const { selectedProduct: product, detailsOpen } = useStore();
  if (!detailsOpen || !product) return null;
  return <ProductDetailsModal key={product.id} product={product} />;
}

function ProductDetailsModal({ product }: { product: ProductWithColors }) {
  const { closeDetails, addToCart, settings, setCartOpen } = useStore();
  const [colorIdx, setColorIdx] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [qty, setQty] = useState(1);
  const [storage, setStorage] = useState<string | undefined>(product.storageOptions[0]);

  const gallery = useMemo(() => {
    const c = product.colors[colorIdx];
    if (c && c.images.length > 0) return c.images;
    return product.images;
  }, [product, colorIdx]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightbox) setLightbox(false);
        else closeDetails();
      }
      if (lightbox && gallery.length > 1) {
        if (e.key === "ArrowRight") setImgIdx((i) => (i + 1) % gallery.length);
        if (e.key === "ArrowLeft") setImgIdx((i) => (i - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, closeDetails, gallery.length]);

  const activeColor = product.colors[colorIdx];
  const mainImage = gallery[imgIdx] ?? gallery[0] ?? "";
  const disc = discountPercent(product.price, product.originalPrice);
  const badge = product.badge ? BADGE_LABELS[product.badge] : null;
  const stock = activeColor?.stock ?? product.stock;

  const pickColor = (i: number) => {
    setColorIdx(i);
    setImgIdx(0);
  };

  const handleAdd = () => {
    addToCart(
      {
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        image: mainImage,
        color: activeColor?.name,
        colorHex: activeColor?.hex,
        storage,
      },
      qty
    );
    closeDetails();
    setCartOpen(true);
  };

  const waMsg = `Hola ${settings.storeName}, me interesa:\n\n📱 ${product.name}\n🏷️ Marca: ${product.brand}\n${activeColor ? `🎨 Color: ${activeColor.name}\n` : ""}${storage ? `💾 Almacenamiento: ${storage}\n` : ""}🔢 Cantidad: ${qty}\n💰 Precio: ${formatPrice(product.price * qty, settings.currency)}\n\n¿Está disponible?`;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeDetails} />
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-y-auto nice-scroll animate-zoom-in">
          <button
            onClick={closeDetails}
            className="absolute top-4 right-4 z-10 w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold"
          >
            ✕
          </button>

          <div className="grid md:grid-cols-2 gap-0">
            {/* GALERÍA — 2+ imágenes desplegables por color */}
            <div className="p-6 bg-gray-50">
              <div className="relative rounded-2xl overflow-hidden bg-white border border-gray-200 group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mainImage}
                  alt={product.name}
                  className="w-full h-[320px] sm:h-[380px] object-cover cursor-zoom-in"
                  onClick={() => setLightbox(true)}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://images.pexels.com/photos/30639091/pexels-photo-30639091.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
                  }}
                />
                {disc && (
                  <span className="absolute top-3 left-3 bg-red-500 text-white text-sm px-3 py-1 rounded-full font-bold">
                    -{disc}%
                  </span>
                )}
                {badge && !disc && (
                  <span className={cx("absolute top-3 left-3 text-white text-xs px-3 py-1 rounded-full font-semibold", badge.color)}>
                    {badge.emoji} {badge.label}
                  </span>
                )}
                <button
                  onClick={() => setLightbox(true)}
                  className="absolute bottom-3 right-3 bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm transition-colors"
                >
                  ⛶ Ampliar ({gallery.length})
                </button>
                {gallery.length > 1 && (
                  <>
                    <button
                      onClick={() => setImgIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ‹
                    </button>
                    <button
                      onClick={() => setImgIdx((i) => (i + 1) % gallery.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ›
                    </button>
                  </>
                )}
              </div>

              {/* Miniaturas desplegables */}
              <div className="flex gap-3 mt-4">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    className={cx(
                      "relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0",
                      i === imgIdx ? "border-blue-600 shadow-md" : "border-gray-200 hover:border-gray-400"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={`Vista ${i + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute bottom-0.5 right-1 text-[10px] font-bold text-white drop-shadow">
                      {i + 1}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3">
                🖼️ {gallery.length} imágenes desplegables
                {activeColor ? (
                  <> · Color: <strong>{activeColor.name}</strong> — cambian según el color del mercado</>
                ) : null}
                {" · "}Haz clic para ampliar
              </p>
            </div>

            {/* INFO */}
            <div className="p-6 sm:p-8">
              <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">{product.brand}</div>
              <h2 className="text-2xl font-bold text-gray-900 leading-tight mb-2">{product.name}</h2>
              <div className="flex items-center space-x-2 mb-4">
                <span className="text-yellow-400">{"★".repeat(Math.round(product.rating))}</span>
                <span className="text-sm text-gray-500">
                  {product.rating.toFixed(1)} · {product.reviews.toLocaleString()} reseñas
                </span>
              </div>

              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-3xl font-extrabold text-blue-600">
                  {formatPrice(product.price, settings.currency)}
                </span>
                {product.originalPrice && (
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(product.originalPrice, settings.currency)}
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-600 leading-relaxed mb-6">{product.description}</p>

              {/* COLORES DEL MERCADO */}
              {product.colors.length > 0 && (
                <div className="mb-5">
                  <div className="text-sm font-semibold text-gray-900 mb-2">
                    🎨 Color: <span className="text-blue-600">{activeColor?.name}</span>
                    <span className="ml-2 text-xs font-normal text-gray-500">
                      ({product.colors.length} colores de mercado)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c, i) => (
                      <button
                        key={c.id}
                        onClick={() => pickColor(i)}
                        title={`${c.name} · ${c.images.length} fotos`}
                        className={cx(
                          "flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border-2 transition-all text-xs font-semibold",
                          i === colorIdx
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-gray-200 hover:border-gray-400 text-gray-700"
                        )}
                      >
                        <span
                          className="w-6 h-6 rounded-full border border-gray-300 flex-shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                        <span className="text-[10px] bg-gray-100 rounded-full px-1.5 py-0.5 text-gray-500">
                          {c.images.length}📷
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ALMACENAMIENTO */}
              {product.storageOptions.length > 0 && (
                <div className="mb-5">
                  <div className="text-sm font-semibold text-gray-900 mb-2">💾 Almacenamiento</div>
                  <div className="flex flex-wrap gap-2">
                    {product.storageOptions.map((s) => (
                      <button
                        key={s}
                        onClick={() => setStorage(s)}
                        className={cx(
                          "px-4 py-2 rounded-full text-xs font-semibold border-2 transition-all",
                          storage === s
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-gray-200 hover:border-gray-400 text-gray-700"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* CANTIDAD + STOCK */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border border-gray-300 rounded-full overflow-hidden">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-9 h-9 hover:bg-gray-100 font-bold">−</button>
                  <span className="font-medium text-gray-900 w-8 text-center">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(stock, q + 1))} className="w-9 h-9 hover:bg-gray-100 font-bold">+</button>
                </div>
                <span className={cx("text-xs font-semibold", stock > 0 ? "text-green-600" : "text-red-500")}>
                  {stock > 0 ? `✅ ${stock} disponibles` : "❌ Agotado"}
                </span>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleAdd}
                  disabled={stock === 0}
                  className="w-full bg-blue-600 text-white py-3 rounded-full font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-lg shadow-blue-500/30"
                >
                  Añadir al carrito · {formatPrice(product.price * qty, settings.currency)}
                </button>
                <a
                  href={whatsappLink(settings.whatsapp, waMsg)}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full bg-[#25D366] text-white text-center py-3 rounded-full font-semibold hover:opacity-90 transition-opacity"
                >
                  💬 Comprar por WhatsApp
                </a>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-6 text-center">
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                  <div className="text-lg">🚚</div>
                  <div className="text-[11px] font-semibold text-gray-700">Envío express</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                  <div className="text-lg">🛡️</div>
                  <div className="text-[11px] font-semibold text-gray-700">Garantía 1 año</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                  <div className="text-lg">↩️</div>
                  <div className="text-[11px] font-semibold text-gray-700">30 días devolución</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LIGHTBOX pantalla completa */}
      {lightbox && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4 animate-fade-in">
          <button
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 w-11 h-11 bg-white/10 hover:bg-white/20 text-white rounded-full text-xl"
          >
            ✕
          </button>
          <div className="text-white/70 text-sm mb-3">
            {activeColor ? `${activeColor.name} · ` : ""}Imagen {imgIdx + 1} de {gallery.length}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mainImage}
            alt={product.name}
            className="max-h-[70vh] max-w-full rounded-2xl object-contain shadow-2xl animate-zoom-in"
          />
          {gallery.length > 1 && (
            <div className="flex items-center gap-3 mt-5">
              <button
                onClick={() => setImgIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                className="w-11 h-11 bg-white/10 hover:bg-white/20 text-white rounded-full text-2xl"
              >
                ‹
              </button>
              <div className="flex gap-2">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    className={cx(
                      "w-14 h-14 rounded-lg overflow-hidden border-2",
                      i === imgIdx ? "border-blue-400" : "border-white/20 opacity-60 hover:opacity-100"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <button
                onClick={() => setImgIdx((i) => (i + 1) % gallery.length)}
                className="w-11 h-11 bg-white/10 hover:bg-white/20 text-white rounded-full text-2xl"
              >
                ›
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
