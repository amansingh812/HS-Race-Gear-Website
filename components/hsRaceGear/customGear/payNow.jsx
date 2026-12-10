"use client";
/**
 * Shared pieces for "pay now" custom order forms (karting, power boat,
 * gloves, shoes). The custom race suit form has its own copy of the same
 * behaviour (CustomOrderPage.jsx). Flow: the form posts to /api/custom-order
 * with checkout: "stripe", the server saves the order and returns a Stripe
 * Checkout URL, and the browser goes there to pay. If the customer cancels on
 * Stripe they come back to ?payment=cancelled and the saved draft refills the
 * form, with the same submissionId so the same order is reused.
 */
import React from "react";
import { SHIPPING_COUNTRIES } from "@/lib/customPackagePrices";

export const EMPTY_ADDRESS = {
  addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "US",
};

/** Field-level errors for the shipping address (empty object = valid). */
export function validateAddress(info) {
  const e = {};
  if (!String(info.addressLine1 || "").trim()) e.addressLine1 = "Please enter your street address";
  if (!String(info.city || "").trim()) e.city = "Please enter your city";
  if (!String(info.state || "").trim()) e.state = "Please enter your state or province";
  if (!String(info.postalCode || "").trim()) e.postalCode = "Please enter your ZIP / postal code";
  if (!info.country) e.country = "Please choose your country";
  return e;
}

function Field({ label, field, placeholder, info, onChange, errors, autoComplete }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        type="text"
        className={`form-input ${errors[field] ? "error" : ""}`}
        placeholder={placeholder}
        value={info[field] || ""}
        autoComplete={autoComplete}
        onChange={(e) => onChange(field, e.target.value)}
      />
      {errors[field] && <div className="form-error">{errors[field]}</div>}
    </div>
  );
}

/** Shipping address block for the "Your details" step. */
export function ShippingAddressFields({ info, onChange, errors }) {
  return (
    <>
      <div className="order-summary-title" style={{ marginTop: 8 }}>Shipping Address</div>
      <Field label="Street Address" field="addressLine1" placeholder="House number and street" info={info} onChange={onChange} errors={errors} autoComplete="address-line1" />
      <Field label="Apartment, suite, etc. (optional)" field="addressLine2" placeholder="Apartment, suite, unit" info={info} onChange={onChange} errors={errors} autoComplete="address-line2" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0 16px" }}>
        <Field label="City" field="city" placeholder="City" info={info} onChange={onChange} errors={errors} autoComplete="address-level2" />
        <Field label="State / Province" field="state" placeholder="e.g. MA" info={info} onChange={onChange} errors={errors} autoComplete="address-level1" />
        <Field label="ZIP / Postal Code" field="postalCode" placeholder="ZIP code" info={info} onChange={onChange} errors={errors} autoComplete="postal-code" />
        <div className="form-group">
          <label className="form-label">Country</label>
          <select
            className={`form-input ${errors.country ? "error" : ""}`}
            value={info.country || "US"}
            onChange={(e) => onChange("country", e.target.value)}
            autoComplete="country"
          >
            {SHIPPING_COUNTRIES.map(([code, name]) => (
              <option key={code} value={code} style={{ color: "#000" }}>{name}</option>
            ))}
          </select>
          {errors.country && <div className="form-error">{errors.country}</div>}
        </div>
      </div>
    </>
  );
}

/** One line under the order summary. */
export function SecurePaymentNote() {
  return (
    <p style={{ margin: "12px 0 0", fontSize: "0.8rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.5 }}>
      🔒 You&apos;ll pay on Stripe&apos;s secure checkout page. Card details never touch our site.
    </p>
  );
}

/** Yellow banner shown after returning from Stripe without paying. */
export function PaymentNotice({ text }) {
  if (!text) return null;
  return (
    <div role="status" style={{ maxWidth: 900, margin: "16px auto 0", padding: "12px 16px", borderRadius: 8, background: "rgba(234,179,8,0.12)", border: "1px solid rgba(234,179,8,0.5)", color: "#fde68a", fontSize: "0.95rem" }}>
      {text}
    </div>
  );
}

/** Save the form before leaving for Stripe. Never throws. */
export function saveDraft(key, draft) {
  try { window.sessionStorage.setItem(key, JSON.stringify(draft)); } catch { /* storage blocked */ }
}

/**
 * If the URL says the customer cancelled on Stripe, return the saved draft
 * (or null) and the notice text. Returns null when not a cancelled return.
 */
export function readCancelledReturn(key, searchParams) {
  if (searchParams?.get("payment") !== "cancelled") return null;
  let draft = null;
  try { draft = JSON.parse(window.sessionStorage.getItem(key) || "null"); } catch { draft = null; }
  const orderRef = searchParams.get("order");
  const notice =
    `Payment wasn't completed${orderRef ? ` for order ${orderRef}` : ""}. Nothing was charged. ` +
    (draft ? "Your details are saved below — press Pay Securely to try again." : "Please fill in the form again, or contact us for help.");
  return { draft, notice };
}

/** True when a colours object from any order form has at least one colour. */
export function hasColour(colors) {
  if (!colors) return false;
  return Object.values(colors).some((v) => (Array.isArray(v) ? v.length > 0 : !!v));
}
