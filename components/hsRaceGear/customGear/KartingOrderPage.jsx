"use client";
import React, { useRef, useState, useCallback, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import MockupSelectionStep from "@/components/hsRaceGear/customGear/MockupSelectionStep";
import PackageConfigurator from "@/components/hsRaceGear/customGear/PackageConfigurator";
import LogoUpload from "@/components/hsRaceGear/customGear/LogoUpload";
import { getAttribution } from "@/lib/attribution";
import { customShippingDollars } from "@/lib/customShipping";
import * as gtag from "@/lib/gtag";
import { makeSubmissionId } from "@/lib/submissionId";
import { EMPTY_ADDRESS, validateAddress, ShippingAddressFields, SecurePaymentNote, PaymentNotice, saveDraft, readCancelledReturn } from "@/components/hsRaceGear/customGear/payNow";
import "@/public/css/custom-order.css";
import "@/public/css/mockup-lightbox.css";

/* ============================================
   DATA — Karting Suit Order
   ============================================ */

const PACKAGES = [
  {
    category: "KARTING SUIT ONLY",
    items: [
      { id: "karting-suit", name: "Custom Karting Suit", price: 289, includes: ["suit"] },
    ],
  },
  {
    category: "KARTING SUIT + GLOVES",
    items: [
      { id: "karting-suit-gloves", name: "Custom Karting Suit + Custom Gloves", price: 315, includes: ["suit", "gloves"] },
    ],
  },
  {
    category: "KARTING SUIT + GLOVES + SHOES",
    items: [
      { id: "karting-suit-gloves-shoes", name: "Custom Karting Suit + Custom Gloves + Custom Shoes", price: 415, includes: ["suit", "gloves", "shoes"] },
    ],
  },
];

/* Package configurator data — karting has 1 layer (auto-selected) */
const KARTING_LAYERS = [
  { id: "karting", label: "Karting Suit", cert: "SFI 3.2A/1", basePrice: 289 },
];
const KARTING_ADDONS = [
  { key: "gloves", label: "Custom Gloves", cert: "SFI 3.3/5", price: 26 },
  { key: "shoes", label: "Custom Shoes", cert: "SFI 3.3/5", price: 100 },
];
const ALL_PACKAGES = PACKAGES.flatMap((cat) => cat.items);

// 30 karting suit mockups — all from new mock directory
const SUIT_MOCKUPS = Array.from({ length: 30 }, (_, i) => {
  const num = i + 1;
  return {
    id: `karting-suit-${num}`,
    name: `Design ${num}`,
    number: num,
    image: `/images/suit_mock/KARTING SUITS/${num}.webp`,
  };
});

// Expanded gloves library — 25 designs in /images/Custom Gloves/
const GLOVES_MOCKUPS = Array.from({ length: 25 }, (_, i) => ({
  id: `gloves-${i + 1}`,
  name: `Gloves Design ${i + 1}`,
  number: i + 1,
  image: `/images/Custom Gloves/${i + 1}.webp`,
}));

// Expanded shoes library — 51 designs in /images/shoes-1/
const SHOES_MOCKUPS = Array.from({ length: 51 }, (_, i) => ({
  id: `shoes-${i + 1}`,
  name: `Shoes Design ${i + 1}`,
  number: i + 1,
  image: `/images/shoes-1/${i + 1}.webp`,
}));

const COLORS = [
  { name: "Bright Red",    hex: "#dc2626" },
  { name: "Maroon",        hex: "#7f1d1d" },
  { name: "Black",         hex: "#000000" },
  { name: "Teal",          hex: "#14b8a6" },
  { name: "White",         hex: "#ffffff", light: true },
  { name: "Royal Blue",    hex: "#0d3e92" },
  { name: "Sky Blue",      hex: "#327eec" },
  { name: "Navy Blue",     hex: "#00054f" },
  { name: "Orange",        hex: "#ea580c" },
  { name: "Flo Orange",    hex: "#fe360f" },
  { name: "Yellow",        hex: "#facc15", light: true },
  { name: "Flo Yellow",    hex: "#c6f700", light: true },
  { name: "Green",         hex: "#16a34a" },
  { name: "Flo Green",     hex: "#6beb0c", light: true },
  { name: "Pink",          hex: "#f511b7" },
  { name: "Purple",        hex: "#8b428f" },
  { name: "Golden",        hex: "#d4a017" },
  { name: "Grey",          hex: "#808080" },
  { name: "Dark Grey",     hex: "#374151" },
  { name: "Medium Grey",   hex: "#6b7280" },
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

/* PackageSelection replaced by shared PackageConfigurator */
/* Uses shared MockupSelectionStep component with sticky bar */

function ColorSelection({ selections, onChange, currentStep, totalSteps }) {
  const colorAreas = [
    { key: "primary", label: "Primary Color" },
    { key: "secondary", label: "Secondary Color" },
    { key: "accent", label: "Accent / Stripe Color" },
  ];

  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-badge">Step {currentStep} of {totalSteps}</div>
        <h2 className="step-title">Choose Your Colors</h2>
        <p className="step-subtitle">Select up to 3 colors for your custom karting gear. Our designer will create a mockup based on your choices. <strong>Pick at least a primary colour to continue.</strong></p>
      </div>
      <div className="color-selection-area">
        <div
          className="color-preview"
          style={{
            background: selections.primary
              ? `linear-gradient(135deg, ${selections.primary.hex} 0%, ${selections.primary.hex} 40%, ${selections.secondary?.hex || "#222"} 40%, ${selections.secondary?.hex || "#222"} 70%, ${selections.accent?.hex || "#333"} 70%, ${selections.accent?.hex || "#333"} 100%)`
              : "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
          }}
        >
          {!selections.primary && (
            <div className="color-preview-label">Select colors below</div>
          )}
        </div>

        <div className="color-sections">
          {colorAreas.map((area) => (
            <div key={area.key}>
              <div className="color-section-title">
                {area.label}
                {selections[area.key] && (
                  <span className="color-name-tag" style={{ marginLeft: 12 }}>
                    {selections[area.key].name}
                  </span>
                )}
              </div>
              <div className="color-swatches">
                {COLORS.map((color) => (
                  <div
                    key={color.hex + area.key}
                    className={`color-swatch ${selections[area.key]?.hex === color.hex ? "selected" : ""}`}
                    style={{ backgroundColor: color.hex }}
                    onClick={() => onChange(area.key, color)}
                    title={color.name}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && onChange(area.key, color)}
                  >
                    <div className="color-swatch-check">
                      <CheckIcon size={14} color={color.light ? "#000" : "#fff"} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CustomerInfoForm({ info, onChange, errors, isSubmitting, currentStep, totalSteps, orderData }) {
  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-badge">Step {currentStep} of {totalSteps}</div>
        <h2 className="step-title">Your Information</h2>
        <p className="step-subtitle">Enter your contact details. A dedicated designer will reach out within 24 hours with your custom mockup.</p>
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


        <ShippingAddressFields info={info} onChange={onChange} errors={errors} />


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
          <div className="order-summary-item">
            <span className="order-summary-label">Suit Design</span>
            <span className="order-summary-value">{orderData.suitMockup?.name || "—"}</span>
          </div>
          {orderData.glovesMockup && (
            <div className="order-summary-item">
              <span className="order-summary-label">Gloves Design</span>
              <span className="order-summary-value">{orderData.glovesMockup.name}</span>
            </div>
          )}
          {orderData.shoesMockup && (
            <div className="order-summary-item">
              <span className="order-summary-label">Shoes Design</span>
              <span className="order-summary-value">{orderData.shoesMockup.name}</span>
            </div>
          )}
          <div className="order-summary-item">
            <span className="order-summary-label">Colors</span>
            <span className="order-summary-value" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              {["primary", "secondary", "accent"].map((k) => orderData.colors?.[k] && (
                <span key={k} title={orderData.colors[k].name} style={{ width: 18, height: 18, borderRadius: 4, background: orderData.colors[k].hex, display: "inline-block", border: "1px solid rgba(255,255,255,0.2)" }} />
              ))}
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
          <SecurePaymentNote />
        </div>
      </div>
    </div>
  );
}

function SuccessScreen() {
  return (
    <div className="success-screen">
      <div className="success-icon">
        <CheckIcon size={42} color="#16a34a" />
      </div>
      <h2 className="success-title">Order Submitted!</h2>
      <p className="success-message">
        Thank you for your custom karting order! A dedicated designer will contact you within 24 hours with a mockup of your product. Please keep your order number handy for reference.
      </p>
      <Link
        href="/custom-karting-suit"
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
        Back to Custom Karting Suits
      </Link>
    </div>
  );
}

/* ============================================
   MAIN COMPONENT
   ============================================ */
export default function KartingOrderPage() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [suitMockup, setSuitMockup] = useState(null);
  const [glovesMockup, setGlovesMockup] = useState(null);
  const [shoesMockup, setShoesMockup] = useState(null);
  const [colors, setColors] = useState({ primary: null, secondary: null, accent: null });
  const [customLogoUrls, setCustomLogoUrls] = useState([]);
  const [customLogoNotes, setCustomLogoNotes] = useState("");
  const [customerInfo, setCustomerInfo] = useState({ name: "", email: "", phone: "", ...EMPTY_ADDRESS });
  const [paymentNotice, setPaymentNotice] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // One idempotency key per order ATTEMPT, reused on every retry so a
  // resubmission returns the original order instead of creating a second.
  const submissionIdRef = useRef(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Back from Stripe without paying: refill the form and reuse the same order.
  useEffect(() => {
    const r = readCancelledReturn("hs_karting_order_draft", new URLSearchParams(window.location.search));
    if (!r) return;
    setPaymentNotice(r.notice);
    const d = r.draft;
    if (!d) return;
    if (d.selectedPackage !== undefined) setSelectedPackage(d.selectedPackage);
    if (d.suitMockup !== undefined) setSuitMockup(d.suitMockup);
    if (d.glovesMockup !== undefined) setGlovesMockup(d.glovesMockup);
    if (d.shoesMockup !== undefined) setShoesMockup(d.shoesMockup);
    if (d.colors !== undefined) setColors(d.colors);
    if (d.customLogoUrls !== undefined) setCustomLogoUrls(d.customLogoUrls);
    if (d.customLogoNotes !== undefined) setCustomLogoNotes(d.customLogoNotes);
    if (d.customerInfo) setCustomerInfo((prev) => ({ ...prev, ...d.customerInfo }));
    submissionIdRef.current = d.submissionId || null;
    setTimeout(() => setCurrentStep(99), 0); // clamped to the last step below
  }, []);

  // Pre-select package from URL param (e.g. ?package=karting-suit-gloves)
  // and jump straight to suit design selection (Step 2)
  useEffect(() => {
    const paramId = searchParams.get("package");
    if (!paramId) return;
    const allPackages = PACKAGES.flatMap((cat) => cat.items);
    const match = allPackages.find((p) => p.id === paramId);
    if (match) {
      setSelectedPackage(match);
      setCurrentStep(1); // skip to suit design selection
    }
  }, [searchParams]);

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
    // Colour step (Dec 2026): the picker existed but was never in the flow,
    // so every karting order arrived with "No colours selected".
    s.push({ id: "colors", label: "Colors" });
    s.push({ id: "info", label: "Your Info" });
    return s;
  }, [selectedPackage]);

  const totalSteps = steps.length;

  useEffect(() => { if (currentStep > totalSteps - 1) setCurrentStep(totalSteps - 1); }, [currentStep, totalSteps]);
  const currentStepId = steps[currentStep]?.id;

  const handleColorChange = useCallback((area, color) => {
    setColors((prev) => ({ ...prev, [area]: color }));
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
    Object.assign(errors, validateAddress(customerInfo));
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const canProceed = () => {
    switch (currentStepId) {
      case "package": return !!selectedPackage;
      case "suit": return !!suitMockup;
      case "gloves": return !!glovesMockup;
      case "shoes": return !!shoesMockup;
      case "colors": return !!colors.primary; // primary colour required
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
        productType: "karting-suit",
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
      if (!res.ok) { const e = new Error(data.error || "Failed to submit order"); e.userMessage = data.error; throw e; }

      // GA4: generate_lead + quote_submitted (+ Google Ads lead conversion)
      gtag.quoteSubmitted({
        productType: payload.productType,
        packageName: payload.package?.name || "",
        value: payload.package?.price || 0,
        referenceId: data.orderId || data.orderNumber || "",
      });

      if (data.checkoutUrl) {
        // Keep the form (same submissionId) in case they cancel on Stripe, then pay.
        saveDraft("hs_karting_order_draft", { selectedPackage, suitMockup, glovesMockup, shoesMockup, colors, customLogoUrls, customLogoNotes, customerInfo, submissionId: submissionIdRef.current });
        gtag.event("checkout_started", { currency: "USD", value: Number(payload.package?.price) || 0, checkout_type: "custom_order", transaction_id: data.orderId || "" });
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

  const handlePackageSelect = (pkg) => {
    setSelectedPackage(pkg);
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
      <PaymentNotice text={paymentNotice} />
            {/* Progress Bar */}
      <div className="order-progress-bar">
        <div className="progress-steps">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div
                className="progress-step"
                onClick={() => {
                  if (index < currentStep) setCurrentStep(index);
                }}
                style={{ cursor: index < currentStep ? "pointer" : "default" }}
              >
                <div
                  className={`progress-step-number ${
                    index === currentStep ? "active" : index < currentStep ? "completed" : ""
                  }`}
                >
                  {index < currentStep ? <CheckIcon size={16} /> : index + 1}
                </div>
                <span
                  className={`progress-step-label ${
                    index === currentStep ? "active" : index < currentStep ? "completed" : ""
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
          <PackageConfigurator
            layers={KARTING_LAYERS}
            addons={KARTING_ADDONS}
            packages={ALL_PACKAGES}
            selected={selectedPackage}
            onSelect={handlePackageSelect}
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
            onContinue={handleNext}
          />
        )}

        {currentStepId === "suit" && (
          <MockupSelectionStep
            mockups={SUIT_MOCKUPS}
            selected={suitMockup}
            onSelect={setSuitMockup}
            title="Select Your Karting Suit Design"
            subtitle={`Browse our collection of ${SUIT_MOCKUPS.length} custom karting suit designs. Select the one that matches your style.`}
            label="Karting Suit Design"
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
            onBack={handleBack}
            onContinue={handleNext}
            canGoBack={currentStep > 0}
          />
        )}

        {currentStepId === "gloves" && (
          <MockupSelectionStep
            mockups={GLOVES_MOCKUPS}
            selected={glovesMockup}
            onSelect={setGlovesMockup}
            title="Select Your Gloves Design"
            subtitle="Choose your preferred gloves design to complement your karting suit."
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
            isSubmitting={isSubmitting}
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
            orderData={orderDataForSummary}
          />
        )}

        {/* Navigation Buttons — hidden on design steps (sticky bar handles it) */}
        {!["suit", "gloves", "shoes", "package"].includes(currentStepId) && <div className="step-navigation">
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
                Pay Securely <ArrowRight />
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
