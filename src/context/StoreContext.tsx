"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartItem, Locale, PaymentSettings, User } from "@/lib/types";
import { translations } from "@/lib/i18n";

interface StoreContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  t: (typeof translations)["ar"];
  user: User | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem) => void;
  updateQty: (productId: number, size: string, colorHex: string, delta: number) => void;
  removeFromCart: (productId: number, size: string, colorHex: string) => void;
  clearCart: () => void;
  wishlist: number[];
  toggleWishlist: (productId: number) => Promise<void>;
  settings: PaymentSettings | null;
  refreshSettings: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ar");
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") {
      localStorage.setItem("noora_locale", l);
      document.documentElement.lang = l;
      document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "ar" ? "en" : "ar");
  }, [locale, setLocale]);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/payment-settings", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings);
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshWishlist = useCallback(async (loggedIn: boolean) => {
    if (loggedIn) {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setWishlist(data.productIds || []);
          return;
        }
      } catch {
        // ignore
      }
    }
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("noora_wishlist");
        if (raw) setWishlist(JSON.parse(raw));
      } catch {
        // ignore
      }
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        await refreshWishlist(Boolean(data.user));
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLocale = localStorage.getItem("noora_locale") as Locale | null;
      const initialLocale = savedLocale === "en" ? "en" : "ar";
      setLocaleState(initialLocale);
      document.documentElement.lang = initialLocale;
      document.documentElement.dir = initialLocale === "ar" ? "rtl" : "ltr";

      try {
        const savedCart = localStorage.getItem("noora_cart");
        if (savedCart) setCart(JSON.parse(savedCart));
      } catch {
        // ignore
      }
    }
    refreshUser();
    refreshSettings();
  }, [refreshUser, refreshSettings]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("noora_cart", JSON.stringify(cart));
    }
  }, [cart]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlist([]);
    showToast(locale === "ar" ? "تم تسجيل الخروج" : "Signed out");
  }, [locale, showToast]);

  const addToCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) =>
            i.productId === item.productId &&
            i.size === item.size &&
            i.color.hex === item.color.hex
        );
        if (idx > -1) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + item.quantity,
          };
          return updated;
        }
        return [...prev, item];
      });
      showToast(translations[locale].product.addedToCart);
    },
    [locale, showToast]
  );

  const updateQty = useCallback(
    (productId: number, size: string, colorHex: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((i) =>
            i.productId === productId && i.size === size && i.color.hex === colorHex
              ? { ...i, quantity: i.quantity + delta }
              : i
          )
          .filter((i) => i.quantity > 0)
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: number, size: string, colorHex: string) => {
      setCart((prev) =>
        prev.filter(
          (i) =>
            !(i.productId === productId && i.size === size && i.color.hex === colorHex)
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: number) => {
      const exists = wishlist.includes(productId);
      const next = exists
        ? wishlist.filter((id) => id !== productId)
        : [...wishlist, productId];
      setWishlist(next);

      if (user) {
        await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
      } else if (typeof window !== "undefined") {
        localStorage.setItem("noora_wishlist", JSON.stringify(next));
      }

      showToast(
        exists
          ? translations[locale].product.wishlistRemoved
          : translations[locale].product.wishlistAdded
      );
    },
    [wishlist, user, locale, showToast]
  );

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        t: translations[locale],
        user,
        authLoading,
        refreshUser,
        logout,
        cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        settings,
        refreshSettings,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-[#09090B] text-[#F3DC8A] border border-[#D4AF37]/45 px-5 py-3 rounded-full shadow-2xl text-sm font-semibold tracking-wide animate-fade-in">
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
