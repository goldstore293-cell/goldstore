import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { attachOrderItems, getDb, getPaymentSettings } from "@/lib/db";
import type { Order, PaymentMethod, PaymentStatus } from "@/lib/types";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  const db = getDb();
  let rows: Omit<Order, "items">[];
  if (user.role === "admin" && scope === "all") {
    rows = db
      .prepare("SELECT * FROM orders ORDER BY id DESC")
      .all() as unknown as Omit<Order, "items">[];
  } else {
    rows = db
      .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC")
      .all(user.id) as unknown as Omit<Order, "items">[];
  }

  return NextResponse.json({ orders: attachOrderItems(db, rows) });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();

    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const customer_name = String(body.customer_name || "").trim();
    const customer_email = String(body.customer_email || "").trim();
    const customer_phone = String(body.customer_phone || "").trim();
    const shipping_city = String(body.shipping_city || "").trim();
    const shipping_address = String(body.shipping_address || "").trim();
    const payment_method = String(body.payment_method || "palpay") as PaymentMethod;
    const notes = String(body.notes || "").trim();
    const cardLast4 = String(body.card_last4 || "").trim();
    const transferRef = String(body.transfer_reference || "").trim();

    if (
      !customer_name ||
      !customer_email ||
      !customer_phone ||
      !shipping_city ||
      !shipping_address
    ) {
      return NextResponse.json(
        { error: "All shipping fields are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const settings = getPaymentSettings();

    let subtotal = 0;
    const verifiedItems: Array<{
      product_id: number;
      shop_name_ar: string;
      shop_name_en: string;
      product_name_ar: string;
      product_name_en: string;
      product_image: string;
      size: string;
      color_ar: string;
      color_en: string;
      quantity: number;
      unit_price: number;
    }> = [];

    for (const item of items) {
      const productId = Number(item.productId);
      const qty = Math.max(1, Number(item.quantity || 1));
      const prod = db
        .prepare(`
          SELECT p.id, p.name_ar, p.name_en, p.image_url, p.price, p.stock,
                 COALESCE(s.name_ar, 'Gold Store') as shop_name_ar,
                 COALESCE(s.name_en, 'Gold Store') as shop_name_en
          FROM products p
          LEFT JOIN shops s ON p.shop_id = s.id
          WHERE p.id = ?
        `)
        .get(productId) as
        | {
            id: number;
            name_ar: string;
            name_en: string;
            image_url: string;
            price: number;
            stock: number;
            shop_name_ar: string;
            shop_name_en: string;
          }
        | undefined;

      if (!prod) {
        return NextResponse.json(
          { error: `Product #${productId} not found` },
          { status: 400 }
        );
      }
      if (prod.stock < qty) {
        return NextResponse.json(
          { error: `Insufficient stock for ${prod.name_en}` },
          { status: 400 }
        );
      }

      subtotal += prod.price * qty;
      verifiedItems.push({
        product_id: prod.id,
        shop_name_ar: prod.shop_name_ar,
        shop_name_en: prod.shop_name_en,
        product_name_ar: prod.name_ar,
        product_name_en: prod.name_en,
        product_image: prod.image_url,
        size: String(item.size || "M"),
        color_ar: String(item.color?.name_ar || "افتراضي"),
        color_en: String(item.color?.name_en || "Default"),
        quantity: qty,
        unit_price: prod.price,
      });
    }

    const shipping_fee =
      settings.free_shipping_threshold > 0 && subtotal >= settings.free_shipping_threshold
        ? 0
        : settings.shipping_fee;
    const tax_amount = Number((subtotal * settings.tax_rate).toFixed(2));
    const total = Number((subtotal + shipping_fee + tax_amount).toFixed(2));

    let payment_status: PaymentStatus = "pending";
    let payment_reference = "";

    if (payment_method === "card") {
      payment_status = "paid";
      payment_reference = `CARD-${cardLast4 || "4242"}-${Math.floor(1000 + Math.random() * 9000)}`;
    } else if (payment_method === "palpay") {
      payment_status = "awaiting_verification";
      payment_reference = transferRef || `PALPAY-${Date.now().toString().slice(-6)}`;
    } else if (payment_method === "jawwal_pay") {
      payment_status = "awaiting_verification";
      payment_reference = transferRef || `JAWWAL-${Date.now().toString().slice(-6)}`;
    } else if (payment_method === "bank_transfer") {
      payment_status = "awaiting_verification";
      payment_reference = transferRef || `BANK-${Date.now().toString().slice(-6)}`;
    } else {
      payment_status = "pending";
      payment_reference = "COD";
    }

    const order_number = `GS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const initialOrderStatus = payment_method === "card" ? "confirmed" : "pending";

    const orderRes = db
      .prepare(`
        INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_phone,
          shipping_city, shipping_address, subtotal, shipping_fee, tax_amount, total,
          payment_method, payment_status, payment_reference, order_status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        order_number,
        user?.id ?? null,
        customer_name,
        customer_email,
        customer_phone,
        shipping_city,
        shipping_address,
        subtotal,
        shipping_fee,
        tax_amount,
        total,
        payment_method,
        payment_status,
        payment_reference,
        initialOrderStatus,
        notes
      );

    const orderId = Number(orderRes.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, shop_name_ar, shop_name_en, product_name_ar, product_name_en, product_image,
        size, color_ar, color_en, quantity, unit_price
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const deductStock = db.prepare(
      "UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?"
    );

    for (const vi of verifiedItems) {
      insertItem.run(
        orderId,
        vi.product_id,
        vi.shop_name_ar,
        vi.shop_name_en,
        vi.product_name_ar,
        vi.product_name_en,
        vi.product_image,
        vi.size,
        vi.color_ar,
        vi.color_en,
        vi.quantity,
        vi.unit_price
      );
      deductStock.run(vi.quantity, vi.product_id);
    }

    const createdRow = db
      .prepare("SELECT * FROM orders WHERE id = ?")
      .get(orderId) as unknown as Omit<Order, "items">;

    const [fullOrder] = attachOrderItems(db, [createdRow]);
    return NextResponse.json({ order: fullOrder }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}
