"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  Truck,
  ShieldCheck,
  PhoneCall,
  Store,
  MapPin,
  X,
} from "lucide-react";
import type { Product, ProductCategory, Shop } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";

const CATEGORIES: Array<"all" | ProductCategory> = [
  "all",
  "women_clothing",
  "women_shoes",
  "men_clothing",
  "men_shoes",
  "kids_clothing",
  "perfumes",
  "bags",
];

const SIZES = [
  "all",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "36",
  "38",
  "40",
  "42",
  "44",
  "50ml",
  "100ml",
  "One Size",
];

export function StorefrontClient() {
  const { locale, t, settings } = useStore();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") as ProductCategory | null;

  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShopId, setSelectedShopId] = useState<number>(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<"all" | ProductCategory>(
    urlCategory && CATEGORIES.includes(urlCategory) ? urlCategory : "all"
  );
  const [search, setSearch] = useState("");
  const [size, setSize] = useState("all");
  const [color, setColor] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    fetch("/api/shops", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { shops: [] }))
      .then((d) => setShops(d.shops || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (urlCategory && CATEGORIES.includes(urlCategory)) {
      setCategory(urlCategory);
    }
  }, [urlCategory]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedShopId > 0) params.set("shopId", String(selectedShopId));
        if (category !== "all") params.set("category", category);
        if (search.trim()) params.set("search", search.trim());
        if (size !== "all") params.set("size", size);
        if (color !== "all") params.set("color", color);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (sort) params.set("sort", sort);

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [selectedShopId, category, search, size, color, minPrice, maxPrice, sort]);

  const selectedShop = useMemo(
    () => shops.find((s) => s.id === selectedShopId) || null,
    [shops, selectedShopId]
  );

  const availableColors = useMemo(() => {
    const map = new Map<string, { name_ar: string; name_en: string; hex: string }>();
    for (const p of products) {
      for (const c of p.colors) {
        if (!map.has(c.hex)) map.set(c.hex, c);
      }
    }
    return Array.from(map.values());
  }, [products]);

  const resetFilters = () => {
    setSelectedShopId(0);
    setCategory("all");
    setSearch("");
    setSize("all");
    setColor("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
  };

  const handleSelectShop = (shopId: number) => {
    setSelectedShopId(shopId);
    setCategory("all");
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const supportPhone = settings?.support_phone || "0566802016";

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-stone-900">
        <div className="absolute inset-0">
          <img
            src="/images/hero-banner.jpg"
            alt={t.brand}
            className="w-full h-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-stone-950/20" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-36">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-stone-100 text-xs font-semibold tracking-wider border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-[#D8B48A]" />
              {t.hero.badge}
            </span>

            <h1 className="mt-5 text-3xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.18] font-serif-display">
              {t.hero.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-stone-200/90 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#shops"
                className="px-7 py-3.5 rounded-full bg-white text-stone-950 text-sm font-bold hover:bg-stone-100 transition-colors shadow-lg"
              >
                {t.hero.ctaPrimary}
              </a>
              <a
                href="#catalog"
                className="px-7 py-3.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/30 text-sm font-semibold hover:bg-white/25 transition-colors"
              >
                {t.hero.ctaSecondary}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition & Customer Trust Strip */}
      <section className="bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-start">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-[#9A7B56] shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-stone-900">
                {locale === "ar" ? "توصيل سريع — 20 ₪ فقط" : "Fast Delivery — ₪20 Flat"}
              </div>
              <div className="text-xs text-stone-500">
                {locale === "ar"
                  ? "توصيل مباشر من المحل إلى باب منزلك"
                  : "Direct from your chosen shop to your door"}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-[#9A7B56] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-stone-900">
                {locale === "ar" ? "دفع آمن مسبق عبر الموقع" : "Secure Online Prepayment"}
              </div>
              <div className="text-xs text-stone-500">
                {locale === "ar"
                  ? "محفظة بال بي (PalPay)، جوال بي (Jawwal Pay)، وتحويل بنكي"
                  : "PalPay, Jawwal Pay & Bank Transfer"}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-700 shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-stone-900">
                {locale === "ar" ? "لضمان ثقتك والتواصل المباشر" : "Customer Trust & Support"}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-mono font-bold">
                <a href={`tel:${supportPhone}`} className="text-[#9A7B56] hover:underline" dir="ltr">
                  📞 {supportPhone}
                </a>
                <a
                  href="https://wa.me/970595854867"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 hover:underline"
                  dir="ltr"
                >
                  💬 +970595854867
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Participating Shops Section */}
      <section
        id="shops"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A7B56] mb-1">
              <Store className="w-4 h-4" />
              <span>{locale === "ar" ? "اختر المحل وتصفح بضاعته" : "CHOOSE A SHOP"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif-display">
              {locale === "ar" ? "المحلات المتوفرة في Gold Store" : "Participating Shops"}
            </h2>
          </div>

          {selectedShopId > 0 && (
            <button
              type="button"
              onClick={() => setSelectedShopId(0)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-200/80 text-stone-800 text-xs font-semibold hover:bg-stone-300 self-start sm:self-auto"
            >
              <X className="w-3.5 h-3.5" />
              {locale === "ar" ? "عرض منتجات جميع المحلات" : "Show All Shops"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {shops.map((shop) => {
            const isSelected = selectedShopId === shop.id;
            return (
              <button
                key={shop.id}
                type="button"
                onClick={() => handleSelectShop(shop.id)}
                className={`text-start group rounded-2xl overflow-hidden border transition-all duration-200 bg-white flex flex-col ${
                  isSelected
                    ? "border-stone-900 ring-2 ring-stone-900/15 shadow-md"
                    : "border-stone-200/80 hover:border-stone-400 hover:shadow-sm"
                }`}
              >
                <div className="relative h-32 w-full bg-stone-100 overflow-hidden">
                  <img
                    src={shop.image_url}
                    alt={locale === "ar" ? shop.name_ar : shop.name_en}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                  <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full bg-white/90 text-stone-900 text-[10px] font-bold">
                    {t.categories[shop.specialty]}
                  </span>
                  {shop.city && (
                    <span className="absolute bottom-2 start-2.5 inline-flex items-center gap-1 text-[11px] text-white/95 font-medium">
                      <MapPin className="w-3 h-3" />
                      {shop.city}
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 line-clamp-1 group-hover:text-[#9A7B56] transition-colors">
                      {locale === "ar" ? shop.name_ar : shop.name_en}
                    </h3>
                    <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                      {locale === "ar" ? shop.description_ar : shop.description_en}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-stone-500">
                      {shop.products_count ?? 0} {t.filters.resultsCount}
                    </span>
                    <span className="text-[#9A7B56]">
                      {locale === "ar" ? "دخول المحل ←" : "Enter Shop →"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog Section */}
      <section
        id="catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8"
      >
        {/* Active Shop Banner */}
        {selectedShop && (
          <div className="mb-6 bg-stone-900 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={selectedShop.image_url}
                alt={locale === "ar" ? selectedShop.name_ar : selectedShop.name_en}
                className="w-14 h-14 rounded-xl object-cover border border-white/20 shrink-0"
              />
              <div>
                <div className="text-xs text-[#D8B48A] font-semibold">
                  {locale === "ar" ? "أنت تتصفح الآن منتجات محل:" : "Browsing Shop:"}
                </div>
                <h3 className="text-lg sm:text-xl font-bold">
                  {locale === "ar" ? selectedShop.name_ar : selectedShop.name_en}
                </h3>
                <p className="text-xs text-stone-300 mt-0.5">
                  {locale === "ar"
                    ? selectedShop.description_ar
                    : selectedShop.description_en}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedShopId(0)}
              className="px-4 py-2 rounded-full bg-white text-stone-900 text-xs font-bold hover:bg-stone-100 self-start sm:self-center shrink-0"
            >
              {locale === "ar" ? "العودة لجميع المحلات" : "All Shops"}
            </button>
          </div>
        )}

        {/* Header & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif-display">
              {selectedShop
                ? locale === "ar"
                  ? `منتجات ${selectedShop.name_ar}`
                  : `${selectedShop.name_en} Products`
                : t.nav.shop}
            </h2>
            <p className="text-sm text-stone-500 mt-1">
              {products.length} {t.filters.resultsCount}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                  category === cat
                    ? "bg-stone-900 text-white shadow-sm"
                    : "bg-white text-stone-700 border border-stone-200 hover:border-stone-400"
                }`}
              >
                {t.categories[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Sort + Filter Toggle Bar */}
        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  locale === "ar"
                    ? "ابحث باسم المنتج أو اسم المحل (ملابس، أحذية، عطور...)"
                    : "Search by product or shop name..."
                }
                className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-800 focus:outline-none focus:border-stone-900"
            >
              <option value="featured">{t.filters.sortFeatured}</option>
              <option value="newest">{t.filters.sortNewest}</option>
              <option value="price_asc">{t.filters.sortPriceAsc}</option>
              <option value="price_desc">{t.filters.sortPriceDesc}</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                showFilters
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-800 border-stone-200 hover:border-stone-400"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{t.filters.title}</span>
            </button>
          </div>

          {showFilters && (
            <div className="pt-4 border-t border-stone-100 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-2">
                  {t.filters.size}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSize(sz)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                        size === sz
                          ? "bg-stone-900 text-white border-stone-900"
                          : "bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400"
                      }`}
                    >
                      {sz === "all" ? t.categories.all : sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-2">
                  {t.filters.color}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setColor("all")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      color === "all"
                        ? "bg-stone-900 text-white border-stone-900"
                        : "bg-stone-50 text-stone-700 border-stone-200"
                    }`}
                  >
                    {t.categories.all}
                  </button>
                  {availableColors.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() =>
                        setColor(color === c.hex.toLowerCase() ? "all" : c.hex.toLowerCase())
                      }
                      title={locale === "ar" ? c.name_ar : c.name_en}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        color === c.hex.toLowerCase()
                          ? "border-stone-900 scale-110"
                          : "border-stone-200"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-2">
                  {t.filters.priceRange}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder={t.filters.minPrice}
                    className="w-full px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs"
                  />
                  <span className="text-stone-400">-</span>
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={t.filters.maxPrice}
                    className="w-full px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs"
                  />
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200 text-xs font-semibold shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.filters.reset}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-stone-200" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 w-1/3 bg-stone-200 rounded" />
                  <div className="h-4 w-3/4 bg-stone-200 rounded" />
                  <div className="h-4 w-1/2 bg-stone-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-14 text-center">
            <p className="text-stone-600 font-medium">{t.filters.noResults}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-5 py-2 rounded-full bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
            >
              {t.filters.reset}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setActiveProduct}
              />
            ))}
          </div>
        )}
      </section>

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
