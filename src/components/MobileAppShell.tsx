"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Store,
  ShoppingBag,
  User as UserIcon,
  Download,
  X,
  Share,
  PlusSquare,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function MobileAppShell() {
  const { locale, t, cartCount, setCartOpen } = useStore();
  const pathname = usePathname();

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      Boolean((window.navigator as any).standalone);
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDevice);

    const dismissed = sessionStorage.getItem("goldstore_install_dismissed");
    if (dismissed) setBannerDismissed(true);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setBannerDismissed(true);
      }
    } else {
      setShowIosGuide(true);
    }
  };

  const dismissBanner = () => {
    setBannerDismissed(true);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("goldstore_install_dismissed", "1");
    }
  };

  return (
    <>
      {/* Install App Banner (mobile browsers when not yet installed) */}
      {!isStandalone && !bannerDismissed && (deferredPrompt || isIos) && (
        <div className="md:hidden fixed top-24 inset-x-3 z-40 bg-[#09090B] text-white rounded-2xl p-3.5 shadow-2xl border border-[#D4AF37]/45 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-black border border-[#D4AF37]/50 overflow-hidden shrink-0 flex items-center justify-center">
            <img
              src="/images/gold-store-emblem-dark.jpg"
              alt="Gold Store"
              className="w-full h-full object-contain scale-105"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-[#F3DC8A] truncate">
              {locale === "ar" ? "تطبيق Gold Store على جوالك" : "Gold Store Mobile App"}
            </div>
            <div className="text-[11px] text-stone-300 truncate">
              {locale === "ar"
                ? "ثبّت التطبيق لتصفح أسرع على أندرويد وآيفون"
                : "Install for a fast native app experience"}
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gold-gradient text-stone-950 text-xs font-bold shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {locale === "ar" ? "تثبيت" : "Install"}
          </button>
          <button
            type="button"
            onClick={dismissBanner}
            className="p-1 text-stone-400 hover:text-white"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* iPhone / Mobile Install Instructions Modal */}
      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setShowIosGuide(false)}
          />
          <div className="relative z-10 bg-[#121215] text-stone-100 border border-[#D4AF37]/35 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black border border-[#D4AF37]/50 overflow-hidden shrink-0">
                  <img
                    src="/images/gold-store-emblem-dark.jpg"
                    alt="Gold Store"
                    className="w-full h-full object-contain scale-105"
                  />
                </div>
                <h3 className="text-base font-bold text-[#F3DC8A]">
                  {locale === "ar"
                    ? "تثبيت تطبيق Gold Store"
                    : "Install Gold Store App"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-stone-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-stone-200">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
                <Share className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  {locale === "ar"
                    ? "على آيفون (Safari): اضغط على زر المشاركة في أسفل الشاشة."
                    : "On iPhone (Safari): Tap the Share button at the bottom of your screen."}
                </span>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
                <PlusSquare className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  {locale === "ar"
                    ? 'اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen) ثم اضغط "إضافة".'
                    : 'Select "Add to Home Screen" and tap "Add".'}
                </span>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
                <Download className="w-4 h-4 text-[#7AD3A8] shrink-0 mt-0.5" />
                <span>
                  {locale === "ar"
                    ? 'على أندرويد (Chrome): اضغط القائمة (⋮) ثم اختر "تثبيت التطبيق" (Install App).'
                    : 'On Android (Chrome): Tap menu (⋮) and choose "Install App".'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2.5 rounded-full bg-gold-gradient text-stone-950 text-xs font-bold"
            >
              {locale === "ar" ? "فهمت" : "Got it"}
            </button>
          </div>
        </div>
      )}

      {/* Native-style Obsidian & Gold Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-t border-[#D4AF37]/25 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(0,0,0,0.45)]"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
              pathname === "/" ? "text-[#E9CF7C]" : "text-stone-400"
            }`}
          >
            <Home className="w-5 h-5" />
            <span>{t.nav.home}</span>
          </Link>

          <Link
            href="/#shops"
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-stone-400 hover:text-[#E9CF7C]"
          >
            <Store className="w-5 h-5" />
            <span>{t.nav.shops}</span>
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-stone-200"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 text-[#E9CF7C]" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -end-2 min-w-[16px] h-4 px-1 rounded-full bg-[#D4AF37] text-stone-950 text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span>{t.nav.cart}</span>
          </button>

          <Link
            href="/account"
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
              pathname === "/account" ? "text-[#E9CF7C]" : "text-stone-400"
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span>{t.nav.account}</span>
          </Link>

          {!isStandalone ? (
            <button
              type="button"
              onClick={handleInstallClick}
              className="flex flex-col items-center justify-center gap-1 text-[10px] font-bold text-[#E9CF7C]"
            >
              <Download className="w-5 h-5" />
              <span>{locale === "ar" ? "التطبيق" : "App"}</span>
            </button>
          ) : (
            <Link
              href="/admin"
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
                pathname === "/admin" ? "text-[#E9CF7C]" : "text-stone-400"
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span>{t.nav.admin}</span>
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
