"use client";
import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import MockupLightbox, { MockupSliderItem } from "@/components/hsRaceGear/customGear/MockupLightbox";
import "@/public/css/custom-race-suit.css";
import "@/public/css/mockup-lightbox.css";

export default function CustomRaceSuitPage() {
    // Lightbox state for the mockup slider — added 2026-06-17
    const [lightboxIndex, setLightboxIndex] = useState(null);

    const features = [
        {
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            title: "Custom SFI 3.2A/5 Fire Suit",
            description: "Custom SFI 5 race suit fully compliant with SFI 3.2A/1 and 3.2A/5 standards. Ready for Sprint Car, Drag, Modified, Late Model, and Stock racing."
        },
        {
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
            ),
            title: "100% Custom Fit",
            description: "Precision-tailored to your exact body measurements. We ensure a professional fit that moves with you in the driver's seat."
        },
        {
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                </svg>
            ),
            title: "Nomex Protection",
            description: "Custom Nomex race suit constructed from premium meta-aramid fabrics. Delivers fire resistance without sacrificing breathability or flexibility."
        }
    ];

    const steps = [
        {
            number: "1",
            title: "Select Your Style",
            description: "1-Piece or 2-Piece configurations.",
            active: true
        },
        {
            number: "2",
            title: "Submit Measurements",
            description: "Use our video guide for accuracy.",
            active: false
        },
        {
            number: "3",
            title: "Race Ready",
            description: "Delivery to your door.",
            active: false
        }
    ];

    const suitMockups = [
        { src: "/images/suit_mock/CUSTOM RACE SUITS/1.webp", alt: "Custom SFI racing suit design 1 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/14.webp", alt: "Custom SFI racing suit design 14 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/18.webp", alt: "Custom SFI racing suit design 18 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/23.webp", alt: "Custom SFI racing suit design 23 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/25.webp", alt: "Custom SFI racing suit design 25 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/26.webp", alt: "Custom SFI racing suit design 26 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/35.webp", alt: "Custom SFI racing suit design 35 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/41.webp", alt: "Custom SFI racing suit design 41 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/42.webp", alt: "Custom SFI racing suit design 42 — one-piece Nomex fire suit mockup with sponsor logo layout" },
        { src: "/images/suit_mock/CUSTOM RACE SUITS/44.webp", alt: "Custom SFI racing suit design 44 — one-piece Nomex fire suit mockup with sponsor logo layout" },
    ];

    return (
        <>
            {/* Custom CSS */}
            <style jsx>{`
        .hero-section {
          background: linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.6)), url('/images/shop/cleaned-custom_gear_Hero.webp');
          background-size: cover;
          background-position: center;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .glass-panel {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .glass-panel:hover {
          border-color: rgba(220, 38, 38, 0.5);
        }
        .gradient-text {
          background: linear-gradient(to right, #ef4444, #ea580c);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .red-glow {
          background: linear-gradient(to left, rgba(127, 29, 29, 0.2), transparent);
        }
        .feature-icon {
          background: rgba(220, 38, 38, 0.2);
          transition: all 0.3s ease;
        }
        .feature-card:hover .feature-icon {
          background: #dc2626;
        }
        .feature-card:hover .feature-icon svg {
          color: white;
        }
        .step-circle {
          transition: all 0.3s ease;
        }
        .step-circle.active {
          background: #dc2626;
        }
        .step-circle:not(.active) {
          background: #404040;
        }
      `}</style>

            {/* Hero Section */}
            <section className="hero-section">
                <div className="container" style={{ maxWidth: "1200px", padding: "0 24px" }}>
                    <div style={{ textAlign: "center", maxWidth: "900px", margin: "0 auto" }}>
                        {/* Badge */}
                        <div style={{
                            display: "inline-block",
                            padding: "6px 16px",
                            marginBottom: "20px",
                            border: "1px solid rgba(239, 68, 68, 0.5)",
                            borderRadius: "9999px",
                            backgroundColor: "rgba(239, 68, 68, 0.1)",
                            color: "#f87171",
                            fontSize: "12px",
                            fontWeight: "700",
                            letterSpacing: "2px",
                            textTransform: "uppercase"
                        }}>
                            Custom SFI 3.2A/5 Fire Suit • SFI 3.2A/1
                        </div>

                        {/* Heading */}
                        <h1 style={{
                            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                            fontWeight: "800",
                            marginBottom: "24px",
                            lineHeight: "1.1",
                            color: "#fff",
                            textTransform: "uppercase"
                        }}>
                            Custom Racing Suits<br />
                            Precision Tailored.<br />
                            Maximum <span style={{ color: "#dc2626" }}>Safety.</span>
                        </h1>

                        {/* Subheading */}
                        <p style={{
                            fontSize: "clamp(1rem, 2vw, 1.25rem)",
                            color: "#d1d5db",
                            marginBottom: "40px",
                            maxWidth: "700px",
                            margin: "0 auto 40px",
                            lineHeight: "1.7"
                        }}>
                            Custom made race suits cut to your exact measurements from Nomex® meta-aramid fabric. SFI 3.2A/1 and SFI 3.2A/5 certified, with your colors, sponsor logos, name and flag embroidered free.
                        </p>
                        <p style={{ color: "#fff", fontWeight: 700, fontSize: "1.05rem", margin: "-16px auto 32px", letterSpacing: "0.5px" }}>
                            From <span style={{ color: "#f87171" }}>$549</span> · Free mockup in 24 hrs · Free shipping on deals
                        </p>

                        {/* CTA Buttons */}
                        <div style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px",
                            justifyContent: "center",
                            alignItems: "center"
                        }} className="hero-cta-buttons">
                            <Link href="/custom-race-suit/order" style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "10px",
                                backgroundColor: "#dc2626",
                                color: "#fff",
                                padding: "16px 32px",
                                borderRadius: "6px",
                                fontWeight: "700",
                                fontSize: "16px",
                                textDecoration: "none",
                                transition: "background-color 0.3s ease"
                            }}>
                                Start Designing Your Suit
                                <svg style={{ width: "20px", height: "20px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </Link>
                            <Link href="/contact-us?topic=free-mockup#contact-form" className="glass-panel" style={{
                                display: "inline-block",
                                color: "#fff",
                                padding: "16px 32px",
                                borderRadius: "6px",
                                fontWeight: "700",
                                fontSize: "16px",
                                textDecoration: "none",
                                transition: "background-color 0.3s ease"
                            }}>
                                Request a Free Mockup
                            </Link>
                        </div>
                        <p className="hero-cta-secondary-link" style={{ marginTop: "18px", fontSize: "14px", color: "#9ca3af" }}>
                            Already have your measurements?{" "}
                            <Link href="/custom-measurement" style={{ color: "#f87171", textDecoration: "underline" }}>Use the measurement form</Link>
                        </p>
                    </div>
                </div>
            </section>

            {/* Sliding Mockups Section */}
            <section className="race-suit-mockup-slider">
                <div
                    className={`race-suit-mockup-track ${lightboxIndex !== null ? "is-paused" : ""}`}
                >
                    {[...suitMockups, ...suitMockups].map((mockup, index) => {
                        const realIndex = index % suitMockups.length;
                        return (
                            <MockupSliderItem
                                key={index}
                                mockup={mockup}
                                onClick={() => setLightboxIndex(realIndex)}
                                itemClassName="race-suit-mockup-item"
                            />
                        );
                    })}
                </div>
            </section>

            {/* Lightbox modal — opens when a mockup is clicked */}
            <MockupLightbox
                mockups={suitMockups}
                openIndex={lightboxIndex}
                onChange={setLightboxIndex}
                label="Custom Race Suit"
            />

            {/* Features Section */}
            <section style={{ padding: "96px 0", backgroundColor: "#171717" }}>
                <div className="container" style={{ maxWidth: "1200px", padding: "0 24px", margin: "0 auto" }}>
                    {/* Section Header */}
                    <div style={{ textAlign: "center", marginBottom: "64px" }}>
                        <h2 style={{
                            fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
                            fontWeight: "700",
                            color: "#fff",
                            marginBottom: "16px"
                        }}>
                            Custom Fire Suits Engineered for the Track
                        </h2>
                        <div style={{
                            height: "4px",
                            width: "80px",
                            backgroundColor: "#dc2626",
                            margin: "0 auto"
                        }}></div>
                    </div>

                    {/* Features Grid */}
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                        gap: "32px"
                    }}>
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="glass-panel feature-card"
                                style={{
                                    padding: "32px",
                                    borderRadius: "16px",
                                    transition: "all 0.3s ease"
                                }}
                            >
                                <div className="feature-icon" style={{
                                    width: "48px",
                                    height: "48px",
                                    borderRadius: "12px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    marginBottom: "24px",
                                    color: "#ef4444"
                                }}>
                                    {feature.icon}
                                </div>
                                <h3 style={{
                                    fontSize: "1.25rem",
                                    fontWeight: "600",
                                    color: "#fff",
                                    marginBottom: "12px"
                                }}>
                                    {feature.title}
                                </h3>
                                <p style={{
                                    color: "#9ca3af",
                                    lineHeight: "1.7"
                                }}>
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Suit Showcase Section */}
            <section style={{ padding: "96px 0", backgroundColor: "#0a0a0a", position: "relative", overflow: "hidden" }}>
                {/* Background Gradient */}
                <div className="red-glow" style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: "50%",
                    height: "100%"
                }}></div>

                <div className="container" style={{ maxWidth: "1200px", padding: "0 24px", margin: "0 auto", position: "relative", zIndex: 10 }}>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                        gap: "64px",
                        alignItems: "center"
                    }}>
                        {/* Image Placeholder */}
                        <div style={{
                            aspectRatio: "4/5",
                            backgroundColor: "#262626",
                            borderRadius: "12px",
                            border: "1px solid #404040",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden"
                        }}>
                            <Image
                                src="/images/shop/suit_tailor_v2.png"
                                alt="Custom racing suit being tailored to a driver's measurements"
                                width={400}
                                height={500}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover"
                                }}
                            />
                        </div>

                        {/* Content */}
                        <div>
                            <h2 style={{
                                fontSize: "clamp(1.75rem, 4vw, 3rem)",
                                fontWeight: "700",
                                color: "#fff",
                                marginBottom: "24px"
                            }}>
                                Design Your Custom Racing Suit
                            </h2>
                            <p style={{
                                color: "#9ca3af",
                                fontSize: "1.125rem",
                                marginBottom: "32px",
                                lineHeight: "1.7"
                            }}>
                                Choose from 1-piece suits or 2-piece jacket-style designs. Every custom Nomex race suit comes with logos, sponsor branding, driver name, and flag — included at no extra charge.
                            </p>

                            {/* Steps */}
                            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                                {steps.map((step, index) => (
                                    <div key={index} style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                                        <div
                                            className={`step-circle ${step.active ? 'active' : ''}`}
                                            style={{
                                                width: "44px",
                                                height: "44px",
                                                borderRadius: "50%",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: "700",
                                                color: "#fff",
                                                fontSize: "16px"
                                            }}
                                        >
                                            {step.number}
                                        </div>
                                        <div>
                                            <h4 style={{ fontWeight: "700", color: "#fff", marginBottom: "4px" }}>
                                                {step.title}
                                            </h4>
                                            <p style={{ fontSize: "14px", color: "#9ca3af" }}>
                                                {step.description}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>


                        </div>
                    </div>
                </div>
            </section>

            {/* SFI Rating Comparison Section */}
            <section style={{ padding: "96px 0", backgroundColor: "#171717" }}>
                <div className="container" style={{ maxWidth: "1200px", padding: "0 24px", margin: "0 auto" }}>
                    <div style={{ textAlign: "center", marginBottom: "64px" }}>
                        <h2 style={{
                            fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
                            fontWeight: "700",
                            color: "#fff",
                            marginBottom: "16px"
                        }}>
                            Choose Your Protection Level
                        </h2>
                        <div style={{
                            height: "4px",
                            width: "80px",
                            backgroundColor: "#dc2626",
                            margin: "0 auto 24px"
                        }}></div>
                        <p style={{
                            color: "#9ca3af",
                            fontSize: "1.1rem",
                            maxWidth: "600px",
                            margin: "0 auto"
                        }}>
                            SFI certification levels to match your racing series requirements.
                        </p>
                    </div>

                    <div className="race-suit-rating-grid">
                        {/* SFI 3.2A/1 */}
                        <div className="race-suit-rating-card">
                            <div style={{
                                display: "inline-block",
                                padding: "4px 12px",
                                marginBottom: "16px",
                                backgroundColor: "rgba(239, 68, 68, 0.1)",
                                borderRadius: "6px",
                                color: "#f87171",
                                fontSize: "11px",
                                fontWeight: "700",
                                letterSpacing: "1px",
                                textTransform: "uppercase"
                            }}>
                                Entry Level
                            </div>
                            <h3 style={{ fontSize: "1.5rem", fontWeight: "700", color: "#fff", marginBottom: "8px" }}>
                                SFI 3.2A/1
                            </h3>
                            <p style={{ color: "#9ca3af", fontSize: "14px", marginBottom: "24px", lineHeight: "1.6" }}>
                                Minimum 3 seconds of direct flame protection. Entry-level fire protection for motorsports.
                            </p>
                            <ul style={{ listStyle: "none", padding: 0 }}>
                                {[
                                    "Club-level & weekend racing events",
                                    "Stock car & modified racing",
                                    "Local track championships",
                                    "Training sessions & test days"
                                ].map((item, index) => (
                                    <li key={index} style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        marginBottom: "10px",
                                        color: "#d1d5db",
                                        fontSize: "14px"
                                    }}>
                                        <svg style={{ width: "16px", height: "16px", color: "#22c55e", flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* SFI 3.2A/5 */}
                        <div className="race-suit-rating-card advanced">
                            <div style={{
                                display: "inline-block",
                                padding: "4px 12px",
                                marginBottom: "16px",
                                backgroundColor: "rgba(220, 38, 38, 0.2)",
                                borderRadius: "6px",
                                color: "#f87171",
                                fontSize: "11px",
                                fontWeight: "700",
                                letterSpacing: "1px",
                                textTransform: "uppercase"
                            }}>
                                Advanced — Recommended
                            </div>
                            <h3 style={{ fontSize: "1.5rem", fontWeight: "700", color: "#fff", marginBottom: "8px" }}>
                                SFI 3.2A/5
                            </h3>
                            <p style={{ color: "#9ca3af", fontSize: "14px", marginBottom: "24px", lineHeight: "1.6" }}>
                                Minimum 10 seconds of flame protection. Advanced multi-layer Nomex® construction.
                            </p>
                            <ul style={{ listStyle: "none", padding: 0 }}>
                                {[
                                    "Sprint car & drag racing",
                                    "Late model & pro-level competition",
                                    "Sanctioned national series events",
                                    "High-horsepower & extreme performance"
                                ].map((item, index) => (
                                    <li key={index} style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        marginBottom: "10px",
                                        color: "#d1d5db",
                                        fontSize: "14px"
                                    }}>
                                        <svg style={{ width: "16px", height: "16px", color: "#22c55e", flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="race-suit-rating-grid" style={{ marginTop: "32px" }}>
                        {/* SFI 3.2A/15 */}
                        <div className="race-suit-rating-card">
                            <div style={{
                                display: "inline-block",
                                padding: "4px 12px",
                                marginBottom: "16px",
                                backgroundColor: "rgba(239, 68, 68, 0.1)",
                                borderRadius: "6px",
                                color: "#f87171",
                                fontSize: "11px",
                                fontWeight: "700",
                                letterSpacing: "1px",
                                textTransform: "uppercase"
                            }}>
                                Professional — Extreme Protection
                            </div>
                            <h3 style={{ fontSize: "1.5rem", fontWeight: "700", color: "#fff", marginBottom: "8px" }}>
                                SFI 3.2A/15
                            </h3>
                            <p style={{ color: "#9ca3af", fontSize: "14px", marginBottom: "24px", lineHeight: "1.6" }}>
                                Minimum 30 seconds of flame protection. Ultra-heavy-duty multi-layer Nomex® or specialized aramid blend construction.
                            </p>
                            <ul style={{ listStyle: "none", padding: 0 }}>
                                {[
                                    "Alcohol drag racing classes",
                                    "Pro Mod & specialized forced-induction classes",
                                    "Blown nitro & methanol fuel applications",
                                    "High-risk, high-velocity drag racing environments"
                                ].map((item, index) => (
                                    <li key={index} style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        marginBottom: "10px",
                                        color: "#d1d5db",
                                        fontSize: "14px"
                                    }}>
                                        <svg style={{ width: "16px", height: "16px", color: "#22c55e", flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* SFI 3.2A/20 */}
                        <div className="race-suit-rating-card advanced">
                            <div style={{
                                display: "inline-block",
                                padding: "4px 12px",
                                marginBottom: "16px",
                                backgroundColor: "rgba(220, 38, 38, 0.2)",
                                borderRadius: "6px",
                                color: "#f87171",
                                fontSize: "11px",
                                fontWeight: "700",
                                letterSpacing: "1px",
                                textTransform: "uppercase"
                            }}>
                                Ultimate — Maximum Protection
                            </div>
                            <h3 style={{ fontSize: "1.5rem", fontWeight: "700", color: "#fff", marginBottom: "8px" }}>
                                SFI 3.2A/20
                            </h3>
                            <p style={{ color: "#9ca3af", fontSize: "14px", marginBottom: "24px", lineHeight: "1.6" }}>
                                Minimum 40 seconds of flame protection. Maximum-density, highly insulated multi-layer specialty safety construction.
                            </p>
                            <ul style={{ listStyle: "none", padding: 0 }}>
                                {[
                                    "Top Fuel Dragster & Funny Car classes",
                                    "Extreme land speed records (e.g., Bonneville Salt Flats)",
                                    "High-volume nitro-methane fuel environments",
                                    "Maximum hazard tier professional motorsports"
                                ].map((item, index) => (
                                    <li key={index} style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        marginBottom: "10px",
                                        color: "#d1d5db",
                                        fontSize: "14px"
                                    }}>
                                        <svg style={{ width: "16px", height: "16px", color: "#22c55e", flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Fabric Technology Section */}
            <section style={{ padding: "96px 0", backgroundColor: "#171717" }}>
                <div className="container" style={{ maxWidth: "1200px", padding: "0 24px", margin: "0 auto" }}>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                        gap: "64px",
                        alignItems: "center"
                    }}>
                        {/* Content */}
                        <div>
                            <div style={{
                                display: "inline-block",
                                padding: "6px 16px",
                                marginBottom: "20px",
                                backgroundColor: "rgba(239, 68, 68, 0.1)",
                                borderRadius: "6px",
                                color: "#f87171",
                                fontSize: "12px",
                                fontWeight: "700",
                                letterSpacing: "2px",
                                textTransform: "uppercase"
                            }}>
                                Premium Materials
                            </div>
                            <h2 style={{
                                fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
                                fontWeight: "700",
                                color: "#fff",
                                marginBottom: "24px"
                            }}>
                                Nomex Fire Protection Technology
                            </h2>
                            <p style={{
                                color: "#9ca3af",
                                fontSize: "1.125rem",
                                marginBottom: "24px",
                                lineHeight: "1.7"
                            }}>
                                Our racing suits are constructed from high-quality meta-aramid fire-retardant fabric, providing superior protection without compromising comfort or mobility.
                            </p>
                            <ul style={{ listStyle: "none", padding: 0 }}>
                                {[
                                    "Fire-resistant meta-aramid construction",
                                    "Lightweight and breathable design",
                                    "Superior thermal protection",
                                    "Exceptional durability and longevity"
                                ].map((item, index) => (
                                    <li key={index} style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "12px",
                                        marginBottom: "12px",
                                        color: "#d1d5db"
                                    }}>
                                        <svg style={{ width: "20px", height: "20px", color: "#22c55e", flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Image Placeholder */}
                        <div style={{
                            aspectRatio: "1/1",
                            backgroundColor: "#262626",
                            borderRadius: "12px",
                            border: "1px solid #404040",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden"
                        }}>
                            <Image
                                src="/images/shop/side_hero_sfi.webp"
                                alt="SFI certified custom Nomex race suit with SFI label"
                                width={400}
                                height={500}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover"
                                }}
                            />
                        </div>
                    </div>
                </div>
            </section>



            {/* Team Orders & Support Section */}
            <section style={{ padding: "80px 0", backgroundColor: "#0a0a0a" }}>
                <div className="container" style={{ maxWidth: "1100px", padding: "0 24px", margin: "0 auto" }}>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                        gap: "28px"
                    }}>
                        {/* Card 1 — Team & Bulk Orders */}
                        <div style={{
                            background: "linear-gradient(135deg, rgba(220,38,38,0.12) 0%, rgba(220,38,38,0.04) 100%)",
                            border: "1px solid rgba(220,38,38,0.3)",
                            borderRadius: "16px",
                            padding: "40px 36px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px"
                        }}>
                            <div style={{
                                width: "48px", height: "48px", borderRadius: "12px",
                                background: "rgba(220,38,38,0.2)", display: "flex",
                                alignItems: "center", justifyContent: "center"
                            }}>
                                <svg width="24" height="24" fill="none" stroke="#ef4444" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <h3 style={{ fontSize: "1.4rem", fontWeight: "700", color: "#fff", margin: 0 }}>
                                Team & Bulk Orders
                            </h3>
                            <p style={{ color: "#9ca3af", lineHeight: "1.7", margin: 0, fontSize: "1rem" }}>
                                Outfitting a full team? We offer exclusive pricing for 3+ suits, co-ordinated team branding, and a dedicated order manager to handle everything from design to delivery.
                            </p>
                            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
                                {["Matching team livery & logos", "Volume discounts from 3 suits", "Priority production & shipping"].map((item, i) => (
                                    <li key={i} style={{ display: "flex", alignItems: "center", gap: "10px", color: "#d1d5db", fontSize: "0.92rem" }}>
                                        <svg width="16" height="16" fill="none" stroke="#22c55e" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                        </svg>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <Link href="/RacegearDeals" style={{
                                display: "inline-flex", alignItems: "center", gap: "8px",
                                marginTop: "8px", color: "#ef4444", fontWeight: "700",
                                textDecoration: "none", fontSize: "0.95rem"
                            }}>
                                View Team Deals
                                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </Link>
                        </div>

                        {/* Card 2 — Have Questions */}
                        <div style={{
                            background: "rgba(255,255,255,0.03)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            borderRadius: "16px",
                            padding: "40px 36px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px"
                        }}>
                            <div style={{
                                width: "48px", height: "48px", borderRadius: "12px",
                                background: "rgba(255,255,255,0.08)", display: "flex",
                                alignItems: "center", justifyContent: "center"
                            }}>
                                <svg width="24" height="24" fill="none" stroke="#d1d5db" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <h3 style={{ fontSize: "1.4rem", fontWeight: "700", color: "#fff", margin: 0 }}>
                                Have Questions?
                            </h3>
                            <p style={{ color: "#9ca3af", lineHeight: "1.7", margin: 0, fontSize: "1rem" }}>
                                Not sure which suit is right for your racing series, or need help with certification requirements? Our gear specialists are ready to help you find the perfect fit.
                            </p>
                            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
                                {["SFI certification guidance", "Sizing & measurement support", "Design & colour consultations"].map((item, i) => (
                                    <li key={i} style={{ display: "flex", alignItems: "center", gap: "10px", color: "#d1d5db", fontSize: "0.92rem" }}>
                                        <svg width="16" height="16" fill="none" stroke="#22c55e" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                        </svg>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
                                <Link href="/faq" style={{
                                    display: "inline-flex", alignItems: "center", gap: "8px",
                                    color: "#fff", fontWeight: "700", textDecoration: "none", fontSize: "0.95rem"
                                }}>
                                    Browse FAQs
                                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </Link>
                                <Link href="/contact-us" style={{
                                    color: "#9ca3af", textDecoration: "none", fontSize: "0.88rem"
                                }}>
                                    Or contact us directly →
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Responsive Styles */}
            <style jsx global>{`
        @media (min-width: 768px) {
          .hero-cta-buttons {
            flex-direction: row !important;
          }
        }
      `}</style>
        </>
    );
}
