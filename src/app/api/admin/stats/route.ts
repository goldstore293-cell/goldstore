import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const db = getDb();
  const revenueRow = db
    .prepare(
      "SELECT COALESCE(SUM(total), 0) as totalRevenue, COUNT(*) as totalOrders FROM orders WHERE order_status != 'cancelled'"
    )
    .get() as { totalRevenue: number; totalOrders: number };

  const pendingRow = db
    .prepare(
      "SELECT COUNT(*) as pendingOrders FROM orders WHERE order_status IN ('pending', 'confirmed', 'processing')"
    )
    .get() as { pendingOrders: number };

  const productsRow = db
    .prepare("SELECT COUNT(*) as totalProducts FROM products")
    .get() as { totalProducts: number };

  const lowStockRow = db
    .prepare("SELECT COUNT(*) as lowStock FROM products WHERE stock <= 10")
    .get() as { lowStock: number };

  const customersRow = db
    .prepare("SELECT COUNT(*) as totalCustomers FROM users WHERE role = 'customer'")
    .get() as { totalCustomers: number };

  return NextResponse.json({
    stats: {
      totalRevenue: Number(revenueRow.totalRevenue.toFixed(2)),
      totalOrders: revenueRow.totalOrders,
      pendingOrders: pendingRow.pendingOrders,
      totalProducts: productsRow.totalProducts,
      lowStock: lowStockRow.lowStock,
      totalCustomers: customersRow.totalCustomers,
    },
  });
}
