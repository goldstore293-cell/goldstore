export type Locale = "ar" | "en";

export type ProductCategory =
  | "women_clothing"
  | "women_shoes"
  | "men_clothing"
  | "men_shoes"
  | "kids_clothing"
  | "perfumes"
  | "bags";

export interface Shop {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  specialty: ProductCategory;
  city: string;
  image_url: string;
  products_count?: number;
  created_at: string;
}

export interface ProductColor {
  name_ar: string;
  name_en: string;
  hex: string;
}

export interface Product {
  id: number;
  shop_id: number;
  shop_name_ar: string;
  shop_name_en: string;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: number;
  original_price: number | null;
  category: ProductCategory;
  sizes: string[];
  colors: ProductColor[];
  image_url: string;
  stock: number;
  featured: boolean;
  is_new: boolean;
  rating: number;
  reviews_count: number;
  created_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  phone: string;
  city: string;
  address: string;
  created_at: string;
}

export interface CartItem {
  productId: number;
  shopId: number;
  shop_name_ar: string;
  shop_name_en: string;
  name_ar: string;
  name_en: string;
  price: number;
  image_url: string;
  size: string;
  color: ProductColor;
  quantity: number;
}

export type PaymentMethod = "palpay" | "jawwal_pay" | "card" | "bank_transfer" | "cod";
export type PaymentStatus = "pending" | "paid" | "awaiting_verification" | "refunded";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id: number;
  order_id: number;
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
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_city: string;
  shipping_address: string;
  subtotal: number;
  shipping_fee: number;
  tax_amount: number;
  total: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_reference: string;
  order_status: OrderStatus;
  notes: string;
  created_at: string;
  items: OrderItem[];
}

export interface PaymentSettings {
  id: number;
  store_name_ar: string;
  store_name_en: string;
  support_phone: string;
  currency_code: string;
  currency_symbol_ar: string;
  currency_symbol_en: string;
  tax_rate: number;
  free_shipping_threshold: number;
  shipping_fee: number;
  bank_name: string;
  account_holder: string;
  iban: string;
  account_number: string;
  palpay_account: string;
  jawwal_pay_number: string;
  paypal_email: string;
  palpay_enabled: boolean;
  jawwal_pay_enabled: boolean;
  card_enabled: boolean;
  bank_transfer_enabled: boolean;
  cod_enabled: boolean;
  stripe_public_key: string;
  stripe_mode: "test" | "live";
  updated_at: string;
}
