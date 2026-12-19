import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const shopId = Number(id);
  const body = await req.json();

  const db = getDb();
  const existing = db.prepare("SELECT id FROM shops WHERE id = ?").get(shopId);
  if (!existing) {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }

  db.prepare(`
    UPDATE shops
    SET name_ar = ?, name_en = ?, description_ar = ?, description_en = ?,
        specialty = ?, city = ?, image_url = ?
    WHERE id = ?
  `).run(
    String(body.name_ar || "").trim(),
    String(body.name_en || "").trim(),
    String(body.description_ar || "").trim(),
    String(body.description_en || "").trim(),
    String(body.specialty || "women_clothing"),
    String(body.city || "").trim(),
    String(body.image_url || "/images/women-coat.jpg").trim(),
    shopId
  );

  const updated = db.prepare("SELECT * FROM shops WHERE id = ?").get(shopId);
  return NextResponse.json({ shop: updated });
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
  db.prepare("DELETE FROM shops WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
