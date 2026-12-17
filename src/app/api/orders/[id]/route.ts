import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { attachOrderItems, getDb } from "@/lib/db";
import type { Order } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const orderId = Number(id);
  const body = await req.json();

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(orderId) as Record<string, unknown> | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const order_status = String(body.order_status || existing.order_status);
  const payment_status = String(body.payment_status || existing.payment_status);

  db.prepare(
    "UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?"
  ).run(order_status, payment_status, orderId);

  const updated = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(orderId) as unknown as Omit<Order, "items">;

  const [fullOrder] = attachOrderItems(db, [updated]);
  return NextResponse.json({ order: fullOrder });
}
