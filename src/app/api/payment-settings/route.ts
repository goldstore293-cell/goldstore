import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, getPaymentSettings } from "@/lib/db";

export async function GET() {
  const settings = getPaymentSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const db = getDb();

  db.prepare(`
    UPDATE payment_settings
    SET store_name_ar = ?,
        store_name_en = ?,
        support_phone = ?,
        currency_code = ?,
        currency_symbol_ar = ?,
        currency_symbol_en = ?,
        tax_rate = ?,
        free_shipping_threshold = ?,
        shipping_fee = ?,
        bank_name = ?,
        account_holder = ?,
        iban = ?,
        account_number = ?,
        palpay_account = ?,
        jawwal_pay_number = ?,
        paypal_email = ?,
        palpay_enabled = ?,
        jawwal_pay_enabled = ?,
        card_enabled = ?,
        bank_transfer_enabled = ?,
        cod_enabled = ?,
        stripe_public_key = ?,
        stripe_mode = ?,
        updated_at = datetime('now')
    WHERE id = 1
  `).run(
    String(body.store_name_ar || "Gold Store").trim(),
    String(body.store_name_en || "Gold Store").trim(),
    String(body.support_phone || "0566802016").trim(),
    String(body.currency_code || "ILS").trim(),
    String(body.currency_symbol_ar || "₪").trim(),
    String(body.currency_symbol_en || "₪").trim(),
    Number(body.tax_rate ?? 0.16),
    Number(body.free_shipping_threshold ?? 350),
    Number(body.shipping_fee ?? 20),
    String(body.bank_name || "").trim(),
    String(body.account_holder || "").trim(),
    String(body.iban || "").trim(),
    String(body.account_number || "").trim(),
    String(body.palpay_account || "").trim(),
    String(body.jawwal_pay_number || "").trim(),
    String(body.paypal_email || "").trim(),
    body.palpay_enabled ? 1 : 0,
    body.jawwal_pay_enabled ? 1 : 0,
    body.card_enabled ? 1 : 0,
    body.bank_transfer_enabled ? 1 : 0,
    body.cod_enabled ? 1 : 0,
    String(body.stripe_public_key || "").trim(),
    body.stripe_mode === "live" ? "live" : "test"
  );

  return NextResponse.json({ settings: getPaymentSettings() });
}
