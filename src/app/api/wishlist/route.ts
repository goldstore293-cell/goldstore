import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ productIds: [] });
  }
  const db = getDb();
  const rows = db
    .prepare("SELECT product_id FROM wishlist WHERE user_id = ?")
    .all(user.id) as { product_id: number }[];
  return NextResponse.json({ productIds: rows.map((r) => r.product_id) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }
  const body = await req.json();
  const productId = Number(body.productId);
  if (!productId) {
    return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
  }

  const db = getDb();
  const exists = db
    .prepare("SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ?")
    .get(user.id, productId);

  if (exists) {
    db.prepare("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?").run(
      user.id,
      productId
    );
    return NextResponse.json({ wished: false });
  } else {
    db.prepare(
      "INSERT OR IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)"
    ).run(user.id, productId);
    return NextResponse.json({ wished: true });
  }
}
