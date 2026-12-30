"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Building2,
  Smartphone,
  Banknote,
  CheckCircle2,
  Copy,
  Check,
  Lock,
  ShoppingBag,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/i18n";
import type { Order, PaymentMethod } from "@/lib/types";

export default function CheckoutPage() {
  const { locale, t, user, cart, cartSubtotal, clearCart, settings, showToast } =
    useStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("palpay");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [transferRef, setTransferRef] = useState("");

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone);
      setCity((prev) => prev || user.city);
      setAddress((prev) => prev || user.address);
    }
  }, [user]);

  const symAr = settings?.currency_symbol_ar || "₪";
  const symEn = settings?.currency_symbol_en || "₪";
  const freeThreshold = settings?.free_shipping_threshold ?? 0;
  const shippingFee =
    cartSubtotal === 0
      ? 0
      : freeThreshold > 0 && cartSubtotal >= freeThreshold
      ? 0
      : (settings?.shipping_fee ?? 20);
  const taxRate = settings?.tax_rate ?? 0;
  const taxAmount = Number((cartSubtotal * taxRate).toFixed(2));
  const total = Number((cartSubtotal + shippingFee + taxAmount).toFixed(2));

  const copyText = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(key);
    showToast(t.checkout.copied);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError(t.cart.empty);
      return;
    }

    if (paymentMethod === "card") {
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
        setError(
          locale === "ar"
            ? "يرجى إدخال بيانات البطاقة بشكل صحيح"
            : "Please enter valid card details"
        );
        return;
      }
    }

    if (
      (paymentMethod === "palpay" ||
        paymentMethod === "jawwal_pay" ||
        paymentMethod === "bank_transfer") &&
      !transferRef.trim()
    ) {
      setError(
        locale === "ar"
          ? "يرجى إدخال رقم مرجع التحويل"
          : "Please enter your transfer reference number"
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          shipping_city: city,
          shipping_address: address,
          notes,
          payment_method: paymentMethod,
          card_last4: cardNumber.replace(/\D/g, "").slice(-4),
          transfer_reference: transferRef.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order failed");
      } else {
        setPlacedOrder(data.order);
        clearCart();
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-10 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
            {t.checkout.successTitle}
          </h1>
          <p className="text-sm text-stone-600 mt-2 max-w-md mx-auto">
            {t.checkout.successSub}
          </p>

          <div className="mt-7 bg-stone-50 rounded-2xl p-5 text-start space-y-2.5 text-sm border border-stone-200/80">
            <div className="flex justify-between">
              <span className="text-stone-500">{t.checkout.orderNumber}</span>
              <span className="font-bold text-stone-900 font-mono">
                {placedOrder.order_number}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">{t.checkout.paymentMethod}</span>
              <span className="font-semibold text-stone-900">
                {t.paymentMethodLabel[placedOrder.payment_method]}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">{t.account.paymentRef}</span>
              <span className="font-mono text-stone-800">
                {placedOrder.payment_reference}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-stone-200">
              <span className="font-bold text-stone-900">{t.cart.total}</span>
              <span className="font-bold text-stone-900">
                {formatPrice(placedOrder.total, locale, symAr, symEn)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/account?tab=orders"
              className="px-6 py-3 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800"
            >
              {t.checkout.viewOrders}
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-full border border-stone-300 text-stone-800 text-sm font-semibold hover:bg-stone-100"
            >
              {t.checkout.backToStore}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-stone-200/70 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-7 h-7 text-stone-500" />
        </div>
        <h1 className="text-2xl font-bold text-stone-900">{t.cart.empty}</h1>
        <p className="text-sm text-stone-500 mt-2">{t.cart.emptySub}</p>
        <Link
          href="/"
          className="inline-block mt-6 px-7 py-3 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800"
        >
          {t.cart.continueShopping}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
      <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif-display mb-8">
        {t.checkout.title}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Info */}
          <section className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-7">
            <h2 className="text-lg font-bold text-stone-900 mb-5">
              1. {t.checkout.shippingInfo}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {t.checkout.fullName} *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {t.checkout.email} *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {t.checkout.phone} *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {t.checkout.city} *
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {t.checkout.address} *
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  {t.checkout.notes}
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
            </div>
          </section>

          {/* Payment Method & Store Payment Account */}
          <section className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-7">
            <h2 className="text-lg font-bold text-stone-900 mb-3">
              2. {t.checkout.paymentMethod}
            </h2>

            {/* Prepayment & Trust Guarantee Banner */}
            <div className="mb-5 p-4 rounded-2xl bg-[#FAF8F5] border border-[#C29B72]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#9A7B56] shrink-0 mt-0.5" />
                <div className="text-xs text-stone-700 leading-relaxed">
                  <div className="font-bold text-stone-900">
                    {locale === "ar"
                      ? "الدفع مسبقاً قبل الاستلام عبر الموقع"
                      : "Online Prepayment Required Before Delivery"}
                  </div>
                  {locale === "ar"
                    ? "لضمان ثقتك ومتابعة طلبك من المحل حتى التوصيل، تواصل معنا مباشرة في أي وقت:"
                    : "For full confidence and live order support, reach us directly anytime:"}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
                <a
                  href={`tel:${settings?.support_phone || "0566802016"}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-stone-900 text-white text-xs font-mono font-bold"
                  dir="ltr"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#D8B48A]" />
                  {settings?.support_phone || "0566802016"}
                </a>
                <a
                  href="https://wa.me/970595854867"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-l from-[#14533C] to-[#1B6B4D] border border-[#D4AF37]/50 text-[#FAF8F2] text-xs font-mono font-bold hover:border-[#E9CF7C] transition-colors"
                  dir="ltr"
                >
                  WhatsApp +970595854867
                </a>
              </div>
            </div>

            <div className="space-y-3">
              {/* PalPay Wallet */}
              {(settings?.palpay_enabled ?? true) && (
                <div
                  className={`rounded-2xl border transition-all ${
                    paymentMethod === "palpay"
                      ? "border-stone-900 bg-stone-50/70"
                      : "border-stone-200"
                  }`}
                >
                  <label className="flex items-center gap-3.5 p-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === "palpay"}
                      onChange={() => setPaymentMethod("palpay")}
                      className="accent-stone-900"
                    />
                    <Smartphone className="w-5 h-5 text-[#9A7B56]" />
                    <div className="flex-1">
                      <div className="text-sm font-bold text-stone-900">
                        {t.checkout.palpayTitle}
                      </div>
                      <div className="text-xs text-stone-500">
                        {t.checkout.palpaySub}
                      </div>
                    </div>
                  </label>

                  {paymentMethod === "palpay" && settings && (
                    <div className="px-4 pb-5 pt-3 border-t border-stone-200/70 space-y-3">
                      <div className="bg-white rounded-xl border border-stone-200 p-4 flex items-center justify-between text-sm">
                        <span className="text-stone-500">
                          {t.checkout.palpayAccount}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-stone-900" dir="ltr">
                            {settings.palpay_account}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText("palpay", settings.palpay_account)}
                            className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                          >
                            {copiedField === "palpay" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          {t.checkout.transferRef} *
                        </label>
                        <input
                          value={transferRef}
                          onChange={(e) => setTransferRef(e.target.value)}
                          placeholder={t.checkout.transferRefPlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Jawwal Pay Wallet */}
              {(settings?.jawwal_pay_enabled ?? true) && (
                <div
                  className={`rounded-2xl border transition-all ${
                    paymentMethod === "jawwal_pay"
                      ? "border-stone-900 bg-stone-50/70"
                      : "border-stone-200"
                  }`}
                >
                  <label className="flex items-center gap-3.5 p-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === "jawwal_pay"}
                      onChange={() => setPaymentMethod("jawwal_pay")}
                      className="accent-stone-900"
                    />
                    <Smartphone className="w-5 h-5 text-emerald-600" />
                    <div className="flex-1">
                      <div className="text-sm font-bold text-stone-900">
                        {t.checkout.jawwalTitle}
                      </div>
                      <div className="text-xs text-stone-500">
                        {t.checkout.jawwalSub}
                      </div>
                    </div>
                  </label>

                  {paymentMethod === "jawwal_pay" && settings && (
                    <div className="px-4 pb-5 pt-3 border-t border-stone-200/70 space-y-3">
                      <div className="bg-white rounded-xl border border-stone-200 p-4 flex items-center justify-between text-sm">
                        <span className="text-stone-500">
                          {t.checkout.jawwalNumber}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-stone-900" dir="ltr">
                            {settings.jawwal_pay_number}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText("jawwal", settings.jawwal_pay_number)}
                            className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                          >
                            {copiedField === "jawwal" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          {t.checkout.transferRef} *
                        </label>
                        <input
                          value={transferRef}
                          onChange={(e) => setTransferRef(e.target.value)}
                          placeholder={t.checkout.transferRefPlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Card */}
              {(settings?.card_enabled ?? false) && (
                <div
                  className={`rounded-2xl border transition-all ${
                    paymentMethod === "card"
                      ? "border-stone-900 bg-stone-50/70"
                      : "border-stone-200"
                  }`}
                >
                  <label className="flex items-center gap-3.5 p-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === "card"}
                      onChange={() => setPaymentMethod("card")}
                      className="accent-stone-900"
                    />
                    <CreditCard className="w-5 h-5 text-[#9A7B56]" />
                    <div className="flex-1">
                      <div className="text-sm font-bold text-stone-900">
                        {t.checkout.cardTitle}
                      </div>
                      <div className="text-xs text-stone-500">{t.checkout.cardSub}</div>
                    </div>
                  </label>

                  {paymentMethod === "card" && (
                    <div className="px-4 pb-5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-stone-200/70">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          {t.checkout.cardNumber}
                        </label>
                        <input
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          dir="ltr"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-mono focus:outline-none focus:border-stone-900"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          {t.checkout.cardHolder}
                        </label>
                        <input
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="NAME ON CARD"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          {t.checkout.cardExpiry}
                        </label>
                        <input
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="08/29"
                          dir="ltr"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-mono focus:outline-none focus:border-stone-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          {t.checkout.cardCvc}
                        </label>
                        <input
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          placeholder="123"
                          dir="ltr"
                          maxLength={4}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-mono focus:outline-none focus:border-stone-900"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Bank Transfer Account */}
              {(settings?.bank_transfer_enabled ?? true) && (
                <div
                  className={`rounded-2xl border transition-all ${
                    paymentMethod === "bank_transfer"
                      ? "border-stone-900 bg-stone-50/70"
                      : "border-stone-200"
                  }`}
                >
                  <label className="flex items-center gap-3.5 p-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === "bank_transfer"}
                      onChange={() => setPaymentMethod("bank_transfer")}
                      className="accent-stone-900"
                    />
                    <Building2 className="w-5 h-5 text-[#9A7B56]" />
                    <div className="flex-1">
                      <div className="text-sm font-bold text-stone-900">
                        {t.checkout.bankTitle}
                      </div>
                      <div className="text-xs text-stone-500">{t.checkout.bankSub}</div>
                    </div>
                  </label>

                  {paymentMethod === "bank_transfer" && settings && (
                    <div className="px-4 pb-5 pt-3 border-t border-stone-200/70 space-y-3">
                      <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-2.5 text-xs sm:text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">{t.checkout.bankName}</span>
                          <span className="font-bold text-stone-900">
                            {settings.bank_name}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">
                            {t.checkout.accountHolder}
                          </span>
                          <span className="font-bold text-stone-900">
                            {settings.account_holder}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">{t.checkout.iban}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-stone-900" dir="ltr">
                              {settings.iban}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyText("iban", settings.iban)}
                              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                              title={t.checkout.copy}
                            >
                              {copiedField === "iban" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-500">
                            {t.checkout.accountNumber}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-stone-900" dir="ltr">
                              {settings.account_number}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyText("acc", settings.account_number)}
                              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                              title={t.checkout.copy}
                            >
                              {copiedField === "acc" ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                          {t.checkout.transferRef} *
                        </label>
                        <input
                          value={transferRef}
                          onChange={(e) => setTransferRef(e.target.value)}
                          placeholder={t.checkout.transferRefPlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Cash on Delivery */}
              {(settings?.cod_enabled ?? false) && (
                <div
                  className={`rounded-2xl border transition-all ${
                    paymentMethod === "cod"
                      ? "border-stone-900 bg-stone-50/70"
                      : "border-stone-200"
                  }`}
                >
                  <label className="flex items-center gap-3.5 p-4 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="accent-stone-900"
                    />
                    <Banknote className="w-5 h-5 text-[#9A7B56]" />
                    <div className="flex-1">
                      <div className="text-sm font-bold text-stone-900">
                        {t.checkout.codTitle}
                      </div>
                      <div className="text-xs text-stone-500">{t.checkout.codSub}</div>
                    </div>
                  </label>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-7 sticky top-24">
          <h2 className="text-lg font-bold text-stone-900 mb-5">
            {t.checkout.orderSummary}
          </h2>

          <div className="space-y-3.5 max-h-80 overflow-y-auto pe-1">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color.hex}`}
                className="flex gap-3.5 items-center"
              >
                <img
                  src={item.image_url}
                  alt={locale === "ar" ? item.name_ar : item.name_en}
                  className="w-14 h-16 rounded-xl object-cover bg-stone-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  {item.shop_name_ar && (
                    <div className="text-[11px] font-semibold text-[#9A7B56] truncate">
                      {locale === "ar" ? item.shop_name_ar : item.shop_name_en}
                    </div>
                  )}
                  <div className="text-sm font-semibold text-stone-900 truncate">
                    {locale === "ar" ? item.name_ar : item.name_en}
                  </div>
                  <div className="text-xs text-stone-500">
                    {item.size} • {locale === "ar" ? item.color.name_ar : item.color.name_en} ×{" "}
                    {item.quantity}
                  </div>
                </div>
                <div className="text-sm font-bold text-stone-900">
                  {formatPrice(item.price * item.quantity, locale, symAr, symEn)}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-stone-200 space-y-2.5 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>{t.cart.subtotal}</span>
              <span>{formatPrice(cartSubtotal, locale, symAr, symEn)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>{t.cart.shipping}</span>
              <span className={shippingFee === 0 ? "text-emerald-700 font-semibold" : ""}>
                {shippingFee === 0
                  ? t.cart.free
                  : formatPrice(shippingFee, locale, symAr, symEn)}
              </span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>
                {t.cart.tax} ({Math.round(taxRate * 100)}%)
              </span>
              <span>{formatPrice(taxAmount, locale, symAr, symEn)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-stone-900 pt-3 border-t border-stone-200">
              <span>{t.cart.total}</span>
              <span>{formatPrice(total, locale, symAr, symEn)}</span>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-stone-900 text-white text-sm font-bold hover:bg-stone-800 disabled:opacity-50 transition-colors"
          >
            <Lock className="w-4 h-4" />
            <span>{submitting ? t.checkout.processing : t.checkout.placeOrder}</span>
          </button>
        </aside>
      </form>
    </div>
  );
}
