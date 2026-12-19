import { NextResponse } from "next/server";
import { getDb, getShopsWithCount } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const shops = getShopsWithCount();
    return NextResponse.json({ shops });
  } catch (err) {
    console.error("GET /api/shops error:", err);
    return NextResponse.json({ error: "Failed to load shops" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const name_ar = String(body.name_ar || "").trim();
    const name_en = String(body.name_en || "").trim();
    const description_ar = String(body.description_ar || "").trim();
    const description_en = String(body.description_en || "").trim();
    const specialty = String(body.specialty || "women_clothing");
    const city = String(body.city || "").trim();
    const image_url = String(body.image_url || "/images/women-coat.jpg").trim();

    if (!name_ar || !name_en) {
      return NextResponse.json({ error: "Shop name (AR & EN) required" }, { status: 400 });
    }

    const baseSlug = name_en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug || "shop"}-${Date.now().toString(36)}`;

    const db = getDb();
    const res = db
      .prepare(`
        INSERT INTO shops (slug, name_ar, name_en, description_ar, description_en, specialty, city, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(slug, name_ar, name_en, description_ar, description_en, specialty, city, image_url);

    const created = db
      .prepare("SELECT * FROM shops WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    return NextResponse.json({ shop: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/shops error:", err);
    return NextResponse.json({ error: "Failed to create shop" }, { status: 500 });
  }
}
