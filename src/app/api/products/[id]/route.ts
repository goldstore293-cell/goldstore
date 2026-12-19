import { NextResponse } from "next/server";
import { getDb, mapProductRow, type RawProductRow } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = getDb();
  const row = db
    .prepare(`
      SELECT p.*, s.name_ar as shop_name_ar, s.name_en as shop_name_en
      FROM products p LEFT JOIN shops s ON p.shop_id = s.id
      WHERE p.id = ?
    `)
    .get(Number(id)) as RawProductRow | undefined;

  if (!row) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product: mapProductRow(row) });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const productId = Number(id);
  const body = await req.json();

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(productId);
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  db.prepare(`
    UPDATE products
    SET shop_id = ?, name_ar = ?, name_en = ?, description_ar = ?, description_en = ?,
        price = ?, original_price = ?, category = ?, sizes_json = ?, colors_json = ?,
        image_url = ?, stock = ?, featured = ?, is_new = ?
    WHERE id = ?
  `).run(
    Number(body.shop_id || 1),
    String(body.name_ar || "").trim(),
    String(body.name_en || "").trim(),
    String(body.description_ar || "").trim(),
    String(body.description_en || "").trim(),
    Number(body.price),
    body.original_price !== null && body.original_price !== "" && body.original_price !== undefined
      ? Number(body.original_price)
      : null,
    String(body.category || "women_clothing"),
    JSON.stringify(Array.isArray(body.sizes) ? body.sizes : ["S", "M", "L"]),
    JSON.stringify(Array.isArray(body.colors) ? body.colors : []),
    String(body.image_url || "/images/women-coat.jpg").trim(),
    Number(body.stock ?? 10),
    body.featured ? 1 : 0,
    body.is_new ? 1 : 0,
    productId
  );

  const updated = db
    .prepare(`
      SELECT p.*, s.name_ar as shop_name_ar, s.name_en as shop_name_en
      FROM products p LEFT JOIN shops s ON p.shop_id = s.id
      WHERE p.id = ?
    `)
    .get(productId) as RawProductRow;

  return NextResponse.json({ product: mapProductRow(updated) });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM products WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
