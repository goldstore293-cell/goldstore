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
  PhoneCall,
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

  const deliveryLabel = settings
    ? settings.free_shipping_threshold > 0
      ? `${t.hero.shippingBanner} ${formatPrice(
          settings.free_shipping_threshold,
          locale,
          settings.currency_symbol_ar,
          settings.currency_symbol_en
        )}`
      : locale === "ar"
      ? `سعر التوصيل الثابت: ${formatPrice(
          settings.shipping_fee,
          locale,
          settings.currency_symbol_ar,
          settings.currency_symbol_en
        )}`
      : `Flat-Rate Delivery: ${formatPrice(
          settings.shipping_fee,
          locale,
          settings.currency_symbol_ar,
          settings.currency_symbol_en
        )}`
    : "";

  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-b border-[#D4AF37]/25 shadow-[0_6px_30px_rgba(0,0,0,0.35)]">
      {/* Top announcement bar */}
      {deliveryLabel && (
        <div className="bg-black border-b border-[#D4AF37]/15 text-[#E8D5A3] text-[11px] sm:text-xs py-1.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
            <span className="font-medium tracking-wide">{deliveryLabel}</span>
            <span className="hidden sm:inline text-[#D4AF37]/40">|</span>
            <a
              href={`tel:${supportPhone}`}
              className="inline-flex items-center gap-1 font-mono font-semibold text-[#F3DC8A] hover:underline"
              dir="ltr"
            >
              <PhoneCall className="w-3 h-3" />
              {supportPhone}
            </a>
            <span className="hidden sm:inline text-[#D4AF37]/40">|</span>
            <a
              href="https://wa.me/970595854867"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono font-semibold text-[#7AD3A8] hover:underline"
              dir="ltr"
            >
              WhatsApp: +970595854867
            </a>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 -ms-2 text-[#E8D5A3] hover:text-white transition-colors"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Separated Emblem + Brand Wordmark */}
        <Link href="/" className="flex items-center gap-3.5 group shrink-0">
          <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-black border border-[#D4AF37]/50 ring-1 ring-[#D4AF37]/20 shadow-[0_0_20px_rgba(212,175,55,0.18)] overflow-hidden shrink-0 transition-transform duration-300 group-hover:scale-105 flex items-center justify-center">
            <img
              src="/images/gold-store-emblem-dark.jpg"
              alt="Gold Store Emblem"
              className="w-full h-full object-contain scale-105"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span
              className="text-xl sm:text-2xl font-bold tracking-wide font-serif-display text-gold-gradient"
              dir="ltr"
            >
              {locale === "ar"
                ? settings?.store_name_ar || t.brand
                : settings?.store_name_en || t.brand}
            </span>
            <span className="flex items-center gap-1.5 mt-1">
              <span className="h-px w-4 bg-[#D4AF37]/60" />
              <span className="text-[10px] sm:text-[11px] tracking-[0.18em] text-[#D8C79D] font-semibold">
                {t.brandSub}
              </span>
              <span className="h-px w-4 bg-[#D4AF37]/60" />
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-[#E9CF7C] whitespace-nowrap ${
                  active ? "text-[#E9CF7C]" : "text-stone-300"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Language Switcher */}
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#D4AF37]/35 bg-[#141417] text-xs font-semibold text-[#E8D5A3] hover:border-[#D4AF37] hover:text-white transition-colors"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{locale === "ar" ? "EN" : "عربي"}</span>
          </button>

          {/* Admin Link */}
          <Link
            href="/admin"
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              pathname === "/admin"
                ? "bg-[#D4AF37] text-stone-950 border-[#D4AF37]"
                : "bg-[#141417] text-stone-200 border-[#D4AF37]/25 hover:border-[#D4AF37]/70 hover:text-[#F3DC8A]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t.nav.admin}</span>
          </Link>

          {/* Wishlist */}
          <Link
            href="/account?tab=wishlist"
            className="relative p-2 text-stone-300 hover:text-[#E9CF7C] transition-colors"
            aria-label={t.account.wishlist}
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-0.5 end-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D4AF37] text-stone-950 text-[10px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Account */}
          <Link
            href="/account"
            className={`inline-flex items-center gap-1.5 p-2 rounded-full transition-colors ${
              pathname === "/account"
                ? "text-[#E9CF7C]"
                : "text-stone-300 hover:text-[#E9CF7C]"
            }`}
            aria-label={t.nav.account}
          >
            <UserIcon className="w-5 h-5" />
            {user && (
              <span className="hidden md:inline text-xs font-medium max-w-[85px] truncate">
                {user.name.split(" ")[0]}
              </span>
            )}
          </Link>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-2 bg-gold-gradient text-stone-950 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold shadow-[0_4px_18px_rgba(212,175,55,0.28)] transition-transform hover:scale-[1.03]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-stone-950 text-[#F3DC8A] text-[11px] font-bold flex items-center justify-center">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#D4AF37]/20 bg-[#0E0E11] px-4 py-4 space-y-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-3 rounded-xl text-sm font-medium text-stone-200 hover:bg-white/5 hover:text-[#E9CF7C] transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold text-[#E9CF7C] border-t border-white/10 mt-2 pt-3"
          >
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.nav.admin}</span>
          </Link>
        </div>
      )}
    </header>
  );
}
