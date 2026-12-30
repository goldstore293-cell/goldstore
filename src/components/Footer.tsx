"use client";

import React from "react";
import Link from "next/link";
import { PhoneCall, Mail } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { locale, t, settings } = useStore();
  const supportPhone = settings?.support_phone || "0566802016";

  return (
    <footer className="bg-[#09090B] text-stone-300 border-t border-[#D4AF37]/25 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          {/* Separated Emblem + Wordmark */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-black border border-[#D4AF37]/55 ring-1 ring-[#D4AF37]/20 shadow-[0_0_24px_rgba(212,175,55,0.18)] overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src="/images/gold-store-emblem-dark.jpg"
                alt="Gold Store Emblem"
                className="w-full h-full object-contain scale-105"
              />
            </div>
            <div>
              <div
                className="text-2xl font-bold font-serif-display text-gold-gradient leading-none"
                dir="ltr"
              >
                {locale === "ar"
                  ? settings?.store_name_ar || t.brand
                  : settings?.store_name_en || t.brand}
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="h-px w-5 bg-[#D4AF37]/60" />
                <span className="text-xs text-[#D8C79D] tracking-[0.16em] font-semibold">
                  {t.brandSub}
                </span>
                <span className="h-px w-5 bg-[#D4AF37]/60" />
              </div>
            </div>
          </div>

          <p className="text-sm text-stone-400 mt-4 max-w-md leading-relaxed">
            {locale === "ar"
              ? "منصة Gold Store (المتجر الذهبي) تجمع لك أفضل محلات الملابس النسائية والرجالية والأطفال والأحذية والحقائب والعطور في مكان واحد — اطلب مباشرة من المحل الذي تختاره بدفع آمن وتوصيل سريع."
              : "Gold Store brings together the finest local clothing, footwear, bags, and perfume boutiques in one luxury destination — order directly with secure online payment."}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs">
            <a
              href={`tel:${supportPhone}`}
              className="inline-flex items-center gap-1.5 font-mono font-bold text-[#E9CF7C] hover:underline"
              dir="ltr"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              {supportPhone}
            </a>
            <a
              href="https://wa.me/970595854867"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono font-bold text-[#7AD3A8] hover:underline"
              dir="ltr"
            >
              WhatsApp: +970595854867
            </a>
            <a
              href="mailto:goldstore293@gmail.com"
              className="inline-flex items-center gap-1.5 font-mono text-stone-400 hover:text-stone-200 transition-colors"
              dir="ltr"
            >
              <Mail className="w-3.5 h-3.5 text-[#D4AF37]/80" />
              goldstore293@gmail.com
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-[#E9CF7C] mb-4 tracking-wide">
            {locale === "ar" ? "روابط سريعة" : "Quick Links"}
          </h4>
          <ul className="space-y-2.5 text-sm text-stone-400">
            <li>
              <Link href="/" className="hover:text-[#F3DC8A] transition-colors">
                {t.nav.home}
              </Link>
            </li>
            <li>
              <Link href="/#shops" className="hover:text-[#F3DC8A] transition-colors">
                {t.nav.shops}
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-[#F3DC8A] transition-colors">
                {t.nav.checkout}
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-[#F3DC8A] transition-colors">
                {t.nav.account}
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#F3DC8A] transition-colors">
                {t.nav.admin}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-[#E9CF7C] mb-4 tracking-wide">
            {locale === "ar" ? "وسائل الدفع المعتمدة" : "Accepted Payments"}
          </h4>
          <div className="flex flex-wrap gap-2">
            {[
              "PalPay",
              "Jawwal Pay",
              locale === "ar" ? "تحويل بنكي" : "Bank Transfer",
            ].map((pm) => (
              <span
                key={pm}
                className="px-3 py-1.5 rounded-lg bg-[#141417] border border-[#D4AF37]/25 text-xs font-semibold text-[#E8D5A3]"
              >
                {pm}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-stone-500 mt-4 leading-relaxed">
            {locale === "ar"
              ? "العملة المعتمدة: الشيكل الإسرائيلي (₪) • سعر التوصيل الثابت: 20 ₪"
              : "Currency: ILS (₪) • Flat-rate delivery: ₪20"}
          </p>
        </div>
      </div>

      <div className="border-t border-[#D4AF37]/15 py-5 px-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()}{" "}
        <span className="text-[#D4AF37]/90 font-semibold">{t.brand}</span> ({t.brandSub}).{" "}
        {locale === "ar" ? "جميع الحقوق محفوظة." : "All rights reserved."}
      </div>
    </footer>
  );
}
