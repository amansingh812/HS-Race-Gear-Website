"use client";
import React, { useRef, useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import MockupSelectionStep from "@/components/hsRaceGear/customGear/MockupSelectionStep";
import LogoUpload from "@/components/hsRaceGear/customGear/LogoUpload";
import { getAttribution } from "@/lib/attribution";
import { customShippingDollars } from "@/lib/customShipping";
import { makeSubmissionId } from "@/lib/submissionId";
import * as gtag from "@/lib/gtag";
import { SHIPPING_COUNTRIES } from "@/lib/customPackagePrices";

// Form state saved just before the browser leaves for Stripe, so a customer
// who presses "back" on the payment page returns to a filled-in form.
const DRAFT_KEY = "hs_race_suit_order_draft";
import "@/public/css/custom-order.css";
import "@/public/css/mockup-lightbox.css";

/* ============================================
   DATA
   ============================================ */

const PACKAGES = [
  {
    category: "SUIT ONLY",
    items: [
      { id: "single-suit", name: "Single Layer Custom SFI 3.2A/1 Race Suit", price: 549, includes: ["suit"] },
      { id: "double-suit", name: "Double Layer Custom SFI 3.2/5 Race Suit", price: 649, includes: ["suit"] },
      { id: "triple-suit", name: "Triple Layer Custom SFI 3.2A/5 Race Suit", price: 749, includes: ["suit"] },
    ],
  },
  {
    category: "SUIT + GLOVES",
    items: [
      { id: "single-suit-gloves", name: "Single Layer Custom SFI 3.2A/1 Race Suit + Custom 3.3/5 Gloves", price: 649, includes: ["suit", "gloves"] },
      { id: "double-suit-gloves", name: "Double Layer Custom SFI 3.2/5 Race Suit + Custom 3.3/5 Gloves", price: 749, includes: ["suit", "gloves"] },
      { id: "triple-suit-gloves", name: "Triple Layer Custom SFI 3.2A/5 Race Suit + Custom 3.3/5 Gloves", price: 849, includes: ["suit", "gloves"] },
    ],
  },
  {
    category: "SUIT + GLOVES + SHOES",
    items: [
      { id: "single-suit-gloves-shoes", name: "Single Layer Custom SFI 3.2A/1 Race Suit + Custom 3.3/5 Gloves + Custom 3.3/5 Shoes", price: 729, includes: ["suit", "gloves", "shoes"] },
      { id: "double-suit-gloves-shoes", name: "Double Layer Custom SFI 3.2/5 Race Suit + Custom 3.3/5 Gloves + Custom 3.3/5 Shoes", price: 829, includes: ["suit", "gloves", "shoes"] },
      { id: "triple-suit-gloves-shoes", name: "Triple Layer Custom SFI 3.2A/5 Race Suit + Custom 3.3/5 Gloves + Custom 3.3/5 Shoes", price: 929, includes: ["suit", "gloves", "shoes"] },
    ],
  },
];

// Images available for race suit mockups — all 75 designs (51–75 added 2026-12-10).
// All converted to WebP 2026-06-17 (410MB→22MB across the three suit folders).
const SUIT_MOCKUPS = Array.from({ length: 75 }, (_, i) => {
  const num = i + 1;
  return {
    id: `suit-${num}`,
    name: `Design ${num}`,
    number: num,
    image: `/images/suit_mock/CUSTOM RACE SUITS/${num}.webp`,
  };
});

// Expanded gloves library — 25 designs in /images/Custom Gloves/ (converted
// from JPG to WebP 2026-06-26, 86MB → 3.2MB total).
const GLOVES_MOCKUPS = Array.from({ length: 25 }, (_, i) => ({
  id: `gloves-${i + 1}`,
  name: `Gloves Design ${i + 1}`,
  number: i + 1,
  image: `/images/Custom Gloves/${i + 1}.webp`,
}));

// Expanded shoes library — 51 designs in /images/shoes-1/ (converted from
// JPG to WebP 2026-06-26, 175MB → 6.8MB total).
const SHOES_MOCKUPS = Array.from({ length: 51 }, (_, i) => ({
  id: `shoes-${i + 1}`,
  name: `Shoes Design ${i + 1}`,
  number: i + 1,
  image: `/images/shoes-1/${i + 1}.webp`,
}));

const COLORS = [
  { name: "Bright Red", hex: "#dc2626" },
  { name: "Maroon", hex: "#7f1d1d" },
  { name: "Black", hex: "#000000" },
  { name: "Teal", hex: "#14b8a6" },
  { name: "White", hex: "#ffffff", light: true },
  { name: "Royal Blue", hex: "#0d3e92" },
  { name: "Sky Blue", hex: "#327eec" },
  { name: "Navy Blue", hex: "#00054f" },
  { name: "Orange", hex: "#ea580c" },
  { name: "Flo Orange", hex: "#fe360f" },
  { name: "Yellow", hex: "#facc15", light: true },
  { name: "Flo Yellow", hex: "#c6f700", light: true },
  { name: "Green", hex: "#16a34a" },
  { name: "Flo Green", hex: "#6beb0c", light: true },
  { name: "Pink", hex: "#f511b7" },
  { name: "Purple", hex: "#8b428f" },
  { name: "Golden", hex: "#d4a017" },
  { name: "Grey", hex: "#808080" },
  { name: "Dark Grey", hex: "#374151" },
  { name: "Medium Grey", hex: "#6b7280" },
  { name: "Filament Grey", hex: "#d4d4d4", light: true },
];

/* ============================================
   ICONS
   ============================================ */
const CheckIcon = ({ size = 18, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 13l4 4L19 7" />
  </svg>
);

const ArrowRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const ArrowLeft = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

/* ============================================
   STEP COMPONENTS
   ============================================ */

/* ---- Step 1: Package Selection ---- */
// Reverted 2026-09-20 — restored the original grouped radio-list selector
// (SUIT ONLY / SUIT + GLOVES / SUIT + GLOVES + SHOES, each a Single/Double/
// Triple layer row with bundled pricing) per request. This had been replaced
// by the layer-cards + accessory-checkboxes PackageConfigurator; that change
// is left in place for the karting and powerboat order pages, which weren't
// part of this request.
function PackageSelection({ selected, onSelect }) {
  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-badge">Step 1 of 4</div>
        <h2 className="step-title">Choose Your Package</h2>
        <p className="step-subtitle">Select your custom racing gear combination. All suits are SFI certified and crafted from premium Nomex fabric.</p>
      </div>
      <div className="package-categories">
        {PACKAGES.map((cat) => (
          <div key={cat.category}>
            <div className="package-category-title">{cat.category}</div>
            <div className="package-cards">
              {cat.items.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`package-card ${selected?.id === pkg.id ? "selected" : ""}`}
                  onClick={() => onSelect(pkg)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && onSelect(pkg)}
                >
                  <div className="package-card-info">
                    <div className="package-radio">
                      <div className="package-radio-dot" />
                    </div>
                    <div className="package-card-name" dangerouslySetInnerHTML={{
                      __html: pkg.name
                        .replace(/(Single|Double|Triple)/g, "<strong>$1</strong>")
                        .replace(/(Gloves|Shoes)/g, "<strong>$1</strong>")
                    }} />
                  </div>
                  <div className="package-card-price">
                    ${pkg.price}<span>USD</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- Step 2: Mockup Selection (Suit / Gloves / Shoes) ---- */
/* Uses shared MockupSelectionStep component with sticky bar */

/* ---- Color Selection ---- */
// No maximum color limit

function ColorSelection({ selections, onChange, currentStep, totalSteps }) {
  const selected = selections.primary || [];

  // Build preview gradient from selected colors
  const previewStyle = () => {
    if (selected.length === 0) return "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)";
    if (selected.length === 1) return selected[0].hex;
    const step = 100 / selected.length;
    const stops = selected.map((c, i) => `${c.hex} ${i * step}%, ${c.hex} ${(i + 1) * step}%`).join(", ");
    return `linear-gradient(135deg, ${stops})`;
  };

  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-badge">Step {currentStep} of {totalSteps}</div>
        <h2 className="step-title">Choose Your Colors</h2>
        <p className="step-subtitle">
          Select as many colors as you like for your custom gear. Our designer will create a mockup based on your choices.
        </p>
      </div>
      <div className="color-selection-area">
        {/* Color Preview */}
        <div className="color-preview" style={{ background: previewStyle() }}>
          {selected.length === 0 && (
            <div className="color-preview-label">Select colors below</div>
          )}
        </div>

        {/* Selected swatches row */}
        {selected.length > 0 && (
          <div className="color-selected-row">
            <span className="color-selected-label">Selected ({selected.length}):</span>
            <div className="color-selected-chips">
              {selected.map((c) => (
                <div key={c.hex} className="color-chip">
                  <span className="color-chip-dot" style={{ backgroundColor: c.hex }} />
                  <span className="color-chip-name">{c.name}</span>
                  <button
                    className="color-chip-remove"
                    onClick={() => onChange("primary", c)}
                    title={`Remove ${c.name}`}
                  >✕</button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="color-sections">
          <div>
            <div className="color-section-title">
              Primary Color
            </div>
            <div className="color-swatches">
              {COLORS.map((color) => {
                const isSelected = selected.some((c) => c.hex === color.hex);
                return (
                  <div
                    key={color.hex}
                    className={`color-swatch ${isSelected ? "selected" : ""}`}
                    style={{ backgroundColor: color.hex, cursor: "pointer" }}
                    onClick={() => onChange("primary", color)}
                    title={color.name}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && onChange("primary", color)}
                  >
                    <div className="color-swatch-check">
                      <CheckIcon size={14} color={color.light ? "#000" : "#fff"} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Customer Info Form ---- */
function CustomerInfoForm({ info, onChange, errors, onSubmit, isSubmitting, currentStep, totalSteps, orderData }) {
  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-badge">Step {currentStep} of {totalSteps}</div>
        <h2 className="step-title">Your Details &amp; Shipping</h2>
        <p className="step-subtitle">Enter your contact details and shipping address, then pay securely with Stripe. A dedicated designer will email your custom mockup within 24 hours, and production starts only after you approve it.</p>
      </div>
      <div className="customer-form">
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input
            type="text"
            className={`form-input ${errors.name ? "error" : ""}`}
            placeholder="Enter your full name"
            value={info.name}
            onChange={(e) => onChange("name", e.target.value)}
          />
          {errors.name && <div className="form-error">{errors.name}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            type="email"
            className={`form-input ${errors.email ? "error" : ""}`}
            placeholder="Enter your email address"
            value={info.email}
            onChange={(e) => onChange("email", e.target.value)}
          />
          {errors.email && <div className="form-error">{errors.email}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Contact Number (WhatsApp)</label>
          <input
            type="tel"
            className={`form-input ${errors.phone ? "error" : ""}`}
            placeholder="WhatsApp number with country code"
            value={info.phone}
            onChange={(e) => onChange("phone", e.target.value)}
          />
          {errors.phone && <div className="form-error">{errors.phone}</div>}
        </div>

        {/* Shipping address (added 2026-11-26 for pay-now checkout) */}
        <div className="order-summary-title" style={{ marginTop: 8 }}>Shipping Address</div>
        <AddressField label="Street Address" field="addressLine1" placeholder="House number and street" info={info} onChange={onChange} errors={errors} autoComplete="address-line1" />
        <AddressField label="Apartment, suite, etc. (optional)" field="addressLine2" placeholder="Apartment, suite, unit" info={info} onChange={onChange} errors={errors} autoComplete="address-line2" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0 16px" }}>
          <AddressField label="City" field="city" placeholder="City" info={info} onChange={onChange} errors={errors} autoComplete="address-level2" />
          <AddressField label="State / Province" field="state" placeholder="e.g. MA" info={info} onChange={onChange} errors={errors} autoComplete="address-level1" />
          <AddressField label="ZIP / Postal Code" field="postalCode" placeholder="ZIP code" info={info} onChange={onChange} errors={errors} autoComplete="postal-code" />
          <div className="form-group">
            <label className="form-label">Country</label>
            <select
              className={`form-input ${errors.country ? "error" : ""}`}
              value={info.country}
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

        <LogoUpload
          onUploadSuccess={info.onLogoUpload} 
          description={info.logoNotes} 
          onDescriptionChange={info.onLogoNotesChange} 
        />

        {/* Order Summary */}
        <div className="order-summary">
          <div className="order-summary-title">Order Summary</div>
          <div className="order-summary-item">
            <span className="order-summary-label">Package</span>
            <span className="order-summary-value">{orderData.package?.name || "—"}</span>
          </div>
          <div className="order-summary-item" style={{ alignItems: "flex-start" }}>
            <span className="order-summary-label">Suit Design</span>
            <span className="order-summary-value" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {orderData.suitMockup?.name || "—"}
              {orderData.suitMockup?.image && (
                <img src={orderData.suitMockup.image} alt={orderData.suitMockup.name} style={{ width: "80px", borderRadius: "4px" }} />
              )}
            </span>
          </div>
          {orderData.glovesMockup && (
            <div className="order-summary-item" style={{ alignItems: "flex-start" }}>
              <span className="order-summary-label">Gloves Design</span>
              <span className="order-summary-value" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {orderData.glovesMockup.name}
                {orderData.glovesMockup.image && (
                  <img src={orderData.glovesMockup.image} alt={orderData.glovesMockup.name} style={{ width: "80px", borderRadius: "4px" }} />
                )}
              </span>
            </div>
          )}
          {orderData.shoesMockup && (
            <div className="order-summary-item" style={{ alignItems: "flex-start" }}>
              <span className="order-summary-label">Shoes Design</span>
              <span className="order-summary-value" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {orderData.shoesMockup.name}
                {orderData.shoesMockup.image && (
                  <img src={orderData.shoesMockup.image} alt={orderData.shoesMockup.name} style={{ width: "80px", borderRadius: "4px" }} />
                )}
              </span>
            </div>
          )}
          <div className="order-summary-item">
            <span className="order-summary-label">Colors</span>
            <span className="order-summary-value" style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              {(orderData.colors?.primary || []).map((c) => (
                <span key={c.hex} title={c.name} style={{ width: 18, height: 18, borderRadius: 4, background: c.hex, display: "inline-block", border: "1px solid rgba(255,255,255,0.2)" }} />
              ))}
              {(!orderData.colors?.primary || orderData.colors.primary.length === 0) && (
                <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.8rem" }}>None selected</span>
              )}
            </span>
          </div>
          <div className="order-summary-item">
            <span className="order-summary-label">Shipping</span>
            <span className="order-summary-value">{customShippingDollars(orderData.package?.id) === 0 ? "Free (deal)" : `$${customShippingDollars(orderData.package?.id)} USD`}</span>
          </div>
          <div className="order-summary-total">
            <span className="order-summary-total-label">Total</span>
            <span className="order-summary-total-price">${Number(orderData.package?.price || 0) + customShippingDollars(orderData.package?.id)} USD</span>
          </div>
          <p style={{ margin: "12px 0 0", fontSize: "0.8rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.5 }}>
            🔒 You&apos;ll pay on Stripe&apos;s secure checkout page. Card details never touch our site.
          </p>
        </div>
      </div>
    </div>
  );
}

function AddressField({ label, field, placeholder, info, onChange, errors, autoComplete }) {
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

/* ---- Success Screen ---- */
function SuccessScreen() {
  return (
    <div className="success-screen">
      <div className="success-icon">
        <CheckIcon size={42} color="#16a34a" />
      </div>
      <h2 className="success-title">Order Submitted!</h2>
      <p className="success-message">
        Thank you for your custom order! A dedicated designer will contact you within 24 hours with a mockup of your product. Please keep your order number handy for reference.
      </p>
      <Link
        href="/custom-race-suit"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "16px 32px",
          background: "#dc2626",
          borderRadius: 10,
          color: "#fff",
          fontWeight: 700,
          fontSize: 15,
          textDecoration: "none",
          transition: "all 0.3s ease",
        }}
      >
        Back to Custom Suits
      </Link>
    </div>
  );
}

/* ============================================
   MAIN COMPONENT
   ============================================ */
export default function CustomOrderPage() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [suitMockup, setSuitMockup] = useState(null);
  const [glovesMockup, setGlovesMockup] = useState(null);
  const [shoesMockup, setShoesMockup] = useState(null);
  const [colors, setColors] = useState({ primary: [] });
  const [customLogoUrls, setCustomLogoUrls] = useState([]);
  const [customLogoNotes, setCustomLogoNotes] = useState("");
  const [customerInfo, setCustomerInfo] = useState({
    name: "", email: "", phone: "",
    addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "US",
  });
  // Set when the customer comes back from Stripe without paying.
  const [paymentNotice, setPaymentNotice] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // One idempotency key per order ATTEMPT, reused on every retry so a
  // resubmission returns the original order instead of creating a second.
  const submissionIdRef = useRef(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Pre-select package from URL param (e.g. ?package=single-suit-gloves)
  // and jump straight to mockup selection (Step 2)
  useEffect(() => {
    const paramId = searchParams.get("package");
    if (!paramId) return;
    const allPackages = PACKAGES.flatMap((cat) => cat.items);
    const match = allPackages.find((p) => p.id === paramId);
    if (match) {
      setSelectedPackage(match);
      setCurrentStep(1); // skip to mockup selection
    }
  }, [searchParams]);

  // Back from Stripe without paying (?payment=cancelled): restore the form
  // and the same submissionId, so paying again reuses the saved order.
  useEffect(() => {
    if (searchParams.get("payment") !== "cancelled") return;
    let draft = null;
    try { draft = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) || "null"); } catch { draft = null; }
    const orderRef = searchParams.get("order");
    if (draft) {
      setSelectedPackage(draft.selectedPackage || null);
      setSuitMockup(draft.suitMockup || null);
      setGlovesMockup(draft.glovesMockup || null);
      setShoesMockup(draft.shoesMockup || null);
      setColors(draft.colors || { primary: [] });
      setCustomLogoUrls(draft.customLogoUrls || []);
      setCustomLogoNotes(draft.customLogoNotes || "");
      if (draft.customerInfo) setCustomerInfo((prev) => ({ ...prev, ...draft.customerInfo }));
      submissionIdRef.current = draft.submissionId || null;
      // Jump to the last step once the steps list reflects the package.
      setTimeout(() => setCurrentStep(99), 0);
    }
    setPaymentNotice(
      `Payment wasn't completed${orderRef ? ` for order ${orderRef}` : ""}. Nothing was charged. ` +
      (draft ? "Your details are saved below — press Pay Securely to try again." : "Please fill in the form again, or contact us for help.")
    );
  }, [searchParams]);

  // Determine which steps are needed based on the selected package
  const steps = useMemo(() => {
    const s = [
      { id: "package", label: "Package" },
      { id: "suit", label: "Suit Design" },
    ];
    if (selectedPackage?.includes?.includes("gloves")) {
      s.push({ id: "gloves", label: "Gloves" });
    }
    if (selectedPackage?.includes?.includes("shoes")) {
      s.push({ id: "shoes", label: "Shoes" });
    }
    s.push({ id: "colors", label: "Colors" });
    s.push({ id: "info", label: "Your Info" });
    return s;
  }, [selectedPackage]);

  const totalSteps = steps.length;
  useEffect(() => {
    if (currentStep > totalSteps - 1) setCurrentStep(totalSteps - 1);
  }, [currentStep, totalSteps]);
  const currentStepId = steps[currentStep]?.id;

  const handleColorChange = useCallback((area, color) => {
    if (area !== "primary") return;
    setColors((prev) => {
      const current = prev.primary || [];
      const alreadySelected = current.some((c) => c.hex === color.hex);
      if (alreadySelected) {
        // Deselect — remove it
        return { primary: current.filter((c) => c.hex !== color.hex) };
      }
      return { primary: [...current, color] };
    });
  }, []);

  const handleCustomerInfoChange = useCallback((field, value) => {
    setCustomerInfo((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: null }));
  }, []);

  const validateForm = () => {
    const errors = {};
    if (!customerInfo.name.trim()) errors.name = "Please enter your name";
    if (!customerInfo.email.trim()) errors.email = "Please enter your email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerInfo.email)) errors.email = "Please enter a valid email";
    if (!customerInfo.phone.trim()) errors.phone = "Please enter your phone number";
    if (!customerInfo.addressLine1.trim()) errors.addressLine1 = "Please enter your street address";
    if (!customerInfo.city.trim()) errors.city = "Please enter your city";
    if (!customerInfo.state.trim()) errors.state = "Please enter your state or province";
    if (!customerInfo.postalCode.trim()) errors.postalCode = "Please enter your ZIP / postal code";
    if (!customerInfo.country) errors.country = "Please choose your country";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const canProceed = () => {
    switch (currentStepId) {
      case "package": return !!selectedPackage;
      case "suit": return !!suitMockup;
      case "gloves": return !!glovesMockup;
      case "shoes": return !!shoesMockup;
      case "colors": return colors.primary.length > 0;
      case "info": return true;
      default: return false;
    }
  };

  const handleNext = async () => {
    if (currentStepId === "info") {
      if (!validateForm()) return;
      await handleSubmit();
      return;
    }
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async () => {
    if (!submissionIdRef.current) submissionIdRef.current = makeSubmissionId();
    setIsSubmitting(true);
    try {
      const payload = {
        customer: customerInfo,
        package: {
          id: selectedPackage.id,
          name: selectedPackage.name,
          price: selectedPackage.price,
          includes: selectedPackage.includes,
        },
        productType: "custom-race-suit",
        checkout: "stripe", // save the order, then pay on Stripe Checkout
        attribution: getAttribution(),
        submissionId: submissionIdRef.current,
        suitMockup,
        glovesMockup: selectedPackage?.includes?.includes("gloves") ? glovesMockup : null,
        shoesMockup: selectedPackage?.includes?.includes("shoes") ? shoesMockup : null,
        colors,
        customLogoUrl: customLogoUrls[0] || null,
        customLogoUrls,
        customLogoNotes,
        quantity: 1,
      };

      const res = await fetch("/api/custom-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const e = new Error(data.error || "Failed to submit order");
        e.userMessage = data.error; // server messages are written for customers
        throw e;
      }

      // GA4: generate_lead + quote_submitted (+ Google Ads lead conversion)
      gtag.quoteSubmitted({
        productType: payload.productType,
        packageName: payload.package?.name || "",
        value: payload.package?.price || 0,
        referenceId: data.orderId || data.orderNumber || "",
      });

      if (data.checkoutUrl) {
        // Keep the form (and the same submissionId) in case they come back
        // from Stripe without paying, then leave for the payment page.
        try {
          window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({
            selectedPackage, suitMockup, glovesMockup, shoesMockup, colors,
            customLogoUrls, customLogoNotes, customerInfo,
            submissionId: submissionIdRef.current,
          }));
        } catch { /* storage full or blocked: the redirect still works */ }
        gtag.event("checkout_started", {
          currency: "USD",
          value: (Number(payload.package?.price) || 0) + customShippingDollars(payload.package?.id),
          checkout_type: "custom_order",
          transaction_id: data.orderId || "",
        });
        window.location.assign(data.checkoutUrl);
        return; // keep the spinner until the browser leaves
      }

      submissionIdRef.current = null;
      setIsSuccess(true);
    } catch (err) {
      console.error("Order submission error:", err);
      alert(err.userMessage || "There was an error submitting your order. Please try again.");
      setIsSubmitting(false);
    }
  };

  // When package changes and we're past step 1, reset to step 1
  const handlePackageSelect = (pkg) => {
    setSelectedPackage(pkg);
    // Reset dependent selections if package type changed
    if (selectedPackage && !pkg.includes.includes("gloves")) setGlovesMockup(null);
    if (selectedPackage && !pkg.includes.includes("shoes")) setShoesMockup(null);
  };

  if (isSuccess) {
    return (
      <div className="custom-order-page">
        <SuccessScreen />
      </div>
    );
  }

  const orderDataForSummary = {
    package: selectedPackage,
    suitMockup,
    glovesMockup,
    shoesMockup,
    colors,
  };

  return (
    <div className="custom-order-page">
      {paymentNotice && (
        <div role="status" style={{ maxWidth: 900, margin: "16px auto 0", padding: "12px 16px", borderRadius: 8, background: "rgba(234,179,8,0.12)", border: "1px solid rgba(234,179,8,0.5)", color: "#fde68a", fontSize: "0.95rem" }}>
          {paymentNotice}
        </div>
      )}
      {/* Progress Bar */}
      <div className="order-progress-bar">
        <div className="progress-steps">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div
                className="progress-step"
                onClick={() => {
                  // Only allow going to completed steps
                  if (index < currentStep) setCurrentStep(index);
                }}
                style={{ cursor: index < currentStep ? "pointer" : "default" }}
              >
                <div
                  className={`progress-step-number ${index === currentStep ? "active" : index < currentStep ? "completed" : ""
                    }`}
                >
                  {index < currentStep ? <CheckIcon size={16} /> : index + 1}
                </div>
                <span
                  className={`progress-step-label ${index === currentStep ? "active" : index < currentStep ? "completed" : ""
                    }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`progress-connector ${index < currentStep ? "completed" : ""}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="custom-order-container">
        {currentStepId === "package" && (
          <PackageSelection selected={selectedPackage} onSelect={handlePackageSelect} />
        )}

        {currentStepId === "suit" && (
          <MockupSelectionStep
            mockups={SUIT_MOCKUPS}
            selected={suitMockup}
            onSelect={setSuitMockup}
            title="Select Your Suit Design"
            subtitle={`Browse our collection of ${SUIT_MOCKUPS.length} custom suit designs. Select the one that matches your racing style.`}
            label="Suit Design"
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
            onBack={handleBack}
            onContinue={handleNext}
            canGoBack={currentStep > 0}
            variant="carousel"
          />
        )}

        {currentStepId === "gloves" && (
          <MockupSelectionStep
            mockups={GLOVES_MOCKUPS}
            selected={glovesMockup}
            onSelect={setGlovesMockup}
            title="Select Your Gloves Design"
            subtitle="Choose your preferred gloves design to complement your suit."
            label="Gloves Design"
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
            onBack={handleBack}
            onContinue={handleNext}
          />
        )}

        {currentStepId === "shoes" && (
          <MockupSelectionStep
            mockups={SHOES_MOCKUPS}
            selected={shoesMockup}
            onSelect={setShoesMockup}
            title="Select Your Shoes Design"
            subtitle="Select your racing shoes design to complete the look."
            label="Shoes Design"
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
            onBack={handleBack}
            onContinue={handleNext}
          />
        )}

        {currentStepId === "colors" && (
          <ColorSelection
            selections={colors}
            onChange={handleColorChange}
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
          />
        )}

        {currentStepId === "info" && (
          <CustomerInfoForm
            info={{ ...customerInfo, onLogoUpload: setCustomLogoUrls, logoNotes: customLogoNotes, onLogoNotesChange: setCustomLogoNotes }}
            onChange={handleCustomerInfoChange}
            errors={formErrors}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
            orderData={orderDataForSummary}
          />
        )}

        {/* Navigation Buttons — hidden on design steps (sticky bar handles it).
            "package" restored to the shared nav 2026-09-20 since PackageSelection
            has no built-in Continue button (PackageConfigurator did). */}
        {!["suit", "gloves", "shoes"].includes(currentStepId) && <div className="step-navigation">
          {currentStep > 0 ? (
            <button className="btn-back" onClick={handleBack}>
              <ArrowLeft /> Back
            </button>
          ) : (
            <div />
          )}

          <button
            className={`btn-next ${currentStepId === "info" ? "btn-submit" : ""}`}
            onClick={handleNext}
            disabled={!canProceed() || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div className="spinner" /> Opening secure payment...
              </>
            ) : currentStepId === "info" ? (
              <>
                Pay Securely — ${Number(selectedPackage?.price || 0) + customShippingDollars(selectedPackage?.id)} <ArrowRight />
              </>
            ) : (
              <>
                Continue <ArrowRight />
              </>
            )}
          </button>
        </div>}
      </div>
    </div>
  );
}
