"use client";

import { AlertTriangle, ArrowLeft, Check, Pencil, TicketPercent } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { useCartSummary } from "@/hooks/useCartSummary";
import { useHydrated } from "@/hooks/useHydrated";
import { buildOrder, computeOrderTotals } from "@/lib/orders";
import { DELIVERY_OPTIONS, FREE_STANDARD_DELIVERY_THRESHOLD, PAYMENT_OPTIONS, validateCoupon } from "@/lib/pricing";
import { INDIAN_STATES, validateShipping, type ShippingErrors, type ShippingFormValues } from "@/lib/schemas";
import { formatINR } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { useOrdersStore } from "@/store/orders";
import type { DeliveryMethodId, PaymentMethodId } from "@/types";
import { CheckoutSummary } from "./CheckoutSummary";

const EMPTY: ShippingFormValues = { fullName: "", email: "", phone: "", address: "", city: "", state: "", pinCode: "" };
type FieldKey = keyof ShippingFormValues;
const ORDER: FieldKey[] = ["fullName", "email", "phone", "address", "city", "state", "pinCode"];

function DemoBanner() {
  return (
    <div role="note" className="mb-8 flex items-start gap-3 rounded-2xl border border-[#F5C451]/50 bg-[#F5C451]/10 px-5 py-4 text-sm">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#F5C451]" aria-hidden="true" />
      <p><strong className="font-semibold">Demo checkout.</strong> This is a frontend demonstration. No payment is processed, no order is placed and nothing is shipped. Don’t enter real card, bank or UPI details. This page never asks for them.</p>
    </div>
  );
}

