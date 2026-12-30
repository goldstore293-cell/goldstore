"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";

export function WhatsAppButton() {
  const { locale } = useStore();
  const pathname = usePathname();
  const whatsappDisplay = "+970595854867";
  const whatsappDigits = "970595854867";
  const isCheckout = pathname === "/checkout";

  const text =
    locale === "ar"
      ? "مرحباً Gold Store (المتجر الذهبي)، لدي استفسار بخصوص طلب من الموقع."
      : "Hello Gold Store, I have a question regarding an order on the website.";

  const href = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}`;

  const positionClass = isCheckout
    ? "hidden md:inline-flex md:fixed md:bottom-6 md:start-6 z-40"
    : "fixed bottom-20 md:bottom-6 end-4 md:end-6 z-40 inline-flex";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className={`${positionClass} group items-center gap-2.5 bg-gradient-to-l from-[#14533C] via-[#1B6B4D] to-[#14533C] hover:from-[#186347] hover:to-[#186347] text-[#FAF8F2] px-3.5 py-2.5 md:px-4 md:py-3 rounded-full border border-[#D4AF37]/65 shadow-[0_8px_28px_rgba(0,0,0,0.4)] ring-1 ring-[#1B6B4D]/40 transition-all duration-300 hover:scale-[1.04] hover:border-[#E9CF7C]`}
    >
      <span className="w-7 h-7 rounded-full bg-[#FAF8F2]/12 border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-[#A6E8C6] group-hover:fill-[#F3DC8A] transition-colors"
          aria-hidden="true"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.86 9.86 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.65.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.09.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.28 2.3 1.42.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.69-.17 1.37z" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight text-start">
        <span className="text-[10px] font-semibold text-[#D9F2E4] tracking-wide">
          {locale === "ar" ? "خدمة واتساب" : "WhatsApp"}
        </span>
        <span className="text-xs font-mono font-bold text-white whitespace-nowrap" dir="ltr">
          {whatsappDisplay}
        </span>
      </span>
    </a>
  );
}
