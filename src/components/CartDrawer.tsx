"use client";

import React from "react";
import Link from "next/link";
import { X, Minus, Plus, Trash2, ShoppingBag, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/i18n";

export function CartDrawer() {
  const {
    locale,
    t,
    cart,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    updateQty,
    removeFromCart,
    settings,
  } = useStore();

  if (!cartOpen) return null;

  const symAr = settings?.currency_symbol_ar || "₪";
  const symEn = settings?.currency_symbol_en || "₪";
  const freeThreshold = settings?.free_shipping_threshold ?? 0;
  const shippingFee =
    cartSubtotal === 0
      ? 0
      : freeThreshold > 0 && cartSubtotal >= freeThreshold
      ? 0
      : (settings?.shipping_fee ?? 20);
  const remaining = freeThreshold > 0 ? Math.max(0, freeThreshold - cartSubtotal) : 0;
  const progress =
    freeThreshold > 0 ? Math.min(100, (cartSubtotal / freeThreshold) * 100) : 100;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-md bg-[#F5F1E8] h-full shadow-2xl flex flex-col z-10 border-s border-[#D4AF37]/30">
        {/* Obsidian Header */}
        <div className="px-6 py-5 bg-[#09090B] text-white border-b border-[#D4AF37]/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E9CF7C]" />
            <h2 className="text-lg font-bold text-[#FAF8F2]">{t.cart.title}</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#D4AF37] text-stone-950 font-bold">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-full hover:bg-white/10 text-stone-300"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shipping info bar */}
        {cart.length > 0 && freeThreshold > 0 && (
          <div className="px-6 py-3 bg-[#EFE8DA] border-b border-[#E3D9C6]">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-800 mb-2">
              <Truck className="w-4 h-4 text-[#9E781F] shrink-0" />
              {remaining === 0 ? (
                <span className="text-[#1B6B4D] font-bold">
                  {t.cart.freeShippingUnlocked}
                </span>
              ) : (
                <span>
                  {t.cart.freeShippingRemaining}{" "}
                  <strong>{formatPrice(remaining, locale, symAr, symEn)}</strong>{" "}
                  {t.cart.freeShippingMore}
                </span>
              )}
            </div>
            <div className="h-1.5 bg-[#DFD5C0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gold-gradient transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
        {cart.length > 0 && freeThreshold <= 0 && (
          <div className="px-6 py-3 bg-[#EFE8DA] border-b border-[#E3D9C6] flex items-center gap-2 text-xs font-medium text-stone-800">
            <Truck className="w-4 h-4 text-[#9E781F] shrink-0" />
            <span>
              {locale === "ar" ? "سعر التوصيل:" : "Delivery fee:"}{" "}
              <strong>{formatPrice(shippingFee, locale, symAr, symEn)}</strong>
            </span>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-16 h-16 rounded-full bg-[#EAE2D2] border border-[#D4AF37]/30 flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#9E781F]" />
              </div>
              <p className="text-base font-bold text-stone-900">{t.cart.empty}</p>
              <p className="text-sm text-stone-500 mt-1 max-w-xs">{t.cart.emptySub}</p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#09090B] text-[#F3DC8A] border border-[#D4AF37]/40 text-sm font-bold hover:bg-black"
              >
                {t.cart.continueShopping}
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color.hex}`}
                className="flex gap-4 bg-white p-3.5 rounded-2xl border border-[#E3D9C6]"
              >
                <img
                  src={item.image_url}
                  alt={locale === "ar" ? item.name_ar : item.name_en}
                  className="w-20 h-24 object-cover rounded-xl bg-stone-100 shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {item.shop_name_ar && (
                          <div className="text-[11px] font-bold text-[#9E781F] mb-0.5">
                            {locale === "ar" ? item.shop_name_ar : item.shop_name_en}
                          </div>
                        )}
                        <h3 className="text-sm font-bold text-stone-900 line-clamp-2">
                          {locale === "ar" ? item.name_ar : item.name_en}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.productId, item.size, item.color.hex)
                        }
                        className="text-stone-400 hover:text-red-600 p-1"
                        aria-label={t.cart.remove}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-stone-500">
                      <span className="px-2 py-0.5 rounded bg-[#FAF8F4] border border-[#E3D9C6] font-medium text-stone-700">
                        {item.size}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="w-3 h-3 rounded-full border border-stone-300"
                          style={{ backgroundColor: item.color.hex }}
                        />
                        {locale === "ar" ? item.color.name_ar : item.color.name_en}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#E3D9C6] rounded-full bg-[#FAF8F4]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(item.productId, item.size, item.color.hex, -1)
                        }
                        className="p-1.5 text-stone-700 hover:text-stone-950"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-stone-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQty(item.productId, item.size, item.color.hex, 1)
                        }
                        className="p-1.5 text-stone-700 hover:text-stone-950"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-stone-900">
                      {formatPrice(item.price * item.quantity, locale, symAr, symEn)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E3D9C6] space-y-3">
            <div className="flex justify-between text-sm text-stone-600">
              <span>{t.cart.subtotal}</span>
              <span className="font-semibold text-stone-900">
                {formatPrice(cartSubtotal, locale, symAr, symEn)}
              </span>
            </div>
            <div className="flex justify-between text-sm text-stone-600">
              <span>{t.cart.shipping}</span>
              <span className={shippingFee === 0 ? "text-[#1B6B4D] font-bold" : "font-semibold text-stone-900"}>
                {shippingFee === 0
                  ? t.cart.free
                  : formatPrice(shippingFee, locale, symAr, symEn)}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="mt-2 w-full flex items-center justify-center py-3.5 px-6 rounded-full bg-gold-gradient text-stone-950 text-sm font-bold shadow-[0_6px_20px_rgba(212,175,55,0.28)] transition-transform hover:scale-[1.01]"
            >
              {t.cart.checkout}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
