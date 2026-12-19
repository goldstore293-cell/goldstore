"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function WhatsAppButton() {
  const { locale, settings } = useStore();
  const rawPhone = (settings?.palpay_account || "0595854867").replace(/\D/g, "");
  const intlPhone = rawPhone.startsWith("0")
    ? `970${rawPhone.slice(1)}`
    : rawPhone;

  const text =
    locale === "ar"
      ? "مرحباً Gold Store، أود الاستفسار عن طلبات الجملة لأصحاب المحلات التجارية."
      : "Hello Gold Store, I would like to inquire about wholesale orders for my retail shop.";

  const href = `https://wa.me/${intlPhone}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="fixed bottom-6 end-6 z-40 inline-flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-4 py-3 rounded-full shadow-xl transition-transform hover:scale-105"
    >
      <MessageCircle className="w-5 h-5 fill-current" />
      <span className="hidden sm:inline text-xs font-bold">
        {locale === "ar" ? "تواصل واتساب للجملة" : "Wholesale WhatsApp"}
      </span>
    </a>
  );
}
