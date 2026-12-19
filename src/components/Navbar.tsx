"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  User as UserIcon,
  Heart,
  Globe,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/i18n";

export function Navbar() {
  const { locale, toggleLocale, t, user, cartCount, setCartOpen, wishlist, settings } =
    useStore();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/#shops", label: t.nav.shops },
    { href: "/?category=women_clothing#catalog", label: t.nav.women_clothing },
    { href: "/?category=men_clothing#catalog", label: t.nav.men_clothing },
    { href: "/?category=kids_clothing#catalog", label: t.nav.kids_clothing },
    { href: "/?category=perfumes#catalog", label: t.nav.perfumes },
  ];

  const supportPhone = settings?.support_phone || "0566802016";

  const freeShippingText = settings
    ? settings.free_shipping_threshold > 0
      ? `${t.hero.shippingBanner} ${formatPrice(
          settings.free_shipping_threshold,
          locale,
          settings.currency_symbol_ar,
          settings.currency_symbol_en
        )}`
      : locale === "ar"
      ? `سعر التوصيل: ${formatPrice(
          settings.shipping_fee,
          locale,
          settings.currency_symbol_ar,
          settings.currency_symbol_en
        )} • اتصال مباشر: ${supportPhone} • واتساب: +970595854867`
      : `Delivery: ${formatPrice(
          settings.shipping_fee,
          locale,
          settings.currency_symbol_ar,
          settings.currency_symbol_en
        )} • Call: ${supportPhone} • WhatsApp: +970595854867`
    : "";

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200/80">
      {freeShippingText && (
        <div className="bg-stone-900 text-stone-100 text-xs py-2 px-4 text-center tracking-wide">
          {freeShippingText}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 -ms-2 text-stone-700 hover:text-stone-950"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <img
            src="/images/gold-store-logo.jpg"
            alt="Gold Store Logo"
            className="w-11 h-11 rounded-xl object-cover bg-black border border-[#C29B72]/50 shadow-xs shrink-0"
          />
          <div className="flex flex-col leading-none">
            <span className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 font-serif-display">
              {locale === "ar"
                ? settings?.store_name_ar || t.brand
                : settings?.store_name_en || t.brand}
            </span>
            <span className="text-[10px] tracking-[0.22em] text-[#9A7B56] font-semibold uppercase mt-0.5">
              {t.brandSub}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-[#9A7B56] ${
                pathname === link.href ? "text-stone-950" : "text-stone-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-colors"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "EN" : "عربي"}</span>
          </button>

          {/* Admin Link */}
          <Link
            href="/admin"
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              pathname === "/admin"
                ? "bg-stone-900 text-white"
                : "bg-stone-200/70 text-stone-800 hover:bg-stone-900 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t.nav.admin}</span>
          </Link>

          {/* Wishlist / Account */}
          <Link
            href="/account?tab=wishlist"
            className="relative p-2 text-stone-700 hover:text-stone-950 transition-colors"
            aria-label={t.account.wishlist}
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-0.5 end-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#9A7B56] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/account"
            className={`inline-flex items-center gap-1.5 p-2 rounded-full transition-colors ${
              pathname === "/account"
                ? "text-[#9A7B56]"
                : "text-stone-700 hover:text-stone-950"
            }`}
            aria-label={t.nav.account}
          >
            <UserIcon className="w-5 h-5" />
            {user && (
              <span className="hidden md:inline text-xs font-medium max-w-[90px] truncate">
                {user.name.split(" ")[0]}
              </span>
            )}
          </Link>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-2 bg-stone-900 text-white px-3.5 py-2 rounded-full text-xs font-semibold hover:bg-stone-800 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#C29B72] text-stone-950 text-[11px] font-bold flex items-center justify-center">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-stone-700 hover:text-[#9A7B56]"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 py-2 text-sm font-semibold text-stone-900 border-t border-stone-100 mt-2 pt-3"
          >
            <ShieldCheck className="w-4 h-4 text-[#9A7B56]" />
            <span>{t.nav.admin}</span>
          </Link>
        </div>
      )}
    </header>
  );
}
