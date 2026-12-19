"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { locale, t, settings } = useStore();

  return (
    <footer className="bg-stone-950 text-stone-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3.5">
            <img
              src="/images/gold-store-logo.jpg"
              alt="Gold Store Logo"
              className="w-14 h-14 rounded-2xl object-cover bg-black border border-[#C29B72]/40 shrink-0"
            />
            <div>
              <div className="text-2xl font-bold text-white font-serif-display">
                {locale === "ar"
                  ? settings?.store_name_ar || t.brand
                  : settings?.store_name_en || t.brand}
              </div>
              <div className="text-xs text-[#D8B48A] tracking-widest uppercase">
                {t.brandSub}
              </div>
            </div>
          </div>
          <p className="text-sm text-stone-400 mt-3 max-w-md leading-relaxed">
            {locale === "ar"
              ? "منصة Gold Store تجمع لك أفضل محلات الملابس النسائية والرجالية والأطفال والأحذية والحقائب والعطور في مكان واحد — اطلب مباشرة من المحل الذي تختاره بدفع آمن وتوصيل سريع."
              : "Gold Store brings together the best local clothing, footwear, bags, and perfume shops in one place — order directly from your chosen store with secure online payment."}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-stone-300">
            <a
              href={`tel:${settings?.support_phone || "0566802016"}`}
              className="inline-flex items-center gap-1.5 font-mono font-bold text-[#D8B48A] hover:underline"
              dir="ltr"
            >
              📞 {locale === "ar" ? "اتصال:" : "Call:"} {settings?.support_phone || "0566802016"}
            </a>
            <a
              href="https://wa.me/970595854867"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-400 hover:underline"
              dir="ltr"
            >
              💬 {locale === "ar" ? "واتساب:" : "WhatsApp:"} +970595854867
            </a>
            <span className="font-mono text-stone-400" dir="ltr">
              goldstore293@gmail.com
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">
            {locale === "ar" ? "روابط سريعة" : "Quick Links"}
          </h4>
          <ul className="space-y-2.5 text-sm text-stone-400">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                {t.nav.home}
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-white transition-colors">
                {t.nav.checkout}
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-white transition-colors">
                {t.nav.account}
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-white transition-colors">
                {t.nav.admin}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">
            {locale === "ar" ? "وسائل الدفع المعتمدة" : "Accepted Payments"}
          </h4>
          <div className="flex flex-wrap gap-2">
            {[
              "PalPay",
              "Jawwal Pay",
              locale === "ar" ? "تحويل بنكي" : "Bank Transfer",
            ].map(
              (pm) => (
                <span
                  key={pm}
                  className="px-2.5 py-1 rounded-md bg-stone-900 border border-stone-800 text-xs text-stone-300"
                >
                  {pm}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-stone-800 py-5 px-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} {t.brand} ({t.brandSub}).{" "}
        {locale === "ar" ? "جميع الحقوق محفوظة." : "All rights reserved."}
      </div>
    </footer>
  );
}
