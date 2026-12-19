"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  User as UserIcon,
  Package,
  Heart,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/i18n";
import type { Order, Product } from "@/lib/types";

const ORDER_STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"] as const;

function AccountContent() {
  const {
    locale,
    t,
    user,
    authLoading,
    refreshUser,
    logout,
    wishlist,
    toggleWishlist,
    addToCart,
    settings,
    showToast,
  } = useStore();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [activeTab, setActiveTab] = useState<"profile" | "orders" | "wishlist">(
    initialTab === "orders"
      ? "orders"
      : initialTab === "wishlist"
      ? "wishlist"
      : "profile"
  );

  // Auth form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Profile form
  const [pName, setPName] = useState("");
  const [pPhone, setPPhone] = useState("");
  const [pCity, setPCity] = useState("");
  const [pAddress, setPAddress] = useState("");

  // Orders & Wishlist products
  const [orders, setOrders] = useState<Order[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (user) {
      setPName(user.name);
      setPPhone(user.phone);
      setPCity(user.city);
      setPAddress(user.address);
      fetch("/api/orders", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { orders: [] }))
        .then((d) => setOrders(d.orders || []));
    }
  }, [user]);

  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => setAllProducts(d.products || []));
  }, []);

  const symAr = settings?.currency_symbol_ar || "₪";
  const symEn = settings?.currency_symbol_en || "₪";

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);
    try {
      const endpoint =
        authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        authMode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed");
      } else {
        await refreshUser();
        showToast(locale === "ar" ? "مرحباً بك!" : "Welcome!");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setAuthError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPassword }),
      });
      if (res.ok) {
        await refreshUser();
        showToast(locale === "ar" ? "تم تسجيل الدخول بنجاح" : "Signed in!");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: pName,
        phone: pPhone,
        city: pCity,
        address: pAddress,
      }),
    });
    if (res.ok) {
      await refreshUser();
      showToast(t.account.profileSaved);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-stone-500 text-sm">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-stone-200 p-7 sm:p-8 shadow-xs">
          <div className="flex rounded-full bg-stone-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className={`flex-1 py-2 rounded-full text-xs font-bold transition-colors ${
                authMode === "login"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {t.account.login}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("register")}
              className={`flex-1 py-2 rounded-full text-xs font-bold transition-colors ${
                authMode === "register"
                  ? "bg-stone-900 text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {t.account.register}
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {t.checkout.fullName}
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.email}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.account.password}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
              />
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-stone-900 text-white text-sm font-bold hover:bg-stone-800 disabled:opacity-50"
            >
              {authMode === "login" ? t.account.login : t.account.register}
            </button>
          </form>

          {/* Demo Accounts */}
          <div className="mt-7 pt-6 border-t border-stone-200">
            <div className="text-xs font-semibold text-stone-500 text-center mb-3">
              {t.account.demoAccounts}
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => quickDemoLogin("customer@goldstore.ps", "User123!")}
                className="w-full py-2.5 px-4 rounded-xl border border-stone-200 hover:border-stone-900 text-xs font-semibold text-stone-800 transition-colors"
              >
                {t.account.demoCustomer} (customer@goldstore.ps)
              </button>
              <button
                type="button"
                onClick={() => quickDemoLogin("goldstore293@gmail.com", "Admin123!")}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FAF8F5] border border-[#C29B72]/50 hover:border-[#9A7B56] text-xs font-semibold text-stone-900 transition-colors"
              >
                {t.account.demoAdmin} (goldstore293@gmail.com)
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const wishedProducts = allProducts.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-stone-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">{user.name}</h1>
          <p className="text-sm text-stone-500">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#9A7B56] text-white text-xs font-bold hover:opacity-95"
            >
              <ShieldCheck className="w-4 h-4" />
              {t.nav.admin}
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            <LogOut className="w-4 h-4" />
            {t.account.logout}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: "profile" as const, icon: UserIcon, label: t.account.profile },
          {
            id: "orders" as const,
            icon: Package,
            label: `${t.account.orders} (${orders.length})`,
          },
          {
            id: "wishlist" as const,
            icon: Heart,
            label: `${t.account.wishlist} (${wishedProducts.length})`,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-stone-900 text-white"
                  : "bg-white text-stone-700 border border-stone-200 hover:border-stone-400"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 max-w-2xl space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.fullName}
              </label>
              <input
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.phone}
              </label>
              <input
                value={pPhone}
                onChange={(e) => setPPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.city}
              </label>
              <input
                value={pCity}
                onChange={(e) => setPCity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.address}
              </label>
              <input
                value={pAddress}
                onChange={(e) => setPAddress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800"
          >
            {t.account.saveProfile}
          </button>
        </form>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 text-sm">
              {t.account.noOrders}
            </div>
          ) : (
            orders.map((order) => {
              const stepIdx = ORDER_STEPS.indexOf(
                order.order_status as (typeof ORDER_STEPS)[number]
              );
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                    <div>
                      <span className="font-mono font-bold text-stone-900">
                        {order.order_number}
                      </span>
                      <span className="text-xs text-stone-500 ms-3">
                        {new Date(order.created_at).toLocaleDateString(
                          locale === "ar" ? "ar-SA" : "en-US"
                        )}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-800 text-xs font-semibold">
                        {t.orderStatus[order.order_status]}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                        {t.paymentStatus[order.payment_status]}
                      </span>
                    </div>
                  </div>

                  {/* Progress Tracker */}
                  {order.order_status !== "cancelled" && (
                    <div className="grid grid-cols-5 gap-1.5 py-2">
                      {ORDER_STEPS.map((st, idx) => (
                        <div key={st} className="text-center">
                          <div
                            className={`h-1.5 rounded-full mb-1.5 ${
                              idx <= stepIdx ? "bg-[#9A7B56]" : "bg-stone-200"
                            }`}
                          />
                          <span className="text-[10px] sm:text-xs text-stone-600 font-medium">
                            {t.orderStatus[st]}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Items */}
                  <div className="space-y-2.5">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 text-sm"
                      >
                        <img
                          src={item.product_image}
                          alt={locale === "ar" ? item.product_name_ar : item.product_name_en}
                          className="w-12 h-14 rounded-lg object-cover bg-stone-100"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-stone-900 truncate">
                            {locale === "ar" ? item.product_name_ar : item.product_name_en}
                          </div>
                          <div className="text-xs text-stone-500">
                            {item.size} • {locale === "ar" ? item.color_ar : item.color_en} ×{" "}
                            {item.quantity}
                          </div>
                        </div>
                        <div className="font-bold text-stone-900">
                          {formatPrice(item.unit_price * item.quantity, locale, symAr, symEn)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex flex-wrap justify-between items-center text-xs sm:text-sm text-stone-600 gap-2">
                    <div>
                      {t.paymentMethodLabel[order.payment_method]} •{" "}
                      <span className="font-mono">{order.payment_reference}</span>
                    </div>
                    <div className="text-base font-bold text-stone-900">
                      {t.cart.total}: {formatPrice(order.total, locale, symAr, symEn)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Wishlist Tab */}
      {activeTab === "wishlist" && (
        <div>
          {wishedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 text-sm">
              {t.account.noWishlist}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {wishedProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-stone-200 overflow-hidden flex flex-col"
                >
                  <img
                    src={p.image_url}
                    alt={locale === "ar" ? p.name_ar : p.name_en}
                    className="aspect-[4/3] object-cover bg-stone-100"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-stone-900">
                        {locale === "ar" ? p.name_ar : p.name_en}
                      </h3>
                      <div className="text-sm font-bold text-stone-900 mt-1">
                        {formatPrice(p.price, locale, symAr, symEn)}
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            productId: p.id,
                            shopId: p.shop_id,
                            shop_name_ar: p.shop_name_ar,
                            shop_name_en: p.shop_name_en,
                            name_ar: p.name_ar,
                            name_en: p.name_en,
                            price: p.price,
                            image_url: p.image_url,
                            size: p.sizes[0] || "M",
                            color: p.colors[0] || {
                              name_ar: "افتراضي",
                              name_en: "Default",
                              hex: "#1B1B1D",
                            },
                            quantity: 1,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {t.product.addToCart}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p.id)}
                        className="p-2 rounded-full border border-stone-200 text-stone-500 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-stone-500 text-sm">
          Loading...
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
