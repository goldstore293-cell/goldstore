"use client";

import React, { useState } from "react";
import { X, Heart, ShoppingBag, Star, Check } from "lucide-react";
import type { Product, ProductColor } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/i18n";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { locale, t, addToCart, wishlist, toggleWishlist, setCartOpen, settings } =
    useStore();
  const [selectedSize, setSelectedSize] = useState<string>(
    product?.sizes[0] || "M"
  );
  const [selectedColor, setSelectedColor] = useState<ProductColor>(
    product?.colors[0] || { name_ar: "افتراضي", name_en: "Default", hex: "#1B1B1D" }
  );
  const [quantity, setQuantity] = useState<number>(1);

  if (!product) return null;

  const isWished = wishlist.includes(product.id);
  const symAr = settings?.currency_symbol_ar || "₪";
  const symEn = settings?.currency_symbol_en || "₪";
  const title = locale === "ar" ? product.name_ar : product.name_en;
  const desc = locale === "ar" ? product.description_ar : product.description_en;

  const activeSize = product.sizes.includes(selectedSize)
    ? selectedSize
    : product.sizes[0] || "M";
  const activeColor = product.colors.some((c) => c.hex === selectedColor.hex)
    ? selectedColor
    : product.colors[0] || selectedColor;

  const handleAdd = () => {
    if (product.stock <= 0) return;
    addToCart({
      productId: product.id,
      name_ar: product.name_ar,
      name_en: product.name_en,
      price: product.price,
      image_url: product.image_url,
      size: activeSize,
      color: activeColor,
      quantity: Math.max(1, Math.min(quantity, product.stock)),
    });
    setQuantity(1);
    onClose();
    setCartOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-2 z-10">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 end-4 z-20 w-9 h-9 rounded-full bg-white/90 text-stone-700 hover:bg-stone-100 flex items-center justify-center shadow"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image */}
        <div className="aspect-[3/4] md:aspect-auto md:h-full bg-stone-100 overflow-hidden">
          <img
            src={product.image_url}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 text-xs font-medium text-stone-500">
              <span className="uppercase tracking-wider text-[#9A7B56]">
                {t.categories[product.category]}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-stone-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)} ({product.reviews_count})
              </span>
            </div>

            <h2 className="text-2xl font-bold text-stone-900 mt-2">{title}</h2>

            <div className="flex items-baseline gap-3 mt-3">
              <span className="text-2xl font-bold text-stone-900">
                {formatPrice(product.price, locale, symAr, symEn)}
              </span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-base text-stone-400 line-through">
                  {formatPrice(product.original_price, locale, symAr, symEn)}
                </span>
              )}
            </div>

            <p className="text-sm text-stone-600 leading-relaxed mt-4">{desc}</p>

            {/* Color selector */}
            <div className="mt-6">
              <div className="text-xs font-semibold text-stone-700 mb-2.5">
                {t.product.selectColor}:{" "}
                <span className="text-stone-900">
                  {locale === "ar" ? activeColor.name_ar : activeColor.name_en}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => {
                  const selected = c.hex === activeColor.hex;
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                        selected
                          ? "border-stone-900 scale-110"
                          : "border-stone-200 hover:border-stone-400"
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={locale === "ar" ? c.name_ar : c.name_en}
                    >
                      {selected && (
                        <Check className="w-4 h-4 text-white drop-shadow" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-700 mb-2.5">
                <span>{t.product.selectSize}</span>
                <span
                  className={
                    product.stock > 5
                      ? "text-emerald-700"
                      : product.stock > 0
                      ? "text-amber-600"
                      : "text-red-600"
                  }
                >
                  {product.stock > 5
                    ? t.product.inStock
                    : product.stock > 0
                    ? `${product.stock} ${t.product.piecesLeft}`
                    : t.product.outOfStock}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => {
                  const selected = sz === activeSize;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[48px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        selected
                          ? "bg-stone-900 text-white border-stone-900"
                          : "bg-white text-stone-700 border-stone-200 hover:border-stone-900"
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wholesale Quantity Quick Selector */}
            <div className="mt-5">
              <div className="text-xs font-semibold text-stone-700 mb-2">
                {locale === "ar" ? "الكمية المطلوبة (للمحلات والتجار)" : "Order Quantity (Wholesale / Sample)"}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { qty: 1, label: locale === "ar" ? "1 (عينة)" : "1 (Sample)" },
                  { qty: 6, label: locale === "ar" ? "6 (نصف دزينة)" : "6 (Half Dozen)" },
                  { qty: 12, label: locale === "ar" ? "12 (دزينة)" : "12 (Dozen)" },
                ].map((opt) => (
                  <button
                    key={opt.qty}
                    type="button"
                    disabled={product.stock < opt.qty}
                    onClick={() => setQuantity(opt.qty)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-40 ${
                      quantity === opt.qty
                        ? "bg-[#9A7B56] text-white border-[#9A7B56]"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, product.stock)}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-16 px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold text-center"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {product.stock > 0 ? t.product.addToCart : t.product.outOfStock}
              </span>
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors ${
                isWished
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "border-stone-200 text-stone-700 hover:border-stone-900"
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWished ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
