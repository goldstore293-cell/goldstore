"use client";

import React from "react";
import { Heart, ShoppingBag, Star, Eye, Store } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/i18n";

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { locale, t, wishlist, toggleWishlist, addToCart, settings } = useStore();
  const isWished = wishlist.includes(product.id);
  const symAr = settings?.currency_symbol_ar || "₪";
  const symEn = settings?.currency_symbol_en || "₪";

  const title = locale === "ar" ? product.name_ar : product.name_en;
  const hasDiscount =
    product.original_price !== null && product.original_price > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.original_price! - product.price) / product.original_price!) * 100
      )
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    addToCart({
      productId: product.id,
      shopId: product.shop_id,
      shop_name_ar: product.shop_name_ar,
      shop_name_en: product.shop_name_en,
      name_ar: product.name_ar,
      name_en: product.name_en,
      price: product.price,
      image_url: product.image_url,
      size: product.sizes[0] || "M",
      color: product.colors[0] || {
        name_ar: "افتراضي",
        name_en: "Default",
        hex: "#1B1B1D",
      },
      quantity: 1,
    });
  };

  return (
    <article
      onClick={() => onQuickView(product)}
      className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-stone-200/70 hover:border-stone-300 hover:shadow-lg transition-all duration-300 flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
        <img
          src={product.image_url}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5">
          {product.is_new && (
            <span className="px-2.5 py-1 rounded-full bg-stone-900/90 text-white text-[11px] font-semibold tracking-wide">
              {t.product.new}
            </span>
          )}
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-[#9A7B56] text-white text-[11px] font-semibold">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-3 end-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors ${
            isWished
              ? "bg-rose-500 text-white"
              : "bg-white/85 text-stone-700 hover:bg-white hover:text-rose-500"
          }`}
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWished ? "fill-current" : ""}`} />
        </button>

        {/* Quick actions bar on hover */}
        <div className="absolute inset-x-3 bottom-3 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-stone-900/95 text-white text-xs font-semibold hover:bg-stone-950 disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{product.stock > 0 ? t.product.addToCart : t.product.outOfStock}</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="w-9 h-9 rounded-full bg-white/95 text-stone-800 flex items-center justify-center hover:bg-white"
            aria-label={t.product.quickView}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A7B56] mb-1 max-w-full">
            <Store className="w-3 h-3 shrink-0" />
            <span className="truncate">
              {locale === "ar" ? product.shop_name_ar : product.shop_name_en}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-1">
            <span>{t.categories[product.category]}</span>
            <span className="inline-flex items-center gap-1 text-stone-700 font-medium">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-stone-900 line-clamp-1 group-hover:text-[#9A7B56] transition-colors">
            {title}
          </h3>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-stone-900">
              {formatPrice(product.price, locale, symAr, symEn)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-stone-400 line-through">
                {formatPrice(product.original_price!, locale, symAr, symEn)}
              </span>
            )}
          </div>

          {/* Color swatches */}
          <div className="flex items-center gap-1">
            {product.colors.slice(0, 3).map((c) => (
              <span
                key={c.hex}
                title={locale === "ar" ? c.name_ar : c.name_en}
                className="w-3.5 h-3.5 rounded-full border border-stone-300"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
