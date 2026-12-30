import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { Order, OrderItem, PaymentSettings, Product, ProductColor, Shop } from "./types";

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

    CREATE TABLE IF NOT EXISTS shops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_ar TEXT NOT NULL DEFAULT '',
      description_en TEXT NOT NULL DEFAULT '',
      specialty TEXT NOT NULL DEFAULT 'women_clothing',
      city TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '/images/women-coat.jpg',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shop_id INTEGER NOT NULL DEFAULT 1,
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
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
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
      shop_name_ar TEXT NOT NULL DEFAULT '',
      shop_name_en TEXT NOT NULL DEFAULT '',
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
      support_phone TEXT NOT NULL DEFAULT '0566802016',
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
      card_enabled INTEGER NOT NULL DEFAULT 0,
      bank_transfer_enabled INTEGER NOT NULL DEFAULT 1,
      cod_enabled INTEGER NOT NULL DEFAULT 0,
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
        id, store_name_ar, store_name_en, support_phone, currency_code, currency_symbol_ar, currency_symbol_en,
        tax_rate, free_shipping_threshold, shipping_fee,
        bank_name, account_holder, iban, account_number,
        palpay_account, jawwal_pay_number, paypal_email,
        palpay_enabled, jawwal_pay_enabled, card_enabled, bank_transfer_enabled, cod_enabled,
        stripe_public_key, stripe_mode
      ) VALUES (
        1, 'Gold Store', 'Gold Store', '0566802016', 'ILS', '₪', '₪',
        0, 0, 20,
        'بنك فلسطين - Bank of Palestine', 'Gold Store', 'PS92 PALS 0000 0000 0400 1234 5678 9', '0400123456789',
        '0595854867', '0595854867', 'goldstore293@gmail.com',
        1, 1, 0, 1, 0,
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
      "0566802016",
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

  const shopCount = db.prepare("SELECT COUNT(*) as c FROM shops").get() as { c: number };
  if (shopCount.c === 0) {
    const insertShop = db.prepare(`
      INSERT INTO shops (slug, name_ar, name_en, description_ar, description_en, specialty, city, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedShops = [
      {
        slug: "layla-women-boutique",
        name_ar: "بوتيك ليلى للملابس النسائية",
        name_en: "Layla Women's Boutique",
        description_ar: "أحدث المعاطف والفساتين والبليزرات النسائية العصرية بخامات راقية.",
        description_en: "Modern coats, silk dresses, and tailored blazers for women.",
        specialty: "women_clothing",
        city: "رام الله",
        image_url: "/images/women-coat.jpg",
      },
      {
        slug: "class-menswear",
        name_ar: "محل كلاس للملابس الرجالية",
        name_en: "Class Menswear Store",
        description_ar: "تشكيلة مميزة من الجاكيتات والكنزات والملابس الرجالية الأنيقة.",
        description_en: "Refined jackets, knitwear, and contemporary menswear essentials.",
        specialty: "men_clothing",
        city: "نابلس",
        image_url: "/images/men-jacket.jpg",
      },
      {
        slug: "elegance-shoes-gallery",
        name_ar: "معرض الأناقة للأحذية الرجالية والنسائية",
        name_en: "Elegance Footwear Gallery",
        description_ar: "أحذية رجالية ونسائية جلدية وشامواه مريحة وعصرية لجميع المناسبات.",
        description_en: "Handcrafted leather and suede footwear for men and women.",
        specialty: "men_shoes",
        city: "الخليل",
        image_url: "/images/footwear-loafers.jpg",
      },
      {
        slug: "little-stars-kids",
        name_ar: "عالم الصغار لملابس الأطفال",
        name_en: "Little Stars Kids Wear",
        description_ar: "أطقم وملابس أطفال قطنية مريحة وأنيقة لجميع الأعمار.",
        description_en: "Soft organic cotton outfits and boutique clothing for kids.",
        specialty: "kids_clothing",
        city: "بيت لحم",
        image_url: "/images/kids-set.jpg",
      },
      {
        slug: "royal-scents-bags",
        name_ar: "دار العطور والحقائب الفاخرة",
        name_en: "Royal Perfumes & Bags",
        description_ar: "أرقى العطور الثابتة والحقائب الجلدية النسائية العصرية.",
        description_en: "Signature long-lasting perfumes and structured leather bags.",
        specialty: "perfumes",
        city: "رام الله",
        image_url: "/images/accessories-bag.jpg",
      },
    ];

    for (const s of seedShops) {
      insertShop.run(
        s.slug,
        s.name_ar,
        s.name_en,
        s.description_ar,
        s.description_en,
        s.specialty,
        s.city,
        s.image_url
      );
    }
  }

  const productCount = db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number };
  if (productCount.c === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        shop_id, slug, name_ar, name_en, description_ar, description_en,
        price, original_price, category, sizes_json, colors_json,
        image_url, stock, featured, is_new, rating, reviews_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedProducts = [
      {
        shop_id: 1,
        slug: "camel-wool-trench-coat",
        name_ar: "معطف صوف كاميل فاخر بحزام",
        name_en: "Tailored Camel Wool Trench Coat",
        description_ar: "معطف نسائي طويل من الصوف الفاخر بقصة عصرية ناعمة مع حزام خصر.",
        description_en: "Double-faced luxury wool trench coat with a refined silhouette and waist tie belt.",
        price: 380,
        original_price: 460,
        category: "women_clothing",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: [
          { name_ar: "كاميل", name_en: "Camel", hex: "#C29B72" },
          { name_ar: "فحمي", name_en: "Charcoal", hex: "#2E2E30" },
        ],
        image_url: "/images/women-coat.jpg",
        stock: 18,
        featured: 1,
        is_new: 1,
        rating: 4.9,
        reviews_count: 42,
      },
      {
        shop_id: 1,
        slug: "emerald-silk-midi-dress",
        name_ar: "فستان حرير زمردي متوسط الطول",
        name_en: "Flowing Emerald Silk Midi Dress",
        description_ar: "فستان نسائي انسيابي بلون زمردي عميق وقصة أنثوية راقية للمناسبات.",
        description_en: "Fluid pure-silk midi dress in a rich emerald hue for evening elegance.",
        price: 340,
        original_price: null,
        category: "women_clothing",
        sizes: ["XS", "S", "M", "L"],
        colors: [
          { name_ar: "زمردي", name_en: "Emerald", hex: "#14533C" },
          { name_ar: "أسود", name_en: "Noir", hex: "#1A1A1A" },
        ],
        image_url: "/images/women-dress.jpg",
        stock: 12,
        featured: 1,
        is_new: 1,
        rating: 5.0,
        reviews_count: 27,
      },
      {
        shop_id: 1,
        slug: "ivory-linen-double-blazer",
        name_ar: "بليزر كتان عاجي بصفين من الأزرار",
        name_en: "Ivory Linen Double-Breasted Blazer",
        description_ar: "بليزر نسائي أنيق من الكتان المسامي لإطلالات العمل والمناسبات النهارية.",
        description_en: "Crisp double-breasted linen blazer with softly structured shoulders.",
        price: 290,
        original_price: null,
        category: "women_clothing",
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
        shop_id: 2,
        slug: "charcoal-wool-overshirt",
        name_ar: "جاكيت أوفرشيرت رجالي رمادي فحمي",
        name_en: "Charcoal Tailored Wool Overshirt",
        description_ar: "جاكيت رجالي عملي وأنيق من مزيج الصوف الناعم بجيوب أمامية.",
        description_en: "Structured menswear overshirt tailored from a brushed wool blend.",
        price: 240,
        original_price: 290,
        category: "men_clothing",
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: [
          { name_ar: "رمادي فحمي", name_en: "Charcoal", hex: "#37393D" },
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
        shop_id: 2,
        slug: "oatmeal-cashmere-sweater",
        name_ar: "كنزة كشمير رجالية مضلعة بلون الشوفان",
        name_en: "Oatmeal Ribbed Cashmere Sweater",
        description_ar: "كنزة رجالية فائقة النعومة محاكة بنسيج مضلع أنيق ودفء مثالي.",
        description_en: "Ultra-soft ribbed crewneck sweater in a warm oatmeal shade.",
        price: 260,
        original_price: 310,
        category: "men_clothing",
        sizes: ["S", "M", "L", "XL"],
        colors: [
          { name_ar: "شوفان", name_en: "Oatmeal", hex: "#D6CBBF" },
          { name_ar: "إسبريسو", name_en: "Espresso", hex: "#4B3A2F" },
        ],
        image_url: "/images/men-knit.jpg",
        stock: 20,
        featured: 1,
        is_new: 0,
        rating: 4.9,
        reviews_count: 38,
      },
      {
        shop_id: 3,
        slug: "cognac-suede-penny-loafers",
        name_ar: "حذاء لوفر رجالي شامواه كونياك",
        name_en: "Men's Cognac Suede Penny Loafers",
        description_ar: "حذاء رجالي كلاسيكي من جلد الشامواه الناعم بنعل مرن ومريح طوال اليوم.",
        description_en: "Artisan-crafted men's suede penny loafers with cushioned leather footbed.",
        price: 250,
        original_price: 300,
        category: "men_shoes",
        sizes: ["40", "41", "42", "43", "44", "45"],
        colors: [
          { name_ar: "كونياك", name_en: "Cognac", hex: "#8B5A3C" },
          { name_ar: "بني داكن", name_en: "Dark Espresso", hex: "#3E2C23" },
        ],
        image_url: "/images/footwear-loafers.jpg",
        stock: 16,
        featured: 1,
        is_new: 1,
        rating: 4.8,
        reviews_count: 23,
      },
      {
        shop_id: 3,
        slug: "women-classic-suede-loafers",
        name_ar: "حذاء نسائي شامواه كلاسيكي مريح",
        name_en: "Women's Classic Suede Loafers",
        description_ar: "حذاء نسائي أنيق وخفيف للاستخدام اليومي والعمل بلمسة فخامة ناعمة.",
        description_en: "Lightweight and elegant women's suede loafers crafted for everyday comfort.",
        price: 220,
        original_price: 260,
        category: "women_shoes",
        sizes: ["36", "37", "38", "39", "40"],
        colors: [
          { name_ar: "كونياك", name_en: "Cognac", hex: "#8B5A3C" },
          { name_ar: "أسود", name_en: "Black", hex: "#1B1B1D" },
        ],
        image_url: "/images/footwear-loafers.jpg",
        stock: 14,
        featured: 1,
        is_new: 1,
        rating: 4.9,
        reviews_count: 18,
      },
      {
        shop_id: 4,
        slug: "organic-cotton-kids-knit-set",
        name_ar: "طقم أطفال قطن عضوي (كارديجان وبنطال كتان)",
        name_en: "Kids Organic Cotton Knit & Linen Set",
        description_ar: "طقم أطفال مريح ولطيف على البشرة مكون من كارديجان وبنطال كتان بألوان دافئة.",
        description_en: "Gentle organic cotton knit cardigan paired with airy oatmeal linen trousers.",
        price: 150,
        original_price: 185,
        category: "kids_clothing",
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
      {
        shop_id: 5,
        slug: "structured-leather-tote",
        name_ar: "حقيبة توت جلد طبيعي أسود بإبزيم ذهبي",
        name_en: "Structured Black Calfskin Tote Bag",
        description_ar: "حقيبة نسائية يومية فاخرة من الجلد المطفي مع تفاصيل ذهبية ناعمة.",
        description_en: "Architectural everyday tote crafted from matte leather with brushed gold hardware.",
        price: 360,
        original_price: 420,
        category: "bags",
        sizes: ["One Size"],
        colors: [
          { name_ar: "أسود مطفي", name_en: "Matte Black", hex: "#1B1B1D" },
          { name_ar: "جملي", name_en: "Tan", hex: "#A9744F" },
        ],
        image_url: "/images/accessories-bag.jpg",
        stock: 10,
        featured: 1,
        is_new: 1,
        rating: 4.9,
        reviews_count: 54,
      },
      {
        shop_id: 5,
        slug: "gold-amber-oud-perfume",
        name_ar: "عطر جولد عنبر وعود فاخر — 100 مل",
        name_en: "Gold Amber & Oud Eau de Parfum — 100ml",
        description_ar: "عطر شرقي فرنسي ثابت وفواح بمزيج العنبر الدافئ والعود الناعم والفانيليا، مناسب للرجال والنساء.",
        description_en: "Long-lasting luxury unisex Eau de Parfum blending warm amber, soft oud, and vanilla.",
        price: 195,
        original_price: 240,
        category: "perfumes",
        sizes: ["50ml", "100ml"],
        colors: [
          { name_ar: "ذهبي كلاسيك", name_en: "Classic Gold", hex: "#C29B72" },
        ],
        image_url: "/images/luxury-hero-marble.jpg",
        stock: 25,
        featured: 1,
        is_new: 1,
        rating: 5.0,
        reviews_count: 33,
      },
    ];

    for (const p of seedProducts) {
      insertProduct.run(
        p.shop_id,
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
      .prepare(
        `SELECT p.id, p.name_ar, p.name_en, p.image_url, p.price, s.name_ar as shop_name_ar, s.name_en as shop_name_en
         FROM products p JOIN shops s ON p.shop_id = s.id LIMIT 1`
      )
      .get() as
      | {
          id: number;
          name_ar: string;
          name_en: string;
          image_url: string;
          price: number;
          shop_name_ar: string;
          shop_name_en: string;
        }
      | undefined;

    if (customer && firstProd) {
      const subtotal = firstProd.price;
      const shippingFee = 20;
      const taxAmount = 0;
      const total = subtotal + shippingFee;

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
          order_id, product_id, shop_name_ar, shop_name_en, product_name_ar, product_name_en, product_image,
          size, color_ar, color_en, quantity, unit_price
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        Number(res.lastInsertRowid),
        firstProd.id,
        firstProd.shop_name_ar,
        firstProd.shop_name_en,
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

export interface RawProductRow {
  id: number;
  shop_id: number;
  shop_name_ar?: string;
  shop_name_en?: string;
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
    shop_id: row.shop_id,
    shop_name_ar: row.shop_name_ar || "Gold Store",
    shop_name_en: row.shop_name_en || "Gold Store",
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

export function getShopsWithCount(): Shop[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT s.*, COUNT(p.id) as products_count
      FROM shops s
      LEFT JOIN products p ON p.shop_id = s.id
      GROUP BY s.id
      ORDER BY s.id ASC
    `)
    .all() as unknown as Shop[];
  return rows;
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
    support_phone: String(row.support_phone ?? "0566802016"),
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
    cod_enabled: Boolean(row.cod_enabled ?? 0),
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
