"use client";

import { useState } from "react";
import { useStore } from "@/lib/store-context";
import { BADGE_LABELS, type ProductWithColors } from "@/lib/types";
import { cx, discountPercent, formatPrice } from "@/lib/format";

export default function ProductCard({ product }: { product: ProductWithColors }) {
  const { settings, addToCart, openDetails, wishlist, toggleWishlist } = useStore();
  const [colorIdx, setColorIdx] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);

  const activeColor = product.colors[colorIdx];
  const gallery = activeColor && activeColor.images.length > 0 ? activeColor.images : product.images;
  const mainImage = gallery[imgIdx] ?? gallery[0] ?? "/uploads/placeholder.png";
  const disc = discountPercent(product.price, product.originalPrice);
  const badge = product.badge ? BADGE_LABELS[product.badge] : null;
  const wished = wishlist.includes(product.id);

  const pickColor = (i: number) => {
    setColorIdx(i);
    setImgIdx(0);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow group flex flex-col">
      <div className="relative cursor-pointer" onClick={() => openDetails(product)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mainImage}
          alt={product.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => { (e.target as HTMLImageElement).src = "https://images.pexels.com/photos/30639091/pexels-photo-30639091.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"; }}
        />
        {disc ? (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-sm px-3 py-1 rounded-full font-bold">
            -{disc}%
          </span>
        ) : badge ? (
          <span className={cx("absolute top-3 left-3 text-white text-xs px-3 py-1 rounded-full font-semibold", badge.color)}>
            {badge.emoji} {badge.label}
          </span>
        ) : null}
        <button
          onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
          className="absolute top-3 right-3 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
          title="Favorito"
        >
          <span className={wished ? "text-red-500" : "text-gray-400"}>{wished ? "♥" : "♡"}</span>
        </button>
        {gallery.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {gallery.slice(0, 4).map((_, i) => (
              <span
                key={i}
                onClick={(e) => { e.stopPropagation(); setImgIdx(i); }}
                className={cx(
                  "w-2 h-2 rounded-full cursor-pointer transition-all",
                  i === imgIdx ? "bg-blue-600 scale-125" : "bg-white/80 hover:bg-white"
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">{product.brand}</div>
        <h3
          className="font-semibold text-gray-900 mb-2 clamp-2 cursor-pointer hover:text-blue-600 leading-snug"
          onClick={() => openDetails(product)}
        >
          {product.name}
        </h3>
        <div className="flex items-center space-x-1 mb-3">
          <span className="text-yellow-400 text-sm">{"★".repeat(Math.round(product.rating))}</span>
          <span className="text-xs text-gray-500 ml-1">
            {product.rating.toFixed(1)} ({product.reviews.toLocaleString()})
          </span>
        </div>

        {product.colors.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            {product.colors.slice(0, 6).map((c, i) => (
              <button
                key={c.id}
                title={c.name}
                onClick={() => pickColor(i)}
                className={cx(
                  "w-6 h-6 rounded-full border-2 transition-all",
                  i === colorIdx ? "border-blue-600 scale-110" : "border-gray-200 hover:border-gray-400"
                )}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            {product.colors.length > 0 && (
              <span className="text-[11px] text-gray-500 ml-1 truncate max-w-[110px]">{activeColor?.name}</span>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 mb-4 mt-auto">
          <span className="text-xl font-bold text-blue-600">{formatPrice(product.price, settings.currency)}</span>
          {product.originalPrice ? (
            <span className="ml-2 text-sm text-gray-400 line-through">
              {formatPrice(product.originalPrice, settings.currency)}
            </span>
          ) : null}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => openDetails(product)}
            className="flex-1 text-sm font-semibold border border-gray-300 rounded-full py-2.5 hover:border-blue-500 hover:text-blue-600 transition-colors"
          >
            Ver detalles
          </button>
          <button
            onClick={() =>
              addToCart({
                productId: product.id,
                name: product.name,
                brand: product.brand,
                price: product.price,
                image: mainImage,
                color: activeColor?.name,
                colorHex: activeColor?.hex,
                storage: product.storageOptions[0],
              })
            }
            className="flex-1 text-sm font-semibold bg-blue-600 text-white rounded-full py-2.5 hover:bg-blue-700 transition-colors"
          >
            Añadir 🛒
          </button>
        </div>
      </div>
    </div>
  );
}
