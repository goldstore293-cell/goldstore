"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  CreditCard,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  TrendingUp,
  Users,
  AlertTriangle,
  Clock,
  Save,
  X,
  Upload,
  Lock,
  Store,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/i18n";
import type {
  Order,
  OrderStatus,
  PaymentSettings,
  PaymentStatus,
  Product,
  ProductCategory,
  Shop,
} from "@/lib/types";

interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStock: number;
  totalCustomers: number;
}

const IMAGE_PRESETS = [
  "/images/luxury-hero-marble.jpg",
  "/images/women-coat.jpg",
  "/images/men-jacket.jpg",
  "/images/women-dress.jpg",
  "/images/men-knit.jpg",
  "/images/accessories-bag.jpg",
  "/images/women-blazer.jpg",
  "/images/footwear-loafers.jpg",
  "/images/kids-set.jpg",
];

const ALL_CATEGORIES: ProductCategory[] = [
  "women_clothing",
  "women_shoes",
  "men_clothing",
  "men_shoes",
  "kids_clothing",
  "perfumes",
  "bags",
];

export default function AdminPage() {
  const { locale, t, user, authLoading, refreshUser, settings, refreshSettings, showToast } =
    useStore();

  const [tab, setTab] = useState<"overview" | "shops" | "products" | "orders" | "payments">(
    "overview"
  );
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentForm, setPaymentForm] = useState<PaymentSettings | null>(null);
  const [savingPayments, setSavingPayments] = useState(false);

  // Shop modal form
  const [editingShop, setEditingShop] = useState<Shop | null>(null);
  const [showShopForm, setShowShopForm] = useState(false);
  const [sNameAr, setSNameAr] = useState("");
  const [sNameEn, setSNameEn] = useState("");
  const [sDescAr, setSDescAr] = useState("");
  const [sDescEn, setSDescEn] = useState("");
  const [sSpecialty, setSSpecialty] = useState<ProductCategory>("women_clothing");
  const [sCity, setSCity] = useState("");
  const [sImageUrl, setSImageUrl] = useState("/images/women-coat.jpg");

  // Product modal form
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pShopId, setPShopId] = useState<number>(1);
  const [pNameAr, setPNameAr] = useState("");
  const [pNameEn, setPNameEn] = useState("");
  const [pDescAr, setPDescAr] = useState("");
  const [pDescEn, setPDescEn] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pOriginalPrice, setPOriginalPrice] = useState("");
  const [pCategory, setPCategory] = useState<ProductCategory>("women_clothing");
  const [pSizes, setPSizes] = useState("S, M, L, XL");
  const [pColorAr, setPColorAr] = useState("أسود");
  const [pColorEn, setPColorEn] = useState("Black");
  const [pColorHex, setPColorHex] = useState("#1B1B1D");
  const [pImageUrl, setPImageUrl] = useState("/images/women-coat.jpg");
  const [pStock, setPStock] = useState("15");
  const [pFeatured, setPFeatured] = useState(true);
  const [pIsNew, setPIsNew] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Admin password change
  const [curPassword, setCurPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMessage, setPwMessage] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const symAr = settings?.currency_symbol_ar || "₪";
  const symEn = settings?.currency_symbol_en || "₪";

  const loadAll = useCallback(async () => {
    const [statsRes, shopsRes, prodRes, ordRes, payRes] = await Promise.all([
      fetch("/api/admin/stats", { cache: "no-store" }),
      fetch("/api/shops", { cache: "no-store" }),
      fetch("/api/products", { cache: "no-store" }),
      fetch("/api/orders?scope=all", { cache: "no-store" }),
      fetch("/api/payment-settings", { cache: "no-store" }),
    ]);
    if (statsRes.ok) setStats((await statsRes.json()).stats);
    if (shopsRes.ok) setShops((await shopsRes.json()).shops || []);
    if (prodRes.ok) setProducts((await prodRes.json()).products || []);
    if (ordRes.ok) setOrders((await ordRes.json()).orders || []);
    if (payRes.ok) setPaymentForm((await payRes.json()).settings);
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadAll();
    }
  }, [user, loadAll]);

  const loginDemoAdmin = async () => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "goldstore293@gmail.com",
        password: "Admin123!",
      }),
    });
    if (res.ok) {
      await refreshUser();
      showToast(locale === "ar" ? "تم تسجيل الدخول كمدير" : "Signed in as Admin");
    }
  };

  const openAddShop = () => {
    setEditingShop(null);
    setSNameAr("");
    setSNameEn("");
    setSDescAr("");
    setSDescEn("");
    setSSpecialty("women_clothing");
    setSCity("غزة");
    setSImageUrl("/images/women-coat.jpg");
    setShowShopForm(true);
  };

  const openEditShop = (s: Shop) => {
    setEditingShop(s);
    setSNameAr(s.name_ar);
    setSNameEn(s.name_en);
    setSDescAr(s.description_ar);
    setSDescEn(s.description_en);
    setSSpecialty(s.specialty);
    setSCity(s.city);
    setSImageUrl(s.image_url);
    setShowShopForm(true);
  };

  const handleSaveShop = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name_ar: sNameAr,
      name_en: sNameEn,
      description_ar: sDescAr,
      description_en: sDescEn,
      specialty: sSpecialty,
      city: sCity,
      image_url: sImageUrl,
    };
    const url = editingShop ? `/api/shops/${editingShop.id}` : "/api/shops";
    const method = editingShop ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setShowShopForm(false);
      await loadAll();
      showToast(locale === "ar" ? "تم حفظ المحل بنجاح" : "Shop saved successfully");
    }
  };

  const handleDeleteShop = async (id: number) => {
    const res = await fetch(`/api/shops/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAll();
      showToast(locale === "ar" ? "تم حذف المحل" : "Shop deleted");
    }
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    setPShopId(shops[0]?.id || 1);
    setPNameAr("");
    setPNameEn("");
    setPDescAr("");
    setPDescEn("");
    setPPrice("");
    setPOriginalPrice("");
    setPCategory("women_clothing");
    setPSizes("S, M, L, XL");
    setPColorAr("بيج");
    setPColorEn("Beige");
    setPColorHex("#C29B72");
    setPImageUrl("/images/women-coat.jpg");
    setPStock("15");
    setPFeatured(false);
    setPIsNew(true);
    setShowProductForm(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setPShopId(p.shop_id);
    setPNameAr(p.name_ar);
    setPNameEn(p.name_en);
    setPDescAr(p.description_ar);
    setPDescEn(p.description_en);
    setPPrice(String(p.price));
    setPOriginalPrice(p.original_price ? String(p.original_price) : "");
    setPCategory(p.category);
    setPSizes(p.sizes.join(", "));
    const firstColor = p.colors[0] || { name_ar: "أسود", name_en: "Black", hex: "#1B1B1D" };
    setPColorAr(firstColor.name_ar);
    setPColorEn(firstColor.name_en);
    setPColorHex(firstColor.hex);
    setPImageUrl(p.image_url);
    setPStock(String(p.stock));
    setPFeatured(p.featured);
    setPIsNew(p.is_new);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const sizes = pSizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = editingProduct?.colors?.length
      ? [
          { name_ar: pColorAr, name_en: pColorEn, hex: pColorHex },
          ...editingProduct.colors.slice(1),
        ]
      : [{ name_ar: pColorAr, name_en: pColorEn, hex: pColorHex }];

    const payload = {
      shop_id: pShopId,
      name_ar: pNameAr,
      name_en: pNameEn,
      description_ar: pDescAr,
      description_en: pDescEn,
      price: Number(pPrice),
      original_price: pOriginalPrice ? Number(pOriginalPrice) : null,
      category: pCategory,
      sizes: sizes.length ? sizes : ["M"],
      colors,
      image_url: pImageUrl,
      stock: Number(pStock),
      featured: pFeatured,
      is_new: pIsNew,
    };

    const url = editingProduct
      ? `/api/products/${editingProduct.id}`
      : "/api/products";
    const method = editingProduct ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setShowProductForm(false);
      await loadAll();
      showToast(
        locale === "ar" ? "تم حفظ المنتج بنجاح" : "Product saved successfully"
      );
    }
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAll();
      showToast(locale === "ar" ? "تم حذف المنتج" : "Product deleted");
    }
  };

  const handleOrderUpdate = async (
    orderId: number,
    order_status: OrderStatus,
    payment_status: PaymentStatus
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_status, payment_status }),
    });
    if (res.ok) {
      await loadAll();
      showToast(locale === "ar" ? "تم تحديث حالة الطلب" : "Order status updated");
    }
  };

  const handleSavePayments = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentForm) return;
    setSavingPayments(true);
    try {
      const res = await fetch("/api/payment-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentForm),
      });
      if (res.ok) {
        await refreshSettings();
        showToast(t.admin.paymentSaved);
      }
    } finally {
      setSavingPayments(false);
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "product" | "shop" = "product"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        if (target === "shop") {
          setSImageUrl(data.url);
        } else {
          setPImageUrl(data.url);
        }
        showToast(locale === "ar" ? "تم رفع الصورة بنجاح" : "Image uploaded!");
      } else {
        showToast(data.error || "Upload failed");
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage("");
    setSavingPw(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: curPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCurPassword("");
        setNewPassword("");
        setPwMessage(
          locale === "ar"
            ? "تم تحديث كلمة مرور الإدارة بنجاح"
            : "Admin password updated successfully"
        );
        showToast(locale === "ar" ? "تم تغيير كلمة المرور" : "Password updated");
      } else {
        setPwMessage(data.error || "Failed to update password");
      }
    } finally {
      setSavingPw(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center text-stone-500 text-sm">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-stone-100 text-[#9A7B56] flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-stone-900">{t.admin.title}</h1>
          <p className="text-sm text-stone-500 mt-2">{t.admin.accessDenied}</p>
          <button
            type="button"
            onClick={loginDemoAdmin}
            className="mt-6 w-full py-3 rounded-full bg-stone-900 text-white text-sm font-bold hover:bg-stone-800"
          >
            {t.admin.loginAsAdmin} (goldstore293@gmail.com)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif-display">
            {t.admin.title}
          </h1>
          <p className="text-sm text-stone-500 mt-1">{t.admin.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={openAddShop}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#9A7B56] text-white text-xs sm:text-sm font-semibold hover:opacity-95"
          >
            <Store className="w-4 h-4" />
            {locale === "ar" ? "إضافة محل جديد" : "Add Shop"}
          </button>
          <button
            type="button"
            onClick={openAddProduct}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 text-white text-xs sm:text-sm font-semibold hover:bg-stone-800"
          >
            <Plus className="w-4 h-4" />
            {t.admin.addProduct}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: "overview" as const, icon: LayoutDashboard, label: t.admin.tabs.overview },
          { id: "shops" as const, icon: Store, label: `${locale === "ar" ? "المحلات" : "Shops"} (${shops.length})` },
          { id: "products" as const, icon: Package, label: `${t.admin.tabs.products} (${products.length})` },
          { id: "orders" as const, icon: ShoppingCart, label: `${t.admin.tabs.orders} (${orders.length})` },
          { id: "payments" as const, icon: CreditCard, label: t.admin.tabs.payments },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                tab === item.id
                  ? "bg-stone-900 text-white"
                  : "bg-white text-stone-700 border border-stone-200 hover:border-stone-400"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {tab === "overview" && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6">
              <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                <span>{t.admin.kpi.revenue}</span>
                <TrendingUp className="w-4 h-4 text-[#9A7B56]" />
              </div>
              <div className="text-2xl font-bold text-stone-900 mt-3">
                {formatPrice(stats.totalRevenue, locale, symAr, symEn)}
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6">
              <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                <span>{t.admin.kpi.orders}</span>
                <ShoppingCart className="w-4 h-4 text-[#9A7B56]" />
              </div>
              <div className="text-2xl font-bold text-stone-900 mt-3">
                {stats.totalOrders}
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6">
              <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                <span>{t.admin.kpi.pending}</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-stone-900 mt-3">
                {stats.pendingOrders}
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6">
              <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                <span>{t.admin.kpi.products}</span>
                <Package className="w-4 h-4 text-[#9A7B56]" />
              </div>
              <div className="text-2xl font-bold text-stone-900 mt-3">
                {stats.totalProducts}
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6">
              <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                <span>{t.admin.kpi.customers}</span>
                <Users className="w-4 h-4 text-[#9A7B56]" />
              </div>
              <div className="text-2xl font-bold text-stone-900 mt-3">
                {stats.totalCustomers}
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6">
              <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                <span>{t.admin.kpi.lowStock}</span>
                <AlertTriangle className="w-4 h-4 text-rose-500" />
              </div>
              <div className="text-2xl font-bold text-stone-900 mt-3">
                {stats.lowStock}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shops Tab */}
      {tab === "shops" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {shops.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-3xl border border-stone-200/80 overflow-hidden flex flex-col"
            >
              <div className="h-36 bg-stone-100 relative">
                <img
                  src={s.image_url}
                  alt={s.name_en}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-white/90 text-xs font-bold text-stone-900">
                  {t.categories[s.specialty]}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-stone-900">
                    {locale === "ar" ? s.name_ar : s.name_en}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    {locale === "en" && s.city === "غزة" ? "Gaza" : s.city} • {s.products_count ?? 0}{" "}
                    {locale === "en" ? ((s.products_count ?? 0) === 1 ? "item" : "items") : t.filters.resultsCount}
                  </p>
                  <p className="text-xs text-stone-600 mt-2 line-clamp-2">
                    {locale === "ar" ? s.description_ar : s.description_en}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-stone-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEditShop(s)}
                    className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteShop(s.id)}
                    className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Products Tab */}
      {tab === "products" && (
        <div className="bg-white rounded-3xl border border-stone-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs text-stone-500">
                <tr>
                  <th className="py-3.5 px-4 text-start">{locale === "ar" ? "المنتج" : "Product"}</th>
                  <th className="py-3.5 px-4 text-start">{locale === "ar" ? "المحل" : "Shop"}</th>
                  <th className="py-3.5 px-4 text-start">{t.filters.category}</th>
                  <th className="py-3.5 px-4 text-start">{locale === "ar" ? "السعر" : "Price"}</th>
                  <th className="py-3.5 px-4 text-start">{locale === "ar" ? "المخزون" : "Stock"}</th>
                  <th className="py-3.5 px-4 text-end">{locale === "ar" ? "إجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image_url}
                          alt={p.name_en}
                          className="w-11 h-14 rounded-lg object-cover bg-stone-100 shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-stone-900">
                            {locale === "ar" ? p.name_ar : p.name_en}
                          </div>
                          <div className="text-xs text-stone-400">
                            {locale === "ar" ? p.name_en : p.name_ar}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-[#9A7B56]">
                      {locale === "ar" ? p.shop_name_ar : p.shop_name_en}
                    </td>
                    <td className="py-3.5 px-4 text-stone-600">
                      {t.categories[p.category]}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-stone-900">
                      {formatPrice(p.price, locale, symAr, symEn)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          p.stock <= 10
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                          title={t.admin.editProduct}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                          title={t.admin.deleteProduct}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-100">
                <div>
                  <div className="font-mono font-bold text-stone-900">
                    {order.order_number}
                  </div>
                  <div className="text-sm font-semibold text-stone-800 mt-1">
                    {order.customer_name} • {order.customer_phone}
                  </div>
                  <div className="text-xs text-stone-500">
                    {order.shipping_city} — {order.shipping_address}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                      {locale === "ar" ? "حالة الطلب" : "Order Status"}
                    </label>
                    <select
                      value={order.order_status}
                      onChange={(e) =>
                        handleOrderUpdate(
                          order.id,
                          e.target.value as OrderStatus,
                          order.payment_status
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold"
                    >
                      {(
                        [
                          "pending",
                          "confirmed",
                          "processing",
                          "shipped",
                          "delivered",
                          "cancelled",
                        ] as OrderStatus[]
                      ).map((st) => (
                        <option key={st} value={st}>
                          {t.orderStatus[st]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                      {locale === "ar" ? "حالة الدفع" : "Payment Status"}
                    </label>
                    <select
                      value={order.payment_status}
                      onChange={(e) =>
                        handleOrderUpdate(
                          order.id,
                          order.order_status,
                          e.target.value as PaymentStatus
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold"
                    >
                      {(
                        [
                          "pending",
                          "paid",
                          "awaiting_verification",
                          "refunded",
                        ] as PaymentStatus[]
                      ).map((ps) => (
                        <option key={ps} value={ps}>
                          {t.paymentStatus[ps]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Order items with shop name */}
              <div className="space-y-1.5 text-xs bg-stone-50 rounded-xl p-3">
                {order.items.map((it) => (
                  <div key={it.id} className="flex justify-between gap-2">
                    <span>
                      <strong className="text-[#9A7B56]">
                        [{locale === "ar" ? it.shop_name_ar || "Gold Store" : it.shop_name_en || "Gold Store"}]
                      </strong>{" "}
                      {locale === "ar" ? it.product_name_ar : it.product_name_en} ({it.size}) × {it.quantity}
                    </span>
                    <span className="font-bold">
                      {formatPrice(it.unit_price * it.quantity, locale, symAr, symEn)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-between items-center text-xs sm:text-sm text-stone-600 gap-2">
                <div>
                  {order.items.length} {t.filters.resultsCount} •{" "}
                  <strong>{t.paymentMethodLabel[order.payment_method]}</strong> •{" "}
                  <span className="font-mono">{order.payment_reference}</span>
                </div>
                <div className="text-base font-bold text-stone-900">
                  {formatPrice(order.total, locale, symAr, symEn)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payment Account Settings & Security Tab */}
      {tab === "payments" && paymentForm && (
        <div className="space-y-8 max-w-4xl">
        <form
          onSubmit={handleSavePayments}
          className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              {t.admin.paymentSettingsTitle}
            </h2>
            <p className="text-sm text-stone-500 mt-1">
              {t.admin.paymentSettingsSub}
            </p>
          </div>

          {/* PalPay & Jawwal Pay Wallet Accounts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-100">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.palpayAccount}
              </label>
              <input
                value={paymentForm.palpay_account}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    palpay_account: e.target.value,
                  })
                }
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.jawwalNumber}
              </label>
              <input
                value={paymentForm.jawwal_pay_number}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    jawwal_pay_number: e.target.value,
                  })
                }
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.bankName}
              </label>
              <input
                value={paymentForm.bank_name}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, bank_name: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.accountHolder}
              </label>
              <input
                value={paymentForm.account_holder}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    account_holder: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.iban}
              </label>
              <input
                value={paymentForm.iban}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, iban: e.target.value })
                }
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {t.checkout.accountNumber}
              </label>
              <input
                value={paymentForm.account_number}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    account_number: e.target.value,
                  })
                }
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {locale === "ar" ? "بريد المتجر / الدفع" : "Store / Payment Email"}
              </label>
              <input
                value={paymentForm.paypal_email}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    paypal_email: e.target.value,
                  })
                }
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {locale === "ar" ? "رقم التواصل والثقة للعملاء" : "Customer Trust & Support Phone"}
              </label>
              <input
                value={paymentForm.support_phone}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    support_phone: e.target.value,
                  })
                }
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {locale === "ar" ? "رمز العملة" : "Currency Symbol"}
              </label>
              <input
                value={paymentForm.currency_symbol_ar}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    currency_symbol_ar: e.target.value,
                    currency_symbol_en: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
          </div>

          {/* Tax & Shipping */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-stone-100">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {locale === "ar" ? "نسبة الضريبة (مثال 0.15)" : "Tax Rate (e.g. 0.15)"}
              </label>
              <input
                type="number"
                step="0.01"
                value={paymentForm.tax_rate}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    tax_rate: Number(e.target.value),
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {locale === "ar" ? "رسوم الشحن" : "Shipping Fee"}
              </label>
              <input
                type="number"
                value={paymentForm.shipping_fee}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    shipping_fee: Number(e.target.value),
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {locale === "ar" ? "حد الشحن المجاني" : "Free Shipping Threshold"}
              </label>
              <input
                type="number"
                value={paymentForm.free_shipping_threshold}
                onChange={(e) =>
                  setPaymentForm({
                    ...paymentForm,
                    free_shipping_threshold: Number(e.target.value),
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-stone-100">
            {[
              { key: "palpay_enabled" as const, label: t.paymentMethodLabel.palpay },
              {
                key: "jawwal_pay_enabled" as const,
                label: t.paymentMethodLabel.jawwal_pay,
              },
              {
                key: "bank_transfer_enabled" as const,
                label: t.paymentMethodLabel.bank_transfer,
              },
              { key: "cod_enabled" as const, label: t.paymentMethodLabel.cod },
              { key: "card_enabled" as const, label: t.paymentMethodLabel.card },
            ].map((tog) => (
              <label
                key={tog.key}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer text-xs font-semibold text-stone-800"
              >
                <input
                  type="checkbox"
                  checked={paymentForm[tog.key]}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, [tog.key]: e.target.checked })
                  }
                  className="accent-stone-900"
                />
                <span>{tog.label}</span>
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={savingPayments}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-stone-900 text-white text-sm font-bold hover:bg-stone-800 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {t.admin.save}
          </button>
        </form>

        {/* Admin Password Security Card */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#9A7B56]" />
            <div>
              <h3 className="text-lg font-bold text-stone-900">
                {locale === "ar" ? "تغيير كلمة مرور مدير المتجر" : "Change Admin Password"}
              </h3>
              <p className="text-xs text-stone-500">
                {locale === "ar"
                  ? "يُنصح بتغيير كلمة المرور الافتراضية قبل نشر المتجر للزبائن."
                  : "Recommended before launching your store publicly."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {locale === "ar" ? "كلمة المرور الحالية" : "Current Password"}
              </label>
              <input
                type="password"
                required
                value={curPassword}
                onChange={(e) => setCurPassword(e.target.value)}
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                {locale === "ar" ? "كلمة المرور الجديدة (6 أحرف على الأقل)" : "New Password (min 6 chars)"}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
              />
            </div>
          </div>

          {pwMessage && (
            <p className="text-xs font-semibold text-[#9A7B56]">{pwMessage}</p>
          )}

          <button
            type="submit"
            disabled={savingPw}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 disabled:opacity-50"
          >
            <Lock className="w-3.5 h-3.5" />
            {locale === "ar" ? "تحديث كلمة المرور" : "Update Password"}
          </button>
        </form>
        </div>
      )}

      {/* Add / Edit Shop Modal */}
      {showShopForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowShopForm(false)}
          />
          <form
            onSubmit={handleSaveShop}
            className="relative z-10 bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-900">
                {editingShop
                  ? locale === "ar"
                    ? "تعديل المحل"
                    : "Edit Shop"
                  : locale === "ar"
                  ? "إضافة محل جديد"
                  : "Add New Shop"}
              </h3>
              <button
                type="button"
                onClick={() => setShowShopForm(false)}
                className="p-1.5 rounded-full hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  اسم المحل (عربي) *
                </label>
                <input
                  required
                  value={sNameAr}
                  onChange={(e) => setSNameAr(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Shop Name (English) *
                </label>
                <input
                  required
                  value={sNameEn}
                  onChange={(e) => setSNameEn(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {locale === "ar" ? "تخصص المحل" : "Specialty"}
                </label>
                <select
                  value={sSpecialty}
                  onChange={(e) => setSSpecialty(e.target.value as ProductCategory)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {t.categories[c]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {t.checkout.city}
                </label>
                <input
                  value={sCity}
                  onChange={(e) => setSCity(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  وصف المحل (عربي)
                </label>
                <textarea
                  rows={2}
                  value={sDescAr}
                  onChange={(e) => setSDescAr(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Shop Description (English)
                </label>
                <textarea
                  rows={2}
                  value={sDescEn}
                  onChange={(e) => setSDescEn(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {locale === "ar" ? "صورة / شعار المحل" : "Shop Cover / Logo"}
                </label>
                <div className="flex items-center gap-3 mb-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold cursor-pointer hover:bg-stone-800">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingImage
                        ? locale === "ar"
                          ? "جارٍ الرفع..."
                          : "Uploading..."
                        : locale === "ar"
                        ? "رفع صورة من الجهاز"
                        : "Upload Image"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => handleImageUpload(e, "shop")}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                  {sImageUrl && (
                    <img
                      src={sImageUrl}
                      alt=""
                      className="w-12 h-12 rounded-lg object-cover border border-stone-200"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowShopForm(false)}
                className="px-5 py-2.5 rounded-full border border-stone-300 text-xs font-semibold text-stone-700"
              >
                {t.admin.cancel}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-stone-900 text-white text-xs font-bold hover:bg-stone-800"
              >
                {t.admin.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showProductForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowProductForm(false)}
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-900">
                {editingProduct ? t.admin.editProduct : t.admin.addProduct}
              </h3>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="p-1.5 rounded-full hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  الاسم (عربي) *
                </label>
                <input
                  required
                  value={pNameAr}
                  onChange={(e) => setPNameAr(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Name (English) *
                </label>
                <input
                  required
                  value={pNameEn}
                  onChange={(e) => setPNameEn(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  الوصف (عربي)
                </label>
                <textarea
                  rows={2}
                  value={pDescAr}
                  onChange={(e) => setPDescAr(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Description (English)
                </label>
                <textarea
                  rows={2}
                  value={pDescEn}
                  onChange={(e) => setPDescEn(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {locale === "ar" ? "السعر" : "Price"} *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {locale === "ar" ? "السعر قبل الخصم (اختياري)" : "Original Price"}
                </label>
                <input
                  type="number"
                  value={pOriginalPrice}
                  onChange={(e) => setPOriginalPrice(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {locale === "ar" ? "المحل التابع له المنتج *" : "Shop / Store *"}
                </label>
                <select
                  value={pShopId}
                  onChange={(e) => setPShopId(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm font-semibold"
                >
                  {shops.map((s) => (
                    <option key={s.id} value={s.id}>
                      {locale === "ar" ? s.name_ar : s.name_en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {t.filters.category}
                </label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {t.categories[c]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {locale === "ar" ? "المخزون" : "Stock"}
                </label>
                <input
                  type="number"
                  min="0"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {locale === "ar" ? "المقاسات (مفصولة بفاصلة)" : "Sizes (comma separated)"}
                </label>
                <input
                  value={pSizes}
                  onChange={(e) => setPSizes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  {locale === "ar" ? "اللون (عربي / إنجليزي)" : "Primary Color"}
                </label>
                <div className="flex gap-2">
                  <input
                    value={pColorAr}
                    onChange={(e) => setPColorAr(e.target.value)}
                    placeholder="عربي"
                    className="w-1/2 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs"
                  />
                  <input
                    value={pColorEn}
                    onChange={(e) => setPColorEn(e.target.value)}
                    placeholder="English"
                    className="w-1/2 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Hex
                </label>
                <input
                  type="color"
                  value={pColorHex}
                  onChange={(e) => setPColorHex(e.target.value)}
                  className="w-full h-10 rounded-xl border border-stone-200 cursor-pointer"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {locale === "ar"
                    ? "صورة المنتج (ارفع من جهازك أو اختر صورة جاهزة)"
                    : "Product Image (Upload from device or choose preset)"}
                </label>
                <div className="flex flex-wrap items-center gap-3 mb-2.5">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold cursor-pointer hover:bg-stone-800">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingImage
                        ? locale === "ar"
                          ? "جارٍ الرفع..."
                          : "Uploading..."
                        : locale === "ar"
                        ? "رفع صورة من الجهاز / الجوال"
                        : "Upload from Device"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                  {pImageUrl && (
                    <img
                      src={pImageUrl}
                      alt="Preview"
                      className="w-11 h-14 rounded-lg object-cover border border-stone-200 bg-stone-100"
                    />
                  )}
                </div>
                <input
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  dir="ltr"
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono mb-2"
                />
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {IMAGE_PRESETS.map((img) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setPImageUrl(img)}
                      className={`w-12 h-14 rounded-lg overflow-hidden border-2 shrink-0 ${
                        pImageUrl === img ? "border-stone-900" : "border-transparent"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2 flex items-center gap-6">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                    className="accent-stone-900"
                  />
                  {locale === "ar" ? "منتج مميز" : "Featured"}
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={pIsNew}
                    onChange={(e) => setPIsNew(e.target.checked)}
                    className="accent-stone-900"
                  />
                  {t.product.new}
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="px-5 py-2.5 rounded-full border border-stone-300 text-xs font-semibold text-stone-700"
              >
                {t.admin.cancel}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-stone-900 text-white text-xs font-bold hover:bg-stone-800"
              >
                {t.admin.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
