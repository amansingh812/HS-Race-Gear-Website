"use client";
import React, { useRef, useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import MockupSelectionStep from "@/components/hsRaceGear/customGear/MockupSelectionStep";
import LogoUpload from "@/components/hsRaceGear/customGear/LogoUpload";
import { getAttribution } from "@/lib/attribution";
import { customShippingDollars } from "@/lib/customShipping";
import * as gtag from "@/lib/gtag";
import { makeSubmissionId } from "@/lib/submissionId";
import { EMPTY_ADDRESS, validateAddress, ShippingAddressFields, SecurePaymentNote, PaymentNotice, saveDraft, readCancelledReturn } from "@/components/hsRaceGear/customGear/payNow";
import "@/public/css/custom-order.css";
import "@/public/css/mockup-lightbox.css";

/* ============================================
   DATA
   ============================================ */

// Expanded gloves library — 25 designs in /images/Custom Gloves/
// (converted from JPG to WebP 2026-06-26, 86MB → 3.2MB total).
const GLOVES_MOCKUPS = Array.from({ length: 25 }, (_, i) => ({
    id: `gloves-${i + 1}`,
    name: `Design ${i + 1}`,
    number: i + 1,
    image: `/images/Custom Gloves/${i + 1}.webp`,
}));

const GLOVE_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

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

const PRICE = 115;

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
   STEP 1 — Gloves Design
   ============================================ */
/* Uses shared MockupSelectionStep component with sticky bar */

/* ============================================
   STEP 2 — Colours
   ============================================ */
function ColorSelection({ selections, onChange, currentStep, totalSteps }) {
    const singleAreas = [
        { key: "primary", label: "Fabric (Base Color)" },
        { key: "secondary", label: "Front Palm Color" },
    ];

    // Designing Color allows multiple selections
    const designingColors = selections.accent || [];

    const toggleDesigningColor = (color) => {
        const current = selections.accent || [];
        const exists = current.some((c) => c.hex === color.hex);
        if (exists) {
            onChange("accent", current.filter((c) => c.hex !== color.hex));
        } else {
            onChange("accent", [...current, color]);
        }
    };

    // Build preview gradient from all selected colors
    const allColors = [
        selections.primary?.hex,
        selections.secondary?.hex,
        ...(designingColors.map((c) => c.hex)),
    ].filter(Boolean);

    const previewBg = allColors.length > 0
        ? `linear-gradient(135deg, ${allColors.map((c, i) => `${c} ${(i / allColors.length) * 100}%, ${c} ${((i + 1) / allColors.length) * 100}%`).join(", ")})`
        : "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)";

    return (
        <div className="step-content">
            <div className="step-header">
                <div className="step-badge">Step {currentStep} of {totalSteps}</div>
                <h2 className="step-title">Choose Your Colours</h2>
                <p className="step-subtitle">Select colours for your custom gloves. Our designer will create a mockup based on your choices. <strong>Pick at least a primary colour to continue.</strong></p>
            </div>
            <div className="color-selection-area">
                <div
                    className="color-preview"
                    style={{
                        maxWidth: 300,
                        aspectRatio: "4/3",
                        background: previewBg,
                    }}
                >
                    {!selections.primary && (
                        <div className="color-preview-label">Select colours below</div>
                    )}
                </div>

                <div className="color-sections">
                    {/* Single-select: Fabric + Front Palm */}
                    {singleAreas.map((area) => (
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

                    {/* Multi-select: Designing Color */}
                    <div>
                        <div className="color-section-title">
                            Designing Color
                            <span style={{ fontSize: "0.75rem", fontWeight: 400, opacity: 0.7, marginLeft: 8 }}>(select multiple)</span>
                            {designingColors.length > 0 && (
                                <span className="color-name-tag" style={{ marginLeft: 12 }}>
                                    {designingColors.map((c) => c.name).join(", ")}
                                </span>
                            )}
                        </div>
                        <div className="color-swatches">
                            {COLORS.map((color) => (
                                <div
                                    key={color.hex + "accent"}
                                    className={`color-swatch ${designingColors.some((c) => c.hex === color.hex) ? "selected" : ""}`}
                                    style={{ backgroundColor: color.hex }}
                                    onClick={() => toggleDesigningColor(color)}
                                    title={color.name}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => e.key === "Enter" && toggleDesigningColor(color)}
                                >
                                    <div className="color-swatch-check">
                                        <CheckIcon size={14} color={color.light ? "#000" : "#fff"} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Contact note for other colors */}
                <div style={{ marginTop: 20, padding: "14px 18px", background: "rgba(255,255,255,0.06)", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)" }}>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: "rgba(255,255,255,0.7)", lineHeight: 1.6 }}>
                        Want a color not listed here? Contact us at{" "}
                        <a href="mailto:info@hsracegear.com" style={{ color: "#dc2626", textDecoration: "none", fontWeight: 600 }}>info@hsracegear.com</a>
                        {" "}or{" "}
                        <a href="https://wa.me/16173196993" target="_blank" rel="nofollow noopener noreferrer" style={{ color: "#25D366", textDecoration: "none", fontWeight: 600 }}>WhatsApp</a>
                        {" "}and we'll match any color you need.
                    </p>
                </div>
            </div>
        </div>
    );
}

/* ============================================
   STEP 3 — Your Information (+ Size)
   ============================================ */
function CustomerInfoForm({ info, onChange, errors, isSubmitting, currentStep, totalSteps, orderData }) {
    return (
        <div className="step-content">
            <div className="step-header">
                <div className="step-badge">Step {currentStep} of {totalSteps}</div>
                <h2 className="step-title">Your Information</h2>
                <p className="step-subtitle">Enter your details and size. A designer will contact you within 24 hours with your custom mockup.</p>
            </div>
            <div className="customer-form">
                <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" className={`form-input ${errors.name ? "error" : ""}`} placeholder="Enter your full name" value={info.name} onChange={(e) => onChange("name", e.target.value)} />
                    {errors.name && <div className="form-error">{errors.name}</div>}
                </div>
                <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input type="email" className={`form-input ${errors.email ? "error" : ""}`} placeholder="Enter your email address" value={info.email} onChange={(e) => onChange("email", e.target.value)} />
                    {errors.email && <div className="form-error">{errors.email}</div>}
                </div>
                <div className="form-group">
                    <label className="form-label">Contact Number (WhatsApp)</label>
                    <input type="tel" className={`form-input ${errors.phone ? "error" : ""}`} placeholder="WhatsApp number with country code" value={info.phone} onChange={(e) => onChange("phone", e.target.value)} />
                    {errors.phone && <div className="form-error">{errors.phone}</div>}
                </div>

                <div className="form-group">
                    <label className="form-label">Glove Size</label>
                    <select
                        className={`form-input ${errors.size ? "error" : ""}`}
                        value={info.size}
                        onChange={(e) => onChange("size", e.target.value)}
                        style={{ cursor: "pointer" }}
                    >
                        <option value="">Select your size</option>
                        {GLOVE_SIZES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                    {errors.size && <div className="form-error">{errors.size}</div>}
                </div>

                <ShippingAddressFields info={info} onChange={onChange} errors={errors} />

                <LogoUpload 
                  onUploadSuccess={info.onLogoUpload} 
                  description={info.logoNotes} 
                  onDescriptionChange={info.onLogoNotesChange} 
                />

                <div className="order-summary">
                    <div className="order-summary-title">Order Summary</div>
                    <div className="order-summary-item">
                        <span className="order-summary-label">Product</span>
                        <span className="order-summary-value">Custom Gloves</span>
                    </div>
                    <div className="order-summary-item">
                        <span className="order-summary-label">Design</span>
                        <span className="order-summary-value">{orderData.mockup?.name || "—"}</span>
                    </div>
                    <div className="order-summary-item">
                        <span className="order-summary-label">Size</span>
                        <span className="order-summary-value">{info.size || "—"}</span>
                    </div>
                    <div className="order-summary-item">
                        <span className="order-summary-label">Fabric (Base)</span>
                        <span className="order-summary-value" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            {orderData.colors?.primary && <span style={{ width: 18, height: 18, borderRadius: 4, background: orderData.colors.primary.hex, display: "inline-block", border: "1px solid rgba(255,255,255,0.2)" }} />}
                            <span>{orderData.colors?.primary?.name || "—"}</span>
                        </span>
                    </div>
                    <div className="order-summary-item">
                        <span className="order-summary-label">Front Palm</span>
                        <span className="order-summary-value" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            {orderData.colors?.secondary && <span style={{ width: 18, height: 18, borderRadius: 4, background: orderData.colors.secondary.hex, display: "inline-block", border: "1px solid rgba(255,255,255,0.2)" }} />}
                            <span>{orderData.colors?.secondary?.name || "—"}</span>
                        </span>
                    </div>
                    <div className="order-summary-item">
                        <span className="order-summary-label">Designing</span>
                        <span className="order-summary-value" style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                            {(orderData.colors?.accent || []).length > 0
                                ? (orderData.colors.accent).map((c) => (
                                    <span key={c.hex} style={{ width: 18, height: 18, borderRadius: 4, background: c.hex, display: "inline-block", border: "1px solid rgba(255,255,255,0.2)" }} />
                                ))
                                : <span>—</span>
                            }
                        </span>
                    </div>
                    <div className="order-summary-item">
                      <span className="order-summary-label">Shipping</span>
                      <span className="order-summary-value">{customShippingDollars("custom-gloves") === 0 ? "Free (deal)" : `$${customShippingDollars("custom-gloves")} USD`}</span>
                    </div>
                    <div className="order-summary-total">
                      <span className="order-summary-total-label">Total</span>
                      <span className="order-summary-total-price">${Number(PRICE || 0) + customShippingDollars("custom-gloves")} USD</span>
                    </div>
                    <SecurePaymentNote />
                </div>
            </div>
        </div>
    );
}

/* ============================================
   SUCCESS SCREEN
   ============================================ */
function SuccessScreen() {
    return (
        <div className="success-screen">
            <div className="success-icon">
                <CheckIcon size={42} color="#16a34a" />
            </div>
            <h2 className="success-title">Order Submitted!</h2>
            <p className="success-message">
                Thank you for your custom gloves order! A dedicated designer will contact you within 24 hours with a mockup of your product. Please keep your order number handy for reference.
            </p>
            <Link href="/custom-gloves" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "16px 32px", background: "#dc2626", borderRadius: 10, color: "#fff", fontWeight: 700, fontSize: 15, textDecoration: "none" }}>
                Back to Custom Gloves
            </Link>
        </div>
    );
}

/* ============================================
   MAIN COMPONENT
   ============================================ */
export default function GlovesOrderPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedMockup, setSelectedMockup] = useState(null);
    const [colors, setColors] = useState({ primary: null, secondary: null, accent: [] });
    const [customLogoUrls, setCustomLogoUrls] = useState([]);
    const [customLogoNotes, setCustomLogoNotes] = useState("");
    const [customerInfo, setCustomerInfo] = useState({ name: "", email: "", phone: "", size: "", ...EMPTY_ADDRESS });
    const [paymentNotice, setPaymentNotice] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // One idempotency key per order ATTEMPT, reused on every retry so a
    // resubmission returns the original order instead of creating a second.
    const submissionIdRef = useRef(null);
    const [isSuccess, setIsSuccess] = useState(false);

    // Back from Stripe without paying: refill the form and reuse the same order.
    useEffect(() => {
      const r = readCancelledReturn("hs_gloves_order_draft", new URLSearchParams(window.location.search));
      if (!r) return;
      setPaymentNotice(r.notice);
      const d = r.draft;
      if (!d) return;
      if (d.selectedMockup !== undefined) setSelectedMockup(d.selectedMockup);
      if (d.colors !== undefined) setColors(d.colors);
      if (d.customLogoUrls !== undefined) setCustomLogoUrls(d.customLogoUrls);
      if (d.customLogoNotes !== undefined) setCustomLogoNotes(d.customLogoNotes);
      if (d.customerInfo) setCustomerInfo((prev) => ({ ...prev, ...d.customerInfo }));
      submissionIdRef.current = d.submissionId || null;
      setTimeout(() => setCurrentStep(99), 0); // clamped to the last step below
    }, []);

    const steps = useMemo(() => [
        { id: "design", label: "Gloves Design" },
        { id: "colors", label: "Colours" },
        { id: "info", label: "Your Info" },
    ], []);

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
        if (!customerInfo.size) errors.size = "Please select a glove size";
        Object.assign(errors, validateAddress(customerInfo));
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const canProceed = () => {
        switch (currentStepId) {
            case "design": return !!selectedMockup;
            case "colors": return !!colors.primary;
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
            const orderData = {
                productType: "custom-gloves",
                checkout: "stripe", // save the order, then pay on Stripe Checkout
                attribution: getAttribution(),
                submissionId: submissionIdRef.current,
                package: {
                    id: "custom-gloves",
                    name: "Custom Gloves",
                    price: PRICE,
                    includes: ["Custom Racing Gloves"],
                },
                glovesMockup: selectedMockup,
                colors,
                customLogoUrl: customLogoUrls[0] || null,
                customLogoUrls,
                customLogoNotes,
                size: customerInfo.size,
                customer: customerInfo,
            };

            const res = await fetch("/api/custom-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderData),
            });

            const data = await res.json();
            if (!res.ok) { const e = new Error(data.error || "Failed to submit order"); e.userMessage = data.error; throw e; }

            // GA4: generate_lead + quote_submitted (+ Google Ads lead conversion)
            gtag.quoteSubmitted({
              productType: orderData.productType,
              packageName: orderData.package?.name || "",
              value: orderData.package?.price || 0,
              referenceId: data.orderId || data.orderNumber || "",
            });

            if (data.checkoutUrl) {
              // Keep the form (same submissionId) in case they cancel on Stripe, then pay.
              saveDraft("hs_gloves_order_draft", { selectedMockup, colors, customLogoUrls, customLogoNotes, customerInfo, submissionId: submissionIdRef.current });
              gtag.event("checkout_started", { currency: "USD", value: Number(orderData.package?.price) || 0, checkout_type: "custom_order", transaction_id: data.orderId || "" });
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

    if (isSuccess) {
        return <div className="custom-order-page"><SuccessScreen /></div>;
    }

    const orderDataForSummary = { mockup: selectedMockup, colors };

    return (
        <div className="custom-order-page">
      <PaymentNotice text={paymentNotice} />
                  {/* Progress Bar */}
            <div className="order-progress-bar">
                <div className="progress-steps">
                    {steps.map((step, index) => (
                        <React.Fragment key={step.id}>
                            <div className="progress-step" onClick={() => { if (index < currentStep) setCurrentStep(index); }} style={{ cursor: index < currentStep ? "pointer" : "default" }}>
                                <div className={`progress-step-number ${index === currentStep ? "active" : index < currentStep ? "completed" : ""}`}>
                                    {index < currentStep ? <CheckIcon size={16} /> : index + 1}
                                </div>
                                <span className={`progress-step-label ${index === currentStep ? "active" : index < currentStep ? "completed" : ""}`}>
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

            <div className="custom-order-container">
                {currentStepId === "design" && (
          <MockupSelectionStep
            mockups={GLOVES_MOCKUPS}
            selected={selectedMockup}
            onSelect={setSelectedMockup}
            title="Select Your Gloves Design"
            subtitle="Browse our custom racing glove designs and pick your favourite. Tap any tile to zoom in."
            label="Gloves Design"
            currentStep={currentStep + 1}
            totalSteps={totalSteps}
            paginate={false}
            onBack={handleBack}
            onContinue={handleNext}
            canGoBack={currentStep > 0}
          />
        )}
                {currentStepId === "colors" && <ColorSelection selections={colors} onChange={handleColorChange} currentStep={currentStep + 1} totalSteps={totalSteps} />}
                {currentStepId === "info" && <CustomerInfoForm info={{ ...customerInfo, onLogoUpload: setCustomLogoUrls, logoNotes: customLogoNotes, onLogoNotesChange: setCustomLogoNotes }} onChange={handleCustomerInfoChange} errors={formErrors} isSubmitting={isSubmitting} currentStep={currentStep + 1} totalSteps={totalSteps} orderData={orderDataForSummary} />}

                {/* Navigation Buttons — hidden on design step (sticky bar handles it) */}
                {currentStepId !== "design" && <div className="step-navigation">
                    {currentStep > 0 ? (
                        <button className="btn-back" onClick={handleBack}><ArrowLeft /> Back</button>
                    ) : <div />}
                    <button className={`btn-next ${currentStepId === "info" ? "btn-submit" : ""}`} onClick={handleNext} disabled={!canProceed() || isSubmitting}>
                        {isSubmitting ? (<><div className="spinner" /> Opening secure payment...</>) : currentStepId === "info" ? (<>Pay Securely <ArrowRight /></>) : (<>Continue <ArrowRight /></>)}
                    </button>
                </div>}
            </div>
        </div>
    );
}
