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
  RefreshCw,
} from "lucide-react";
import type { Product, ProductCategory } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";

const CATEGORIES: Array<"all" | ProductCategory> = [
  "all",
  "women",
  "men",
  "kids",
  "accessories",
  "footwear",
];

const SIZES = ["all", "XS", "S", "M", "L", "XL", "XXL", "One Size", "40", "42", "44", "4-5Y", "6-7Y"];

export function StorefrontClient() {
  const { locale, t } = useStore();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") as ProductCategory | null;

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
  }, [category, search, size, color, minPrice, maxPrice, sort]);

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
    setCategory("all");
    setSearch("");
    setSize("all");
    setColor("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
  };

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
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/40 to-stone-950/20" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-stone-100 text-xs font-semibold tracking-wider border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-[#D8B48A]" />
              {t.hero.badge}
            </span>

            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.15] font-serif-display">
              {t.hero.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-stone-200/90 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#catalog"
                className="px-7 py-3.5 rounded-full bg-white text-stone-950 text-sm font-bold hover:bg-stone-100 transition-colors shadow-lg"
              >
                {t.hero.ctaPrimary}
              </a>
              <button
                type="button"
                onClick={() => {
                  setCategory("accessories");
                  document
                    .getElementById("catalog")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-7 py-3.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/30 text-sm font-semibold hover:bg-white/25 transition-colors"
              >
                {t.hero.ctaSecondary}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition Strip */}
      <section className="bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-start">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-[#9A7B56]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-stone-900">
                {locale === "ar" ? "توريد وتوصيل سريع للمحلات" : "Fast Supply to Retail Shops"}
              </div>
              <div className="text-xs text-stone-500">
                {locale === "ar"
                  ? "توصيل ثابت 20 ₪ لجميع المناطق والمدن"
                  : "Flat-rate ₪20 delivery to all cities"}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-[#9A7B56]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-stone-900">
                {locale === "ar" ? "دفع آمن ومريح للتجار" : "Flexible B2B Payments"}
              </div>
              <div className="text-xs text-stone-500">
                {locale === "ar"
                  ? "محفظة بال بي (PalPay)، جوال بي (Jawwal Pay)، تحويل بنكي"
                  : "PalPay, Jawwal Pay, Bank Transfer & COD"}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-[#9A7B56]">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-stone-900">
                {locale === "ar" ? "موديلات حصرية للمحلات" : "Exclusive Boutique Styles"}
              </div>
              <div className="text-xs text-stone-500">
                {locale === "ar"
                  ? "ملابس، أحذية وحقائب عصرية بكميات مرنة (قطعة أو دزينة)"
                  : "Apparel, footwear & bags in flexible single or pack quantities"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section
        id="catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8"
      >
        {/* Header & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif-display">
              {t.nav.shop}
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
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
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
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.filters.searchPlaceholder}
                className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
              />
            </div>

            {/* Sort */}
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

            {/* Filter Toggle */}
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

          {/* Expanded Filters */}
          {showFilters && (
            <div className="pt-4 border-t border-stone-100 grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Size */}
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

              {/* Color */}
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

              {/* Price Range + Reset */}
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

      {/* Quick View Modal */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
