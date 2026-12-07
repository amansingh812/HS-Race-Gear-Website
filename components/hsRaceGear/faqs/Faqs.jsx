import React from "react";
import Link from "next/link";

export default function Faqs() {
  return (
    <section className="s-faq flat-spacing-13">
      <div className="container">
        <div className="row">
          <div className="col-lg-4">
            <div className="sb-contact">
              <p className="title">Contact Us</p>
              <p className="sub">
                If you have an issue or question that requires immediate
                assistance, you can click the button below to chat live with a
                Customer Service representative.
              </p>
              <p className="sub">
                We specialize in custom-built, SFI-certified racing suits, gloves, shoes, and fireproof gear designed for serious racers.
              </p>
              <div className="btn-group">
                <Link
                  href={`/contact-us`}
                  className="tf-btn btn-fill hover-primary"
                >
                  Contact us
                </Link>
                <a href="#" className="tf-btn btn-white hover-primary">
                  Chat with us
                </a>
              </div>
            </div>
          </div>
          <div className="col-lg-8">
            {/* H1 added Dec 2026 — the SEO audit flagged /faq as missing one. */}
            <h1 className="h3" style={{ marginBottom: 12 }}>Custom Racing Suit FAQs</h1>
            <p style={{ marginBottom: 24 }}>
              Quick answers about SFI ratings, sizing and measurements, lead times, shipping and returns for HS Race Gear custom suits, gloves and shoes.
            </p>
            <ul className="faq-list">

              {/* ======== GENERAL ======== */}
              <li className="faq-item">
                <p className="name-faq">🔹 General</p>
                <div className="faq-wrap" id="accordionGeneral">

                  <div className="widget-accordion">
                    <div
                      className="accordion-title"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseGeneral1"
                      aria-expanded="true"
                      aria-controls="collapseGeneral1"
                      role="button"
                    >
                      <span>What makes HS Racegear racing suits unique?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseGeneral1"
                      className="accordion-collapse collapse show"
                      data-bs-parent="#accordionGeneral"
                    >
                      <div className="accordion-body widget-desc">
                        <p>
                          HS Racegear specializes in custom-built, SFI-certified racing suits designed for serious racers. We combine premium Nomex® fire-resistant fabrics, professional tailoring, and race-proven construction to deliver safety, comfort, and performance at competitive pricing.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseGeneral2"
                      aria-expanded="false"
                      aria-controls="collapseGeneral2"
                      role="button"
                    >
                      <span>Why does HS Racegear use Nomex® meta-aramid fabric?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseGeneral2"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionGeneral"
                    >
                      <div className="accordion-body">
                        <p>
                          Nomex® meta-aramid fabric offers inherent fire resistance, meaning the protection does not wash out or degrade over time. It provides excellent heat insulation, breathability, and durability—making it the industry standard for professional racing suits.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseGeneral3"
                      aria-expanded="false"
                      aria-controls="collapseGeneral3"
                      role="button"
                    >
                      <span>Is HS Racegear an SFI-approved brand?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseGeneral3"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionGeneral"
                    >
                      <div className="accordion-body">
                        <p>
                          Yes. HS Racegear produces SFI 3.2A certified racing gear, including suits, gloves, and shoes. All applicable products carry official SFI certification labels and comply with motorsport safety regulations.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </li>

              {/* ======== ORDERING & CUSTOMIZATION ======== */}
              <li className="faq-item">
                <p className="name-faq">🛒 Ordering &amp; Customization</p>
                <div className="faq-wrap" id="accordionOrdering">

                  <div className="widget-accordion">
                    <div
                      className="accordion-title"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseOrdering1"
                      aria-expanded="true"
                      aria-controls="collapseOrdering1"
                      role="button"
                    >
                      <span>How can I order custom racing gear from HS Racegear?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseOrdering1"
                      className="accordion-collapse collapse show"
                      data-bs-parent="#accordionOrdering"
                    >
                      <div className="accordion-body widget-desc">
                        <p>
                          You can place your order directly through our website. Once your order is submitted, our design team will contact you to finalize measurements, colors, logos, and layout, followed by a digital mockup for approval.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseOrdering2"
                      aria-expanded="false"
                      aria-controls="collapseOrdering2"
                      role="button"
                    >
                      <span>What customization options are available?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseOrdering2"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionOrdering"
                    >
                      <div className="accordion-body">
                        <p>We offer full customization, including:</p>
                        <ul>
                          <li>Custom sizing</li>
                          <li>Color combinations</li>
                          <li>Driver name &amp; flag</li>
                          <li>Sponsor and team logos</li>
                          <li>Stitching and panel layouts</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseOrdering3"
                      aria-expanded="false"
                      aria-controls="collapseOrdering3"
                      role="button"
                    >
                      <span>Can I add my own logos and designs?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseOrdering3"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionOrdering"
                    >
                      <div className="accordion-body">
                        <p>
                          Yes. You can upload your logos, sponsors, and artwork, and our designers will professionally integrate them into your racing suit or gear layout.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseOrdering4"
                      aria-expanded="false"
                      aria-controls="collapseOrdering4"
                      role="button"
                    >
                      <span>Is there a limit to design revisions?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseOrdering4"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionOrdering"
                    >
                      <div className="accordion-body">
                        <p>
                          We offer unlimited design revisions to ensure your suit meets expectations. Our goal is approval with complete satisfaction before production begins. The design process is free.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseOrdering5"
                      aria-expanded="false"
                      aria-controls="collapseOrdering5"
                      role="button"
                    >
                      <span>How long does the ordering process take?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseOrdering5"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionOrdering"
                    >
                      <div className="accordion-body">
                        <p>
                          Design confirmation usually takes 24–72 hours, depending on revision requests. Production starts immediately after final approval.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </li>

              {/* ======== SIZING & FIT ======== */}
              <li className="faq-item">
                <p className="name-faq">📏 Sizing &amp; Fit</p>
                <div className="faq-wrap" id="accordionSizing">

                  <div className="widget-accordion">
                    <div
                      className="accordion-title"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseSizing1"
                      aria-expanded="true"
                      aria-controls="collapseSizing1"
                      role="button"
                    >
                      <span>How do I ensure the correct size?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseSizing1"
                      className="accordion-collapse collapse show"
                      data-bs-parent="#accordionSizing"
                    >
                      <div className="accordion-body widget-desc">
                        <p>
                          We provide a detailed measurement guide to help you submit accurate body measurements. Our team also reviews measurements to ensure proper fit.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseSizing2"
                      aria-expanded="false"
                      aria-controls="collapseSizing2"
                      role="button"
                    >
                      <span>Can HS Racegear tailor racing gear for a perfect fit?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseSizing2"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionSizing"
                    >
                      <div className="accordion-body">
                        <p>
                          Yes. Every custom suit is patterned specifically to your measurements, ensuring comfort, flexibility, and correct safety layering.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseSizing3"
                      aria-expanded="false"
                      aria-controls="collapseSizing3"
                      role="button"
                    >
                      <span>What if my racing gear doesn't fit properly?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseSizing3"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionSizing"
                    >
                      <div className="accordion-body">
                        <p>
                          If there is a manufacturing or measurement error on our end, we will work with you to resolve the issue through adjustments or remakes.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseSizing4"
                      aria-expanded="false"
                      aria-controls="collapseSizing4"
                      role="button"
                    >
                      <span>Do you offer one-piece, two-piece, or jacket-only suits?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseSizing4"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionSizing"
                    >
                      <div className="accordion-body">
                        <p>Yes. HS Racegear offers:</p>
                        <ul>
                          <li>One-piece racing suits</li>
                          <li>Two-piece racing suits</li>
                          <li>Racing jackets</li>
                        </ul>
                        <p>Availability depends on SFI requirements and racing class.</p>
                      </div>
                    </div>
                  </div>

                </div>
              </li>

              {/* ======== MATERIALS & SAFETY ======== */}
              <li className="faq-item">
                <p className="name-faq">🧵 Materials &amp; Safety</p>
                <div className="faq-wrap" id="accordionMaterials">

                  <div className="widget-accordion">
                    <div
                      className="accordion-title"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseMaterials1"
                      aria-expanded="true"
                      aria-controls="collapseMaterials1"
                      role="button"
                    >
                      <span>What materials are used in HS Racegear products?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseMaterials1"
                      className="accordion-collapse collapse show"
                      data-bs-parent="#accordionMaterials"
                    >
                      <div className="accordion-body widget-desc">
                        <p>Our products are made using:</p>
                        <ul>
                          <li>Nomex® meta-aramid fireproof fabrics</li>
                          <li>Fire-resistant inner linings (knitted Nomex)</li>
                          <li>Kevlar® or Nomex® thread</li>
                          <li>High-quality Nomex zippers</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseMaterials2"
                      aria-expanded="false"
                      aria-controls="collapseMaterials2"
                      role="button"
                    >
                      <span>Are HS Racegear products SFI certified?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseMaterials2"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionMaterials"
                    >
                      <div className="accordion-body">
                        <p>
                          Yes. Our racing suits, gloves, and shoes are manufactured to meet SFI 3.2A safety standards, clearly labeled for inspection.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseMaterials3"
                      aria-expanded="false"
                      aria-controls="collapseMaterials3"
                      role="button"
                    >
                      <span>What safety features are included in HS Racegear racing suits?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseMaterials3"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionMaterials"
                    >
                      <div className="accordion-body">
                        <p>Key safety features include:</p>
                        <ul>
                          <li>Multi-layer fire protection</li>
                          <li>Nomex® stretch panels</li>
                          <li>Reinforced seams</li>
                          <li>Fire-resistant cuffs and collars</li>
                          <li>Breathable inner linings</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseMaterials4"
                      aria-expanded="false"
                      aria-controls="collapseMaterials4"
                      role="button"
                    >
                      <span>Do I need additional safety gear with my racing suit?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseMaterials4"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionMaterials"
                    >
                      <div className="accordion-body">
                        <p>
                          Yes. Most racing organizations require SFI-certified underwear, gloves, shoes, socks, and balaclavas depending on the class.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseMaterials5"
                      aria-expanded="false"
                      aria-controls="collapseMaterials5"
                      role="button"
                    >
                      <span>How do SFI ratings differ, and which one do I need?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseMaterials5"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionMaterials"
                    >
                      <div className="accordion-body">
                        <ul>
                          <li><strong>SFI 3.2A/1:</strong> Entry-level fire protection</li>
                          <li><strong>SFI 3.2A/15:</strong> Pro Stock Car and sub-7.49 ET classes</li>
                          <li><strong>SFI 3.2A/20:</strong> Top Fuel Dragster, Funny Car and Pro Mod</li>
                          <li><strong>Alcohol Dragster / Alcohol Funny Car:</strong> SFI 3.2A/15 or 3.2A/20 depending on class; check the current NHRA rulebook</li>
                          <li><strong>SFI 3.2A/5:</strong> Multi-layer protection for Super Comp Dragster, Super Gas Car, Super Street Car, Sprint Car, Winged Sprint Car, Non-Wing Sprint Car, Midget Car, Dirt Late Model, Modified Dirt Car, Micro Sprint, Late Model Stock Car, Super Late Model, Modified Asphalt Car, Legends Car, Super Modified, GT Car, Touring Car, Prototype Car, Formula Car, Time Attack Car, Drift Car, Trophy Truck, Class 1 Buggy, Ultra4 Rock Racer, Rally Car, Hill Climb Car, Time Trial Car</li>
                        </ul>
                        <p>Always follow your sanctioning body's minimum requirements.</p>
                      </div>
                    </div>
                  </div>

                </div>
              </li>

              {/* ======== SHIPPING & DELIVERY ======== */}
              <li className="faq-item">
                <p className="name-faq">🚚 Shipping &amp; Delivery</p>
                <div className="faq-wrap" id="accordionShipping">

                  <div className="widget-accordion">
                    <div
                      className="accordion-title"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseShipping1"
                      aria-expanded="true"
                      aria-controls="collapseShipping1"
                      role="button"
                    >
                      <span>How long does custom gear take to arrive?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseShipping1"
                      className="accordion-collapse collapse show"
                      data-bs-parent="#accordionShipping"
                    >
                      <div className="accordion-body widget-desc">
                        <p>
                          Custom SFI racing gear typically takes 4–5 weeks for production. Shipping time varies by location.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseShipping2"
                      aria-expanded="false"
                      aria-controls="collapseShipping2"
                      role="button"
                    >
                      <span>What is your shipping policy?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseShipping2"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionShipping"
                    >
                      <div className="accordion-body">
                        <p>
                          All orders are securely packaged and shipped with tracking. Custom orders ship once production and quality inspection are complete. Shipping is free on deals (a custom suit ordered with gloves, or gloves and shoes). Otherwise it is $45 for a custom race or power boat suit ($55 triple layer), $35 for a karting suit, $45 for gloves or shoes on their own, $45 per off-the-rack suit and $35 per shirt or hoodie.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseShipping3"
                      aria-expanded="false"
                      aria-controls="collapseShipping3"
                      role="button"
                    >
                      <span>Do you ship internationally?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseShipping3"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionShipping"
                    >
                      <div className="accordion-body">
                        <p>
                          Yes. HS Racegear ships worldwide, serving racers across the USA, Europe, Australia, and beyond.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </li>

              {/* ======== PRICING & PAYMENT ======== */}
              <li className="faq-item">
                <p className="name-faq">💳 Pricing &amp; Payment</p>
                <div className="faq-wrap" id="accordionPricing">

                  <div className="widget-accordion">
                    <div
                      className="accordion-title"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapsePricing1"
                      aria-expanded="true"
                      aria-controls="collapsePricing1"
                      role="button"
                    >
                      <span>What payment methods do you accept?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapsePricing1"
                      className="accordion-collapse collapse show"
                      data-bs-parent="#accordionPricing"
                    >
                      <div className="accordion-body widget-desc">
                        <p>
                          We don&apos;t take payment on the website for custom orders. Place your order and you&apos;ll receive an order reference number, then our team contacts you within 24 hours to confirm sizing and arrange payment by card, PayPal or bank transfer.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapsePricing2"
                      aria-expanded="false"
                      aria-controls="collapsePricing2"
                      role="button"
                    >
                      <span>How much do custom racing suits cost?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapsePricing2"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionPricing"
                    >
                      <div className="accordion-body">
                        <p>Pricing depends on:</p>
                        <ul>
                          <li>SFI rating</li>
                          <li>Custom features</li>
                        </ul>
                        <p>Each product page displays base pricing, with final cost confirmed before production.</p>
                      </div>
                    </div>
                  </div>

                </div>
              </li>

              {/* ======== RETURNS & EXCHANGES ======== */}
              <li className="faq-item">
                <p className="name-faq">🔄 Returns &amp; Exchanges</p>
                <div className="faq-wrap" id="accordionReturns">

                  <div className="widget-accordion">
                    <div
                      className="accordion-title"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseReturns1"
                      aria-expanded="true"
                      aria-controls="collapseReturns1"
                      role="button"
                    >
                      <span>What is your return policy?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseReturns1"
                      className="accordion-collapse collapse show"
                      data-bs-parent="#accordionReturns"
                    >
                      <div className="accordion-body widget-desc">
                        <p>
                          Custom-made racing suits are non-returnable, except in the case of manufacturing defects.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="widget-accordion">
                    <div
                      className="accordion-title collapsed"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseReturns2"
                      aria-expanded="false"
                      aria-controls="collapseReturns2"
                      role="button"
                    >
                      <span>Do you design suits for teams and organizations?</span>
                      <span className="icon icon-arrow-down" />
                    </div>
                    <div
                      id="collapseReturns2"
                      className="accordion-collapse collapse"
                      data-bs-parent="#accordionReturns"
                    >
                      <div className="accordion-body">
                        <p>
                          Absolutely. We specialize in team-wide custom racewear programs with consistent branding and bulk pricing. (shirts, Hoodies and other crew wear)
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </li>

            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
