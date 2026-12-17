import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { Order, OrderItem, PaymentSettings, Product, ProductColor } from "./types";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "store.db");

declare global {
  var __nooraDb: DatabaseSync | undefined;
}

function hashSeedPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_ar TEXT NOT NULL,
      description_en TEXT NOT NULL,
      price REAL NOT NULL,
      original_price REAL,
      category TEXT NOT NULL,
      sizes_json TEXT NOT NULL,
      colors_json TEXT NOT NULL,
      image_url TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 10,
      featured INTEGER NOT NULL DEFAULT 0,
      is_new INTEGER NOT NULL DEFAULT 0,
      rating REAL NOT NULL DEFAULT 4.8,
      reviews_count INTEGER NOT NULL DEFAULT 12,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_city TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping_fee REAL NOT NULL,
      tax_amount REAL NOT NULL,
      total REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      payment_reference TEXT NOT NULL DEFAULT '',
      order_status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name_ar TEXT NOT NULL,
      product_name_en TEXT NOT NULL,
      product_image TEXT NOT NULL,
      size TEXT NOT NULL,
      color_ar TEXT NOT NULL,
      color_en TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payment_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      store_name_ar TEXT NOT NULL,
      store_name_en TEXT NOT NULL,
      currency_code TEXT NOT NULL,
      currency_symbol_ar TEXT NOT NULL,
      currency_symbol_en TEXT NOT NULL,
      tax_rate REAL NOT NULL,
      free_shipping_threshold REAL NOT NULL,
      shipping_fee REAL NOT NULL,
      bank_name TEXT NOT NULL,
      account_holder TEXT NOT NULL,
      iban TEXT NOT NULL,
      account_number TEXT NOT NULL,
      palpay_account TEXT NOT NULL DEFAULT '',
      jawwal_pay_number TEXT NOT NULL DEFAULT '',
      paypal_email TEXT NOT NULL,
      palpay_enabled INTEGER NOT NULL DEFAULT 1,
      jawwal_pay_enabled INTEGER NOT NULL DEFAULT 1,
      card_enabled INTEGER NOT NULL DEFAULT 1,
      bank_transfer_enabled INTEGER NOT NULL DEFAULT 1,
      cod_enabled INTEGER NOT NULL DEFAULT 1,
      stripe_public_key TEXT NOT NULL DEFAULT '',
      stripe_mode TEXT NOT NULL DEFAULT 'test',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedDatabase(db: DatabaseSync) {
  const settingsCount = db
    .prepare("SELECT COUNT(*) as c FROM payment_settings")
    .get() as { c: number };

  if (settingsCount.c === 0) {
    db.prepare(`
      INSERT INTO payment_settings (
        id, store_name_ar, store_name_en, currency_code, currency_symbol_ar, currency_symbol_en,
        tax_rate, free_shipping_threshold, shipping_fee,
        bank_name, account_holder, iban, account_number,
        palpay_account, jawwal_pay_number, paypal_email,
        palpay_enabled, jawwal_pay_enabled, card_enabled, bank_transfer_enabled, cod_enabled,
        stripe_public_key, stripe_mode
      ) VALUES (
        1, 'Gold Store', 'Gold Store', 'ILS', '₪', '₪',
        0.16, 0, 20,
        'بنك فلسطين - Bank of Palestine', 'Gold Store', 'PS92 PALS 0000 0000 0400 1234 5678 9', '0400123456789',
        '0595854867', '0595854867', 'goldstore293@gmail.com',
        1, 1, 0, 1, 1,
        '', 'test'
      )
    `).run();
  }

  const userCount = db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number };
  if (userCount.c === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, phone, city, address)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run(
      "إدارة Gold Store",
      "goldstore293@gmail.com",
      hashSeedPassword("Admin123!"),
      "admin",
      "0595854867",
      "رام الله",
      "وسط البلد، شارع الإرسال"
    );
    insertUser.run(
      "سارة أحمد",
      "customer@goldstore.ps",
      hashSeedPassword("User123!"),
      "customer",
      "0598123456",
      "نابلس",
      "شارع رفيديا الرئيسي"
    );
  }

  const productCount = db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number };
  if (productCount.c === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        slug, name_ar, name_en, description_ar, description_en,
        price, original_price, category, sizes_json, colors_json,
        image_url, stock, featured, is_new, rating, reviews_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedProducts = [
      {
        slug: "camel-wool-trench-coat",
        name_ar: "معطف صوف كاميل فاخر بحزام",
        name_en: "Tailored Camel Wool Trench Coat",
        description_ar: "معطف طويل مصمم من الصوف الطبيعي الفاخر بقصة عصرية ناعمة مع حزام خصر قابل للتعديل، مثالي للأيام الباردة والمناسبات الأنيقة.",
        description_en: "Double-faced luxury wool trench coat with a refined silhouette and waist tie belt, crafted for effortless elegance across cool seasons.",
        price: 420,
        original_price: 520,
        category: "women",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: [
          { name_ar: "كاميل", name_en: "Camel", hex: "#C29B72" },
          { name_ar: "فحمي", name_en: "Charcoal", hex: "#2E2E30" },
          { name_ar: "عاجي", name_en: "Ivory", hex: "#EFECE6" },
        ],
        image_url: "/images/women-coat.jpg",
        stock: 18,
        featured: 1,
        is_new: 1,
        rating: 4.9,
        reviews_count: 42,
      },
      {
        slug: "charcoal-wool-overshirt",
        name_ar: "جاكيت أوفرشيرت رجالي رمادي فحمي",
        name_en: "Charcoal Tailored Wool Overshirt",
        description_ar: "جاكيت رجالي عملي وأنيق من مزيج الصوف الناعم بجيوب أمامية مخفية وأزرار مطفية، يناسب الإطلالات اليومية والكاجوال الراقي.",
        description_en: "Structured menswear overshirt tailored from a brushed wool blend with matte horn buttons and clean patch pockets for modern layering.",
        price: 260,
        original_price: 310,
        category: "men",
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: [
          { name_ar: "رمادي فحمي", name_en: "Charcoal", hex: "#37393D" },
          { name_ar: "زيتي داكن", name_en: "Deep Olive", hex: "#4A5243" },
          { name_ar: "كحلي", name_en: "Navy", hex: "#232F3E" },
        ],
        image_url: "/images/men-jacket.jpg",
        stock: 24,
        featured: 1,
        is_new: 1,
        rating: 4.8,
        reviews_count: 31,
      },
      {
        slug: "emerald-silk-midi-dress",
        name_ar: "فستان حرير زمردي متوسط الطول",
        name_en: "Flowing Emerald Silk Midi Dress",
        description_ar: "فستان انسيابي من الحرير الطبيعي بلون زمردي عميق وقصة أنثوية راقية تضفي لمسة فخامة هادئة على سهراتك ومناسباتك الخاصة.",
        description_en: "Fluid pure-silk midi dress in a rich emerald hue with delicate drape and timeless tailoring designed for evening sophistication.",
        price: 380,
        original_price: null,
        category: "women",
        sizes: ["XS", "S", "M", "L"],
        colors: [
          { name_ar: "زمردي", name_en: "Emerald", hex: "#14533C" },
          { name_ar: "أسود", name_en: "Noir", hex: "#1A1A1A" },
          { name_ar: "عنابي", name_en: "Burgundy", hex: "#5C1E2B" },
        ],
        image_url: "/images/women-dress.jpg",
        stock: 12,
        featured: 1,
        is_new: 1,
        rating: 5.0,
        reviews_count: 27,
      },
      {
        slug: "oatmeal-cashmere-sweater",
        name_ar: "كنزة كشمير رجالية مضلعة بلون الشوفان",
        name_en: "Oatmeal Ribbed Cashmere Sweater",
        description_ar: "كنزة فائقة النعومة محاكة من الكشمير الفاخر بنسيج مضلع أنيق يمنحك دفئاً مثالياً وخفة طوال اليوم.",
        description_en: "Ultra-soft ribbed crewneck sweater knitted from Grade-A cashmere in a warm oatmeal shade for lightweight, all-day warmth.",
        price: 290,
        original_price: 340,
        category: "men",
        sizes: ["S", "M", "L", "XL"],
        colors: [
          { name_ar: "شوفان", name_en: "Oatmeal", hex: "#D6CBBF" },
          { name_ar: "إسبريسو", name_en: "Espresso", hex: "#4B3A2F" },
          { name_ar: "رمادي فاتح", name_en: "Heather Grey", hex: "#A3A5A8" },
        ],
        image_url: "/images/men-knit.jpg",
        stock: 20,
        featured: 1,
        is_new: 0,
        rating: 4.9,
        reviews_count: 38,
      },
      {
        slug: "structured-leather-tote",
        name_ar: "حقيبة توت جلد طبيعي أسود بإبزيم ذهبي",
        name_en: "Structured Black Calfskin Tote Bag",
        description_ar: "حقيبة يومية فاخرة مصنوعة يدوياً من الجلد الطبيعي المطفي مع تفاصيل معدنية ذهبية ناعمة ومساحة داخلية منظمة للعمل والسفر.",
        description_en: "Architectural everyday tote crafted from matte Italian calfskin leather with subtle brushed gold hardware and organized interior compartments.",
        price: 450,
        original_price: 540,
        category: "accessories",
        sizes: ["One Size"],
        colors: [
          { name_ar: "أسود مطفي", name_en: "Matte Black", hex: "#1B1B1D" },
          { name_ar: "جملي", name_en: "Tan", hex: "#A9744F" },
        ],
        image_url: "/images/accessories-bag.jpg",
        stock: 9,
        featured: 1,
        is_new: 1,
        rating: 4.9,
        reviews_count: 54,
      },
      {
        slug: "ivory-linen-double-blazer",
        name_ar: "بليزر كتان عاجي بصفين من الأزرار",
        name_en: "Ivory Linen Double-Breasted Blazer",
        description_ar: "بليزر صيفي أنيق من الكتان الأوروبي المسامي بقصة محددة للكتفين، مثالي لإطلالات العمل والمناسبات النهارية.",
        description_en: "Crisp double-breasted blazer tailored from breathable European linen with softly structured shoulders for polished warm-weather dressing.",
        price: 320,
        original_price: null,
        category: "women",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: [
          { name_ar: "عاجي", name_en: "Ivory", hex: "#F2EFE9" },
          { name_ar: "رملي", name_en: "Sand", hex: "#D5C3AA" },
        ],
        image_url: "/images/women-blazer.jpg",
        stock: 15,
        featured: 0,
        is_new: 1,
        rating: 4.7,
        reviews_count: 19,
      },
      {
        slug: "cognac-suede-penny-loafers",
        name_ar: "حذاء لوفر شامواه كونياك مصنوع يدوياً",
        name_en: "Handcrafted Cognac Suede Loafers",
        description_ar: "حذاء لوفر كلاسيكي من جلد الشامواه الناعم بنعل مرن ومبطن يوفر راحة استثنائية وأناقة تدوم طويلاً.",
        description_en: "Artisan-crafted suede penny loafers featuring a cushioned leather footbed and flexible sole for refined daily comfort.",
        price: 280,
        original_price: 330,
        category: "footwear",
        sizes: ["40", "41", "42", "43", "44", "45"],
        colors: [
          { name_ar: "كونياك", name_en: "Cognac", hex: "#8B5A3C" },
          { name_ar: "بني داكن", name_en: "Dark Espresso", hex: "#3E2C23" },
        ],
        image_url: "/images/footwear-loafers.jpg",
        stock: 16,
        featured: 1,
        is_new: 0,
        rating: 4.8,
        reviews_count: 23,
      },
      {
        slug: "organic-cotton-kids-knit-set",
        name_ar: "طقم أطفال قطن عضوي (كارديجان وبنطال كتان)",
        name_en: "Kids Organic Cotton Knit & Linen Set",
        description_ar: "طقم أطفال مريح ولطيف على البشرة مكون من كارديجان قطن عضوي محبوك وبنطال كتان ناعم بألوان طبيعية دافئة.",
        description_en: "Gentle organic cotton knit cardigan paired with airy oatmeal linen trousers, designed for comfort and timeless boutique style.",
        price: 165,
        original_price: 195,
        category: "kids",
        sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
        colors: [
          { name_ar: "بيج طبيعي", name_en: "Natural Beige", hex: "#DCCBB6" },
          { name_ar: "أزرق سماوي", name_en: "Mist Blue", hex: "#9EB2BE" },
        ],
        image_url: "/images/kids-set.jpg",
        stock: 22,
        featured: 0,
        is_new: 1,
        rating: 4.9,
        reviews_count: 16,
      },
    ];

    for (const p of seedProducts) {
      insertProduct.run(
        p.slug,
        p.name_ar,
        p.name_en,
        p.description_ar,
        p.description_en,
        p.price,
        p.original_price,
        p.category,
        JSON.stringify(p.sizes),
        JSON.stringify(p.colors),
        p.image_url,
        p.stock,
        p.featured,
        p.is_new,
        p.rating,
        p.reviews_count
      );
    }
  }

  const orderCount = db.prepare("SELECT COUNT(*) as c FROM orders").get() as { c: number };
  if (orderCount.c === 0) {
    const customer = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get("customer@goldstore.ps") as { id: number } | undefined;
    const firstProd = db
      .prepare("SELECT id, name_ar, name_en, image_url, price FROM products LIMIT 1")
      .get() as { id: number; name_ar: string; name_en: string; image_url: string; price: number } | undefined;

    if (customer && firstProd) {
      const subtotal = firstProd.price;
      const shippingFee = 0;
      const taxAmount = Number((subtotal * 0.16).toFixed(2));
      const total = Number((subtotal + shippingFee + taxAmount).toFixed(2));

      const res = db
        .prepare(`
          INSERT INTO orders (
            order_number, user_id, customer_name, customer_email, customer_phone,
            shipping_city, shipping_address, subtotal, shipping_fee, tax_amount, total,
            payment_method, payment_status, payment_reference, order_status, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          "GS-2026-1001",
          customer.id,
          "سارة أحمد",
          "customer@goldstore.ps",
          "0598123456",
          "نابلس",
          "شارع رفيديا الرئيسي",
          subtotal,
          shippingFee,
          taxAmount,
          total,
          "palpay",
          "paid",
          "PALPAY-884120",
          "shipped",
          "يرجى الاتصال قبل التوصيل"
        );

      db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name_ar, product_name_en, product_image,
          size, color_ar, color_en, quantity, unit_price
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        Number(res.lastInsertRowid),
        firstProd.id,
        firstProd.name_ar,
        firstProd.name_en,
        firstProd.image_url,
        "M",
        "كاميل",
        "Camel",
        1,
        firstProd.price
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (!global.__nooraDb) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    initSchema(db);
    seedDatabase(db);
    global.__nooraDb = db;
  }
  return global.__nooraDb;
}

interface RawProductRow {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: number;
  original_price: number | null;
  category: Product["category"];
  sizes_json: string;
  colors_json: string;
  image_url: string;
  stock: number;
  featured: number;
  is_new: number;
  rating: number;
  reviews_count: number;
  created_at: string;
}

export function mapProductRow(row: RawProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name_ar: row.name_ar,
    name_en: row.name_en,
    description_ar: row.description_ar,
    description_en: row.description_en,
    price: row.price,
    original_price: row.original_price,
    category: row.category,
    sizes: JSON.parse(row.sizes_json || "[]") as string[],
    colors: JSON.parse(row.colors_json || "[]") as ProductColor[],
    image_url: row.image_url,
    stock: row.stock,
    featured: Boolean(row.featured),
    is_new: Boolean(row.is_new),
    rating: row.rating,
    reviews_count: row.reviews_count,
    created_at: row.created_at,
  };
}

export function getPaymentSettings(): PaymentSettings {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM payment_settings WHERE id = 1")
    .get() as Record<string, unknown>;

  return {
    id: Number(row.id),
    store_name_ar: String(row.store_name_ar),
    store_name_en: String(row.store_name_en),
    currency_code: String(row.currency_code),
    currency_symbol_ar: String(row.currency_symbol_ar),
    currency_symbol_en: String(row.currency_symbol_en),
    tax_rate: Number(row.tax_rate),
    free_shipping_threshold: Number(row.free_shipping_threshold),
    shipping_fee: Number(row.shipping_fee),
    bank_name: String(row.bank_name),
    account_holder: String(row.account_holder),
    iban: String(row.iban),
    account_number: String(row.account_number),
    palpay_account: String(row.palpay_account ?? ""),
    jawwal_pay_number: String(row.jawwal_pay_number ?? ""),
    paypal_email: String(row.paypal_email ?? ""),
    palpay_enabled: Boolean(row.palpay_enabled ?? 1),
    jawwal_pay_enabled: Boolean(row.jawwal_pay_enabled ?? 1),
    card_enabled: Boolean(row.card_enabled ?? 0),
    bank_transfer_enabled: Boolean(row.bank_transfer_enabled ?? 1),
    cod_enabled: Boolean(row.cod_enabled ?? 1),
    stripe_public_key: String(row.stripe_public_key ?? ""),
    stripe_mode: row.stripe_mode === "live" ? "live" : "test",
    updated_at: String(row.updated_at),
  };
}

export function attachOrderItems(db: DatabaseSync, orders: Omit<Order, "items">[]): Order[] {
  const stmt = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
  return orders.map((o) => ({
    ...o,
    items: stmt.all(o.id) as unknown as OrderItem[],
  }));
}