export function CheckoutView() {
  const router = useRouter();
  const uid = useId();
  const hydrated = useHydrated();
  const { lines } = useCartSummary();
  const clearCart = useCartStore((s) => s.clear);
  const placeOrder = useOrdersStore((s) => s.placeOrder);

  const [values, setValues] = useState<ShippingFormValues>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [delivery, setDelivery] = useState<DeliveryMethodId>("standard");
  const [payment, setPayment] = useState<PaymentMethodId>("demo-card");
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [step, setStep] = useState<"details" | "review">("details");
  const [ack, setAck] = useState(false);
  const [ackError, setAckError] = useState(false);
  const [placing, setPlacing] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const result = validateShipping(values);
  const errors: ShippingErrors = result.success ? {} : result.errors;
  const totals = computeOrderTotals(lines, delivery, couponCode);
  const showErr = (k: FieldKey) => (touched[k] ? errors[k] : undefined);

  const fieldProps = (k: FieldKey) => ({
    id: `${uid}-${k}`,
    value: values[k],
    "aria-invalid": showErr(k) ? (true as const) : undefined,
    "aria-describedby": showErr(k) ? `${uid}-${k}-err` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [k]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
    className: "field",
  });
  const err = (k: FieldKey) => (showErr(k) ? <p id={`${uid}-${k}-err`} role="alert" className="mt-1.5 text-xs text-[#FF8A96]">{showErr(k)}</p> : null);

  if (!hydrated) return <div className="container-page py-14"><div className="skeleton h-96" aria-busy="true" /></div>;

  if (placing) {
    return <div className="container-page grid min-h-[50dvh] place-items-center text-muted" role="status">Placing your demo order…</div>;
  }

  if (lines.length === 0) {
    return (
      <div className="container-page flex min-h-[55dvh] flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-4xl font-bold">Nothing to check out</h1>
        <p className="max-w-sm text-muted">Your cart is empty. Add a product first, then come back to the demo checkout.</p>
        <Link href="/shop" className="btn-primary">Continue shopping</Link>
      </div>
    );
  }

  const applyCoupon = () => {
    const r = validateCoupon(couponInput, totals.subtotal);
    if (r.valid) {
      setCouponCode(r.coupon.code);
      setCouponMsg({ ok: true, text: `${r.coupon.code} applied: ${r.coupon.description}.` });
    } else {
      setCouponCode(null);
      setCouponMsg({ ok: false, text: r.reason });
    }
  };

  const goReview = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(Object.fromEntries(ORDER.map((k) => [k, true])));
    if (!result.success) {
      const first = ORDER.find((k) => errors[k]);
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    setStep("review");
    window.setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const place = () => {
    if (!ack) { setAckError(true); return; }
    if (!result.success) { setStep("details"); return; }
    const order = buildOrder({ lines, shipping: result.data, delivery, payment, couponCode });
    setPlacing(true);
    placeOrder(order);
    clearCart();
    router.push("/order-success");
  };

  const radioCard = "flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-[#34455F] has-[:checked]:border-accent has-[:checked]:bg-surface2 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent2";

  return (
    <div className="container-page py-10 sm:py-14">
      <div ref={topRef} className="scroll-mt-24" />
      <h1 className="mb-6 text-4xl font-bold sm:text-5xl">Checkout</h1>
      <DemoBanner />
      <ol className="mb-8 flex items-center gap-3 text-sm" aria-label="Checkout steps">
        <li aria-current={step === "details" ? "step" : undefined} className={step === "details" ? "font-semibold text-ink" : "text-muted"}>1. Details</li>
        <li aria-hidden="true" className="h-px w-8 bg-line" />
        <li aria-current={step === "review" ? "step" : undefined} className={step === "review" ? "font-semibold text-ink" : "text-muted"}>2. Review &amp; place demo order</li>
      </ol>

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
        {step === "details" ? (
          <form noValidate onSubmit={goReview} className="space-y-10" aria-label="Checkout details">
            <fieldset className="space-y-4">
              <legend className="mb-4 text-xl font-semibold">Contact &amp; shipping</legend>
              <div><label htmlFor={`${uid}-fullName`} className="mb-1.5 block text-sm font-medium">Full name</label><input {...fieldProps("fullName")} type="text" autoComplete="name" />{err("fullName")}</div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor={`${uid}-email`} className="mb-1.5 block text-sm font-medium">Email</label><input {...fieldProps("email")} type="email" inputMode="email" autoComplete="email" />{err("email")}</div>
                <div><label htmlFor={`${uid}-phone`} className="mb-1.5 block text-sm font-medium">Phone</label><input {...fieldProps("phone")} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="10-digit mobile" />{err("phone")}</div>
              </div>
              <div><label htmlFor={`${uid}-address`} className="mb-1.5 block text-sm font-medium">Address</label><input {...fieldProps("address")} type="text" autoComplete="street-address" />{err("address")}</div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div><label htmlFor={`${uid}-city`} className="mb-1.5 block text-sm font-medium">City</label><input {...fieldProps("city")} type="text" autoComplete="address-level2" />{err("city")}</div>
                <div>
                  <label htmlFor={`${uid}-state`} className="mb-1.5 block text-sm font-medium">State</label>
                  <select {...fieldProps("state")} autoComplete="address-level1">
                    <option value="">Select state</option>
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {err("state")}
                </div>
                <div><label htmlFor={`${uid}-pinCode`} className="mb-1.5 block text-sm font-medium">PIN code</label><input {...fieldProps("pinCode")} type="text" inputMode="numeric" maxLength={6} autoComplete="postal-code" />{err("pinCode")}</div>
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-4 text-xl font-semibold">Delivery</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {DELIVERY_OPTIONS.map((d) => (
                  <label key={d.id} className={radioCard}>
                    <input type="radio" name={`${uid}-delivery`} className="mt-1 accent-[#397BFF]" checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
                    <span className="flex-1"><span className="block font-medium">{d.label}</span><span className="block text-sm text-muted">{d.eta}</span></span>
                    <span className="text-sm font-semibold tabular-nums">{d.id === "express" ? formatINR(299) : totals.subtotal - totals.couponDiscount >= FREE_STANDARD_DELIVERY_THRESHOLD ? "Free" : formatINR(149)}</span>
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">Standard delivery is free above {formatINR(FREE_STANDARD_DELIVERY_THRESHOLD)}.</p>
            </fieldset>

            <fieldset>
              <legend className="mb-1 text-xl font-semibold">Payment method (demo)</legend>
              <p className="mb-4 text-sm text-muted">Selecting a method only labels the demo order. No card number, CVV, bank detail or UPI PIN is requested or stored.</p>
              <div className="grid gap-3">
                {PAYMENT_OPTIONS.map((p) => (
                  <label key={p.id} className={radioCard}>
                    <input type="radio" name={`${uid}-payment`} className="mt-1 accent-[#397BFF]" checked={payment === p.id} onChange={() => setPayment(p.id)} />
                    <span><span className="block font-medium">{p.label}</span><span className="block text-sm text-muted">{p.hint}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button type="submit" className="btn-primary w-full sm:w-auto sm:min-w-64">Review order</button>
          </form>
        ) : (
          <div className="space-y-8">
            <section aria-labelledby={`${uid}-rv`} className="space-y-5 rounded-3xl border border-line bg-surface p-6">
              <div className="flex items-center justify-between"><h2 id={`${uid}-rv`} className="text-xl font-semibold">Review your demo order</h2>
                <button type="button" onClick={() => setStep("details")} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent2 hover:underline"><Pencil className="size-4" aria-hidden="true" /> Edit</button></div>
              {result.success ? (
                <dl className="grid gap-5 text-sm sm:grid-cols-2">
                  <div><dt className="text-muted">Ship to</dt><dd className="mt-1 leading-relaxed">{result.data.fullName}<br />{result.data.address}<br />{result.data.city}, {result.data.state} {result.data.pinCode}</dd></div>
                  <div><dt className="text-muted">Contact</dt><dd className="mt-1 leading-relaxed">{result.data.email}<br />+91 {result.data.phone}</dd></div>
                  <div><dt className="text-muted">Delivery</dt><dd className="mt-1">{DELIVERY_OPTIONS.find((d) => d.id === delivery)?.label} · {DELIVERY_OPTIONS.find((d) => d.id === delivery)?.eta}</dd></div>
                  <div><dt className="text-muted">Payment</dt><dd className="mt-1">{PAYMENT_OPTIONS.find((p) => p.id === payment)?.label} (simulated)</dd></div>
                </dl>
              ) : null}
            </section>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-sm">
              <input type="checkbox" className="mt-0.5 size-5 accent-[#397BFF]" checked={ack} onChange={(e) => { setAck(e.target.checked); setAckError(false); }} aria-describedby={ackError ? `${uid}-ack-err` : undefined} aria-invalid={ackError ? true : undefined} />
              <span>I understand this is a frontend demo. No payment will be taken and no real order will be placed.</span>
            </label>
            {ackError ? <p id={`${uid}-ack-err`} role="alert" className="-mt-4 text-xs text-[#FF8A96]">Please confirm that you understand this is a demo.</p> : null}
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setStep("details")} className="btn-ghost"><ArrowLeft className="size-4" aria-hidden="true" /> Back</button>
              <button type="button" onClick={place} className="btn-primary flex-1 sm:flex-none sm:min-w-64"><Check className="size-4" aria-hidden="true" /> Place demo order · {formatINR(totals.total)}</button>
            </div>
          </div>
        )}

        <aside aria-label="Order summary" className="space-y-6 rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-24">
          <CheckoutSummary lines={lines} totals={totals} couponCode={couponCode} />
          <div className="border-t border-line pt-5">
            <label htmlFor={`${uid}-coupon`} className="mb-2 flex items-center gap-2 text-sm font-medium"><TicketPercent className="size-4 text-accent2" aria-hidden="true" /> Demo coupon</label>
            <div className="flex gap-2">
              <input id={`${uid}-coupon`} className="field uppercase" placeholder="Try FORMA10" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCoupon(); } }} autoComplete="off" />
              <button type="button" className="btn-quiet" onClick={applyCoupon}>Apply</button>
            </div>
            <p className={`mt-2 min-h-5 text-xs ${couponMsg?.ok ? "text-accent2" : "text-[#FF8A96]"}`} role="status">{couponMsg?.text}</p>
            <p className="mt-1 text-xs text-muted">Demo codes: FORMA10 (10% off, min ₹5,000) · DEMO500 (₹500 off, min ₹3,000).</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
