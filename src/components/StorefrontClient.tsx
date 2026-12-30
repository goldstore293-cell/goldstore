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

  const formatCity = (city: string) => {
    const trimmed = city.trim();
    if (locale === "en") {
      if (!trimmed || trimmed === "غزة" || trimmed === "مدينة غزة" || trimmed.toLowerCase() === "gaza") {
        return "Gaza";
      }
      return trimmed;
    }
    return trimmed || "غزة";
  };

  const formatCountLabel = (count: number) => {
    if (locale === "en") {
      return `${count} ${count === 1 ? "item" : "items"}`;
    }
    return `${count} ${t.filters.resultsCount}`;
  };

  return (
    <div>
      {/* Luxury Black Marble & Gold Hero Section */}
      <section className="relative overflow-hidden bg-[#09090B]">
        <div className="absolute inset-0">
          <img
            src="/images/luxury-hero-marble.jpg"
            alt="Gold Store Luxury Collection"
            className="w-full h-full object-cover object-center opacity-85"
          />
          {/* Rich obsidian directional scrim so headline is effortlessly readable */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-[#09090B]/35" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#09090B]/92 via-[#09090B]/60 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#09090B]/70 backdrop-blur-md text-[#F3DC8A] text-xs font-semibold tracking-wider border border-[#D4AF37]/45 shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              {t.hero.badge}
            </span>

            <h1 className="mt-6 text-3xl sm:text-5xl lg:text-6xl font-bold text-[#FAF8F2] leading-[1.2] font-serif-display drop-shadow-sm">
              {t.hero.title}
            </h1>

            <div className="mt-4 flex items-center gap-3">
              <span className="h-px w-14 bg-gradient-to-l from-[#D4AF37] to-transparent" />
              <span className="text-xs font-bold tracking-[0.2em] text-[#E9CF7C] uppercase">
                {locale === "ar" ? "الفخامة في متناول يدك" : "Luxury Curated For You"}
              </span>
            </div>

            <p className="mt-4 text-base sm:text-lg text-stone-200/90 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#shops"
                className="px-8 py-3.5 rounded-full bg-gold-gradient text-stone-950 text-sm font-bold shadow-[0_8px_30px_rgba(212,175,55,0.32)] transition-transform hover:scale-[1.03]"
              >
                {t.hero.ctaPrimary}
              </a>
              <a
                href="#catalog"
                className="px-8 py-3.5 rounded-full bg-[#09090B]/65 backdrop-blur-md text-[#F3DC8A] border border-[#D4AF37]/50 text-sm font-semibold hover:bg-[#D4AF37]/15 hover:border-[#E9CF7C] transition-colors"
              >
                {t.hero.ctaSecondary}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury Dark Trust & Support Strip */}
      <section className="bg-[#101013] border-y border-[#D4AF37]/25 text-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-5 text-center sm:text-start">
          <div className="flex items-center justify-center sm:justify-start gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#19191E] border border-[#D4AF37]/35 flex items-center justify-center text-[#E9CF7C] shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#FAF8F2]">
                {locale === "ar" ? "توصيل سريع — 20 ₪ فقط" : "Fast Delivery — ₪20 Flat"}
              </div>
              <div className="text-xs text-stone-400">
                {locale === "ar"
                  ? "توصيل مباشر من المحل إلى باب منزلك"
                  : "Direct from your chosen shop to your door"}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#19191E] border border-[#D4AF37]/35 flex items-center justify-center text-[#E9CF7C] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#FAF8F2]">
                {locale === "ar" ? "دفع آمن مسبق عبر الموقع" : "Secure Online Prepayment"}
              </div>
              <div className="text-xs text-stone-400">
                {locale === "ar"
                  ? "محفظة بال بي (PalPay)، جوال بي (Jawwal Pay)، وتحويل بنكي"
                  : "PalPay, Jawwal Pay & Bank Transfer"}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#143629] border border-[#3FA375]/45 flex items-center justify-center text-[#8DE0B7] shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#FAF8F2]">
                {locale === "ar" ? "لضمان ثقتك والتواصل المباشر" : "Customer Trust & Support"}
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-0.5 text-xs font-mono font-bold mt-0.5">
                <a
                  href={`tel:${supportPhone}`}
                  className="text-[#E9CF7C] hover:underline"
                  dir="ltr"
                >
                  {supportPhone}
                </a>
                <span className="text-[#D4AF37]/40">•</span>
                <a
                  href="https://wa.me/970595854867"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#8DE0B7] hover:underline"
                  dir="ltr"
                >
                  +970595854867
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Participating Shops Section — Royal Obsidian Showcase */}
      <section id="shops" className="bg-[#0C0C0F] border-b border-[#D4AF37]/25 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] tracking-[0.14em] uppercase mb-1.5">
                <Store className="w-4 h-4" />
                <span>{locale === "ar" ? "اختر المحل وتصفح بضاعته" : "CHOOSE A BOUTIQUE"}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif-display text-gold-gradient">
                {locale === "ar" ? "المحلات المتوفرة في المتجر الذهبي" : "Featured Gold Store Shops"}
              </h2>
            </div>

            {selectedShopId > 0 && (
              <button
                type="button"
                onClick={() => setSelectedShopId(0)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#19191E] border border-[#D4AF37]/40 text-[#F3DC8A] text-xs font-semibold hover:bg-[#D4AF37] hover:text-stone-950 transition-colors self-start sm:self-auto"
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
                  className={`text-start group rounded-2xl overflow-hidden border transition-all duration-300 bg-[#141418] flex flex-col ${
                    isSelected
                      ? "border-[#E9CF7C] ring-2 ring-[#D4AF37]/30 shadow-[0_0_24px_rgba(212,175,55,0.2)]"
                      : "border-[#D4AF37]/20 hover:border-[#D4AF37]/65 hover:shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
                  }`}
                >
                  <div className="relative h-32 w-full bg-stone-900 overflow-hidden">
                    <img
                      src={shop.image_url}
                      alt={locale === "ar" ? shop.name_ar : shop.name_en}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141418] via-black/25 to-transparent" />
                    <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full bg-[#09090B]/85 border border-[#D4AF37]/40 text-[#F3DC8A] text-[10px] font-bold backdrop-blur-xs">
                      {t.categories[shop.specialty]}
                    </span>
                    {shop.city && (
                      <span className="absolute bottom-2 start-2.5 inline-flex items-center gap-1 text-[11px] text-stone-200 font-medium">
                        <MapPin className="w-3 h-3 text-[#D4AF37]" />
                        {formatCity(shop.city)}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#FAF8F2] line-clamp-1 group-hover:text-[#E9CF7C] transition-colors">
                        {locale === "ar" ? shop.name_ar : shop.name_en}
                      </h3>
                      <p className="text-xs text-stone-400 mt-1 line-clamp-2">
                        {locale === "ar" ? shop.description_ar : shop.description_en}
                      </p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-stone-400">
                        {formatCountLabel(shop.products_count ?? 0)}
                      </span>
                      <span className="text-[#E9CF7C]">
                        {locale === "ar" ? "دخول المحل ←" : "Enter Shop →"}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Section — Royal Champagne Alabaster */}
      <section
        id="catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10"
      >
        {/* Active Shop Banner */}
        {selectedShop && (
          <div className="mb-7 bg-[#0E0E11] border border-[#D4AF37]/40 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-4">
              <img
                src={selectedShop.image_url}
                alt={locale === "ar" ? selectedShop.name_ar : selectedShop.name_en}
                className="w-14 h-14 rounded-xl object-cover border border-[#D4AF37]/40 shrink-0"
              />
              <div>
                <div className="text-xs text-[#E9CF7C] font-semibold">
                  {locale === "ar" ? "أنت تتصفح الآن منتجات محل:" : "Browsing Shop:"}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#FAF8F2]">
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
              className="px-4 py-2 rounded-full bg-gold-gradient text-stone-950 text-xs font-bold self-start sm:self-center shrink-0"
            >
              {locale === "ar" ? "العودة لجميع المحلات" : "All Shops"}
            </button>
          </div>
        )}

        {/* Header & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#9E781F] uppercase tracking-wider mb-1">
              <span className="h-px w-6 bg-[#D4AF37]" />
              <span>{locale === "ar" ? "تشكيلة منتقاة بعناية" : "CURATED SELECTION"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141416] font-serif-display">
              {selectedShop
                ? locale === "ar"
                  ? `منتجات ${selectedShop.name_ar}`
                  : `${selectedShop.name_en} Products`
                : t.nav.shop}
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              {formatCountLabel(products.length)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  category === cat
                    ? "bg-[#09090B] text-[#F3DC8A] border border-[#D4AF37]/60 shadow-sm"
                    : "bg-white text-stone-700 border border-[#DFD5C0] hover:border-[#B08A2D] hover:text-[#141416]"
                }`}
              >
                {t.categories[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Sort + Filter Toggle Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#E3D9C6] shadow-[0_6px_24px_rgba(20,20,22,0.04)] mb-7 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#9E781F] absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  locale === "ar"
                    ? "ابحث باسم المنتج أو اسم المحل (ملابس، أحذية، عطور...)"
                    : "Search by product or shop name..."
                }
                className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E3D9C6] text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#B08A2D]"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E3D9C6] text-sm font-medium text-stone-800 focus:outline-none focus:border-[#B08A2D]"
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
                  ? "bg-[#09090B] text-[#F3DC8A] border-[#D4AF37]/60"
                  : "bg-white text-stone-800 border-[#E3D9C6] hover:border-[#B08A2D]"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{t.filters.title}</span>
            </button>
          </div>

          {showFilters && (
            <div className="pt-4 border-t border-[#EFE8DA] grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-2">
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
                          ? "bg-[#09090B] text-[#F3DC8A] border-[#D4AF37]/60"
                          : "bg-[#FAF8F4] text-stone-700 border-[#E3D9C6] hover:border-[#B08A2D]"
                      }`}
                    >
                      {sz === "all" ? t.categories.all : sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-2">
                  {t.filters.color}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setColor("all")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      color === "all"
                        ? "bg-[#09090B] text-[#F3DC8A] border-[#D4AF37]/60"
                        : "bg-[#FAF8F4] text-stone-700 border-[#E3D9C6]"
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
                          ? "border-[#B08A2D] scale-110 ring-2 ring-[#D4AF37]/30"
                          : "border-stone-200"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-2">
                  {t.filters.priceRange}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder={t.filters.minPrice}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E3D9C6] text-xs"
                  />
                  <span className="text-stone-400">-</span>
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={t.filters.maxPrice}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E3D9C6] text-xs"
                  />
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFE8DA] text-stone-800 hover:bg-[#E3D9C6] text-xs font-semibold shrink-0"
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
                className="bg-white rounded-2xl border border-[#E3D9C6] overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-[#ECE5D8]" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 w-1/3 bg-[#ECE5D8] rounded" />
                  <div className="h-4 w-3/4 bg-[#ECE5D8] rounded" />
                  <div className="h-4 w-1/2 bg-[#ECE5D8] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E3D9C6] p-14 text-center">
            <p className="text-stone-600 font-medium">{t.filters.noResults}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-5 py-2 rounded-full bg-[#09090B] text-[#F3DC8A] text-xs font-semibold hover:bg-stone-800"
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
