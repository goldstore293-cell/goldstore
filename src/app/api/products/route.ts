import { NextResponse } from "next/server";
import { getDb, mapProductRow, type RawProductRow } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { Product } from "@/lib/types";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || "";
    const shopId = Number(searchParams.get("shopId") || 0);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const size = searchParams.get("size") || "";
    const color = (searchParams.get("color") || "").trim().toLowerCase();
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const sort = searchParams.get("sort") || "featured";

    const db = getDb();
    const rows = db
      .prepare(`
        SELECT p.*, s.name_ar as shop_name_ar, s.name_en as shop_name_en
        FROM products p
        LEFT JOIN shops s ON p.shop_id = s.id
        ORDER BY p.id DESC
      `)
      .all() as RawProductRow[];

    let products: Product[] = rows.map(mapProductRow);

    if (shopId > 0) {
      products = products.filter((p) => p.shop_id === shopId);
    }
    if (category && category !== "all") {
      products = products.filter((p) => p.category === category);
    }
    if (search) {
      products = products.filter(
        (p) =>
          p.name_ar.toLowerCase().includes(search) ||
          p.name_en.toLowerCase().includes(search) ||
          p.shop_name_ar.toLowerCase().includes(search) ||
          p.shop_name_en.toLowerCase().includes(search) ||
          p.description_ar.toLowerCase().includes(search) ||
          p.description_en.toLowerCase().includes(search)
      );
    }
    if (size && size !== "all") {
      products = products.filter((p) => p.sizes.includes(size));
    }
    if (color && color !== "all") {
      products = products.filter((p) =>
        p.colors.some(
          (c) =>
            c.name_en.toLowerCase() === color ||
            c.name_ar.toLowerCase() === color ||
            c.hex.toLowerCase() === color
        )
      );
    }
    if (minPrice > 0) {
      products = products.filter((p) => p.price >= minPrice);
    }
    if (maxPrice > 0) {
      products = products.filter((p) => p.price <= maxPrice);
    }

    if (sort === "price_asc") {
      products.sort((a, b) => a.price - b.price);
    } else if (sort === "price_desc") {
      products.sort((a, b) => b.price - a.price);
    } else if (sort === "newest") {
      products.sort((a, b) => b.id - a.id);
    } else {
      products.sort((a, b) => Number(b.featured) - Number(a.featured) || b.id - a.id);
    }

    return NextResponse.json({ products });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const shop_id = Number(body.shop_id || 1);
    const name_ar = String(body.name_ar || "").trim();
    const name_en = String(body.name_en || "").trim();
    const description_ar = String(body.description_ar || "").trim();
    const description_en = String(body.description_en || "").trim();
    const price = Number(body.price);
    const original_price =
      body.original_price !== null && body.original_price !== "" && body.original_price !== undefined
        ? Number(body.original_price)
        : null;
    const category = String(body.category || "women_clothing");
    const sizes = Array.isArray(body.sizes) ? body.sizes : ["S", "M", "L"];
    const colors = Array.isArray(body.colors) && body.colors.length > 0
      ? body.colors
      : [{ name_ar: "أسود", name_en: "Black", hex: "#1B1B1D" }];
    const image_url = String(body.image_url || "/images/women-coat.jpg").trim();
    const stock = Number(body.stock ?? 10);
    const featured = body.featured ? 1 : 0;
    const is_new = body.is_new ? 1 : 0;

    if (!name_ar || !name_en || Number.isNaN(price) || price <= 0) {
      return NextResponse.json({ error: "Invalid product details" }, { status: 400 });
    }

    const baseSlug = name_en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug || "item"}-${Date.now().toString(36)}`;

    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO products (
          shop_id, slug, name_ar, name_en, description_ar, description_en,
          price, original_price, category, sizes_json, colors_json,
          image_url, stock, featured, is_new
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        shop_id,
        slug,
        name_ar,
        name_en,
        description_ar,
        description_en,
        price,
        original_price,
        category,
        JSON.stringify(sizes),
        JSON.stringify(colors),
        image_url,
        stock,
        featured,
        is_new
      );

    const created = db
      .prepare(`
        SELECT p.*, s.name_ar as shop_name_ar, s.name_en as shop_name_en
        FROM products p LEFT JOIN shops s ON p.shop_id = s.id
        WHERE p.id = ?
      `)
      .get(Number(res.lastInsertRowid)) as RawProductRow;

    return NextResponse.json({ product: mapProductRow(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
