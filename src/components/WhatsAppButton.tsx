"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function WhatsAppButton() {
  const { locale } = useStore();
  const whatsappDisplay = "+970595854867";
  const whatsappDigits = "970595854867";

  const text =
    locale === "ar"
      ? "مرحباً Gold Store، لدي استفسار بخصوص طلب من الموقع."
      : "Hello Gold Store, I have a question regarding an order on the website.";

  const href = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="fixed bottom-20 md:bottom-6 end-4 md:end-6 z-40 inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-3.5 py-2.5 md:px-4 md:py-3 rounded-full shadow-xl transition-transform hover:scale-105"
    >
      <MessageCircle className="w-5 h-5 fill-current shrink-0" />
      <span className="text-xs font-bold whitespace-nowrap" dir="ltr">
        {locale === "ar" ? `واتساب: ${whatsappDisplay}` : `WhatsApp: ${whatsappDisplay}`}
      </span>
    </a>
  );
}
