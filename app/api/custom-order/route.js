import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import {
  BRAND,
  escapeHtml,
  money,
  generateOrderId,
  formatPlacedAt,
  normaliseAddress,
  getTransporter,
} from "@/lib/orderEmail";
import stripe from "@/lib/stripe";
import { getSiteUrl } from "@/lib/siteUrl";
import { CUSTOM_PACKAGE_PRICES, SHIPPING_COUNTRIES } from "@/lib/customPackagePrices";
import { customShippingCents } from "@/lib/customShipping";

/**
 * Custom order API — LEAD CAPTURE (no payment).
 *
 * 1. Saves the order to MongoDB (status: "pending", payment.status: "pending")
 * 2. Sends ONE internal email → BUSINESS_EMAIL (info@hsracegear.com)
 *    with all lead info so the team can contact the customer.
 *    NO email is sent to the customer — they only see a thank-you screen.
 *
 * Payment is collected later after mockup approval — this is a lead/quote,
 * not a transaction.
 *
 * PAY-NOW MODE (added 2026-11-26, used by /custom-race-suit/order):
 * when the body has `checkout: "stripe"` the form has also collected a full
 * shipping address. The order is saved exactly as above, with the address and
 * payment.method "stripe", and a Stripe Checkout session is created for it.
 * The response then carries `checkoutUrl` and the browser goes to Stripe.
 * No email is sent at this point: it isn't an order until it's paid.
 * The Stripe webhook (orderType "custom" + metadata.orderNumber) marks THIS
 * order paid and sends the receipt emails. The price charged always comes
 * from lib/customPackagePrices.js, never from the browser. If the customer
 * abandons the payment, the order stays as a pending lead the team can chase.
 */

/**
 * Mongo connect + Order.create + an SMTP handshake and send can exceed the
 * platform's 10s default, and a function killed mid-flight produced exactly
 * the failure this route was reported for: order saved, customer shown an
 * error. 30s is ample headroom for the slowest realistic path.
 */
export const maxDuration = 30;
export async function POST(request) {
  try {
    const orderData = await request.json();
    console.log("[/api/custom-order] Received fields:", {
      productType: orderData.productType,
      hasCustomer: !!orderData.customer,
      hasPackage: !!orderData.package,
      hasSuitMockup: !!orderData.suitMockup,
      hasGlovesMockup: !!orderData.glovesMockup,
      hasShoesMockup: !!orderData.shoesMockup,
    });

    const { customer, package: pkg, suitMockup, glovesMockup, shoesMockup, shoeSize, colors, productType, customLogoNotes } = orderData;

    // Logo uploads went multi-file on 2026-09-23. The order pages send
    // `customLogoUrls` (full array) plus `customLogoUrl` (first entry) for
    // back-compat; older clients send only the single field. Normalise both
    // shapes into one array here so nothing downstream has to care.
    const customLogoUrls = Array.isArray(orderData.customLogoUrls)
      ? orderData.customLogoUrls.filter(Boolean)
      : (orderData.customLogoUrl ? [orderData.customLogoUrl] : []);
    const customLogoUrl = customLogoUrls[0] || "";
    const productLabels = {
      "karting-suit": "Custom Karting Suit",
      "powerboat-suit": "Custom Power Boat Suit",
      "custom-shoes": "Custom Shoes",
      "custom-gloves": "Custom Gloves",
    };
    const productLabel = productLabels[productType] || "Custom Race Suit";

    // Validate required fields
    if (!customer?.name || !customer?.email || !customer?.phone) {
      return NextResponse.json({ error: "Missing required customer information" }, { status: 400 });
    }

    if (!pkg) {
      return NextResponse.json({ error: "Missing package selection" }, { status: 400 });
    }

    // Validate the mockup field based on product type
    if (productType === "custom-shoes" && !shoesMockup) {
      return NextResponse.json({ error: "Missing shoe design selection" }, { status: 400 });
    } else if (productType === "custom-gloves" && !glovesMockup) {
      return NextResponse.json({ error: "Missing gloves design selection" }, { status: 400 });
    } else if (productType !== "custom-shoes" && productType !== "custom-gloves" && !suitMockup) {
      return NextResponse.json({ error: "Missing suit design selection" }, { status: 400 });
    }

    // ---- Pay-now mode: server price + full shipping address required ----
    const wantsStripe = orderData.checkout === "stripe";
    let serverPrice = null;
    if (wantsStripe) {
      serverPrice = CUSTOM_PACKAGE_PRICES[pkg.id];
      if (serverPrice === undefined) {
        return NextResponse.json({ error: `Unknown package: ${pkg.id}` }, { status: 400 });
      }
      const missing = ["addressLine1", "city", "state", "postalCode", "country"].filter(
        (k) => !String(customer?.[k] || "").trim()
      );
      if (missing.length) {
        return NextResponse.json({ error: "Please complete your shipping address", missing }, { status: 400 });
      }
      if (!SHIPPING_COUNTRIES.some(([code]) => code === customer.country)) {
        return NextResponse.json({ error: "We can't ship to that country online yet. Please contact us." }, { status: 400 });
      }
      // Colour choice is required (Dec 2026): orders were arriving with
      // "No colours selected" and the team had to chase every customer.
      if (!hasColour(colors)) {
        return NextResponse.json({ error: "Please choose at least one colour for your design." }, { status: 400 });
      }
    }

    // ---- Idempotency ----
    //
    // Added 2026-09-29 after two identical leads were created a minute apart:
    // the first request saved the order and sent the notification but was
    // killed before responding, so the customer saw a failure and pressed
    // submit again. The order page sends the same submissionId on every
    // retry, so a replay returns the original order rather than a new one.
    //
    // Checked BEFORE the order is generated, so a replay costs one indexed
    // lookup and sends no second email.
    await dbConnect();

    const submissionId = typeof orderData.submissionId === "string" ? orderData.submissionId.slice(0, 100) : "";

    if (submissionId) {
      const existing = await Order.findOne({ submissionId }).select("orderNumber total payment items").lean();
      if (existing) {
        console.log(`[/api/custom-order] replay of ${submissionId} → returning ${existing.orderNumber}`);
        // Pay-now replay of an unpaid order: give the customer a fresh
        // Checkout session for the SAME order instead of a second order.
        if (wantsStripe && existing.payment?.status !== "captured") {
          const checkoutUrl = await createOrderCheckout({
            request, orderNumber: existing.orderNumber, customer, productType,
            productLabel, packageName: pkg.name, packageId: pkg.id, serverPrice,
            quantity: existing.items?.[0]?.quantity || 1,
          });
          return NextResponse.json({ success: true, orderId: existing.orderNumber, checkoutUrl, duplicate: true });
        }
        return NextResponse.json({
          success: true,
          orderId: existing.orderNumber,
          message: "Order already received",
          duplicate: true,
        });
      }
    }

    // ---- Order reference ----
    const orderId = generateOrderId();

    // ---- Pricing ----
    // In pay-now mode the server price replaces whatever the browser sent.
    const pricing = computePricing({
      pkg: wantsStripe ? { ...pkg, price: serverPrice } : pkg,
      quantity: orderData.quantity,
    });

    // ---- Shipping address ----
    const address = normaliseAddress(customer);

    const orderPlacedAt = formatPlacedAt();

    // ---- Save to MongoDB ---- (already connected above for the replay check)

    // Price in cents for DB consistency (DB stores cents)
    const totalCents = Math.round(pricing.total * 100);
    const subtotalCents = Math.round(pricing.subtotal * 100);

    // NOTE: We intentionally skip shippingAddress for custom leads.
    // The Order schema requires all address fields (zipCode, city, etc.)
    // but the custom order form doesn't collect a full address upfront.
    // Shipping is confirmed later after mockup approval.

    const orderPayload = {
      orderNumber: orderId,
      submissionId: submissionId || undefined,
      isGuest: true,
      guestEmail: customer.email,
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
      items: [
        {
          productSnapshot: {
            name: `${productLabel} — ${pkg.name}`,
            slug: productType,
            price: subtotalCents,
            image: suitMockup?.image || glovesMockup?.image || shoesMockup?.image || "",
          },
          size: shoeSize?.label || "Custom",
          quantity: pricing.quantity,
          basePrice: subtotalCents,
          itemTotal: subtotalCents,
        },
      ],
      subtotal: subtotalCents,
      shippingCost: Math.round(pricing.shipping * 100),
      total: totalCents,
      currency: "USD",
      payment: {
        method: wantsStripe ? "stripe" : "other",
        status: "pending",
      },
      status: "pending",
      statusHistory: [{
        status: "pending",
        note: wantsStripe
          ? "Custom order placed — sent to Stripe Checkout, awaiting payment"
          : "Custom order lead received — awaiting mockup approval and payment",
      }],
      ...(wantsStripe && {
        shippingAddress: toOrderAddress(customer),
        billingAddress: toOrderAddress(customer),
        sameAsBilling: true,
      }),
      hasCustomFit: true,
      customLogoUrl: customLogoUrl || "",
      customLogoUrls,
      customLogoNotes: customLogoNotes || "",
      attribution: orderData.attribution || {},
      customerNotes: JSON.stringify({
        productType,
        packageId: pkg.id,
        suitMockup: suitMockup?.name || null,
        glovesMockup: glovesMockup?.name || null,
        shoesMockup: shoesMockup?.name || null,
        shoeSize: shoeSize?.label || null,
        colors: colors || {},
      }),
    };

    let dbOrder;
    try {
      dbOrder = await Order.create(orderPayload);
    } catch (createErr) {
      // E11000 = unique index violation on submissionId. Two retries landed
      // close enough together that both passed the findOne check above; the
      // database is the arbiter and one of them lost. That's the correct
      // outcome — return the order the winner created rather than erroring.
      if (createErr?.code === 11000 && submissionId) {
        const winner = await Order.findOne({ submissionId }).select("orderNumber").lean();
        if (winner) {
          console.log(`[/api/custom-order] concurrent replay of ${submissionId} → returning ${winner.orderNumber}`);
          return NextResponse.json({
            success: true,
            orderId: winner.orderNumber,
            message: "Order already received",
            duplicate: true,
          });
        }
      }
      throw createErr;
    }

    console.log(`[/api/custom-order] Saved to DB: ${dbOrder._id} / ${orderId}`);

    // ---- Email to HS Race Gear (internal / admin) ----
    const internalEmailHtml = renderAdminNotification({
      orderId,
      orderPlacedAt,
      customer,
      productLabel,
      pkg,
      pricing,
      address,
      colors,
      suitMockup,
      glovesMockup,
      shoesMockup,
      shoeSize,
      customLogoUrl,
      customLogoUrls,
      customLogoNotes,
      attribution: orderData.attribution || {},
    });

    const internalEmailText = renderAdminNotificationText({
      orderId,
      orderPlacedAt,
      customer,
      productLabel,
      pkg,
      pricing,
      address,
      colors,
      suitMockup,
      glovesMockup,
      shoesMockup,
      shoeSize,
      customLogoUrl,
      customLogoUrls,
      customLogoNotes,
      attribution: orderData.attribution || {},
    });

    // ---- Send the internal notification ----
    //
    // Changed 2026-09-28 after a production report of "there was a problem
    // submitting your order" appearing on orders that had in fact saved.
    //
    // The cause was the control flow here: Order.create() above had already
    // committed the lead, and then ANY email problem below returned a 500.
    // The customer saw a failure for an order that existed, which is the
    // worst of both worlds — it invites a resubmission (creating duplicate
    // leads) and it makes a genuinely captured order look lost.
    //
    // The order is the business-critical artifact and it is already safe in
    // MongoDB by this point. The email is an internal convenience. So email
    // failure is now logged loudly and recorded on the order, but it never
    // fails the customer's request. The team finds unsent notifications via
    // the notificationStatus field rather than via an angry customer.
    let notificationSent = false;
    let notificationError = null;

    try {
      // Pay-now: no email yet. The team is told when Stripe confirms payment
      // (the webhook's PAID email); an unpaid checkout is not an order.
      if (wantsStripe) throw Object.assign(new Error("deferred until payment"), { deferred: true });
      const mail = await getTransporter();
      if (!mail.ok) throw new Error(mail.error);

      const { transporter, smtpUser, businessEmail } = mail;

      // Order ID leads the subject so the inbox sorts and searches cleanly.
      // NO customer email — customer only sees the thank-you screen.
      await transporter.sendMail({
        from: `"HS Race Gear Orders" <${smtpUser}>`,
        to: businessEmail,
        replyTo: customer.email, // replies go straight to the customer
        subject: wantsStripe
          ? `[${orderId}] AWAITING PAYMENT — ${productLabel} — ${customer.name} — ${pricing.totalText}`
          : `[${orderId}] New ${productLabel} — ${customer.name} — ${pricing.totalText}`,
        text: internalEmailText,
        html: internalEmailHtml,
      });

      notificationSent = true;
      console.log(`[/api/custom-order] ${orderId} — ${productLabel} — ${customer.email} — ${money(pricing.total)}`);
    } catch (mailErr) {
      if (mailErr?.deferred) {
        notificationError = null;
      } else {
      notificationError = mailErr?.message || String(mailErr);
      // Loud and structured — this is the line that tells the team a real
      // lead came in that nobody was emailed about. Everything needed to
      // contact the customer by hand is included so the lead is recoverable
      // straight from the logs even if the database is awkward to reach.
      console.error("[/api/custom-order] ORDER SAVED BUT NOTIFICATION FAILED", {
        orderId,
        dbId: String(dbOrder._id),
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        product: productLabel,
        package: pkg?.name,
        total: pricing.totalText,
        reason: notificationError,
      });
      }
    }

    // Record delivery state on the order itself so undelivered leads are
    // findable later. Best-effort: if this write fails too, the console
    // error above is still the backstop, and it must not break the response.
    try {
      await Order.updateOne(
        { _id: dbOrder._id },
        {
          $set: {
            notificationStatus: notificationSent ? "sent" : (wantsStripe ? "unknown" : "failed"),
            notificationError: notificationSent ? null : notificationError,
          },
        }
      );
    } catch (flagErr) {
      console.error("[/api/custom-order] could not record notification status", flagErr?.message);
    }

    // ---- Pay-now: hand the browser a Stripe Checkout URL ----
    if (wantsStripe) {
      try {
        const checkoutUrl = await createOrderCheckout({
          request, orderNumber: orderId, customer, productType, productLabel,
          packageName: pkg.name, packageId: pkg.id, serverPrice, quantity: pricing.quantity,
        });
        return NextResponse.json({ success: true, orderId, checkoutUrl, notificationSent });
      } catch (stripeErr) {
        // The order is saved; only the payment page failed to open. Tell the
        // customer that plainly so they don't resubmit, and log for the team.
        console.error("[/api/custom-order] ORDER SAVED BUT STRIPE CHECKOUT FAILED", {
          orderId, email: customer.email, reason: stripeErr?.message,
        });
        return NextResponse.json(
          {
            error: `We saved your order (${orderId}) but couldn't open the payment page. Please try again, or contact us at info@hsracegear.com and we'll send you a payment link.`,
            orderId,
          },
          { status: 502 }
        );
      }
    }

    // The order exists, so this is a success regardless of the email.
    return NextResponse.json({
      success: true,
      orderId,
      message: "Order submitted successfully",
      notificationSent,
      pricing: {
        subtotal: pricing.subtotal,
        shipping: pricing.shipping,
        total: pricing.total,
        currency: pricing.currency,
      },
    });
  } catch (error) {
    // Reaching here means the order was NOT saved — validation, the JSON
    // body, or the database itself. A failure message is correct now.
    console.error("[/api/custom-order] Uncaught error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please contact us at info@hsracegear.com or +1 (617) 319 6993 to complete your order." },
      { status: 500 }
    );
  }
}

/* ────────────────────────────────────────────────────────────────
 * Internal admin notification → info@hsracegear.com
 *
 * Redesigned to be concise and branded. Matches the HS Racegear
 * internal notification style:
 *   - branded header with diagonal red/grey stripe
 *   - order number badge, date + total
 *   - package/offer details with item list
 *   - colour swatches displayed horizontally
 *   - customer contact info (name, phone, email)
 *   - "What happens next" numbered steps
 *   - WhatsApp footer with "Race Ready. Always." tagline
 *
 * ALL lead info is preserved — the team needs everything to contact
 * the customer. No email goes to the customer.
 *
 * Email-client constraints observed throughout:
 *   - tables for all layout (no flex/grid — Outlook strips them)
 *   - inline styles only (no <style> blocks, no classes)
 *   - explicit widths, bgcolor attributes alongside CSS
 *   - web-safe fonts with serif stack for display type
 * ──────────────────────────────────────────────────────────────── */
function renderAdminNotification({
  orderId, orderPlacedAt, customer, productLabel, pkg, pricing,
  address, colors, suitMockup, glovesMockup, shoesMockup, shoeSize, customLogoUrl, customLogoUrls = [], customLogoNotes, attribution = {}
}) {
  const designs = [suitMockup, glovesMockup, shoesMockup].filter(Boolean);
  const designNames = designs.map(d => d.name).filter(Boolean);
  const colourList = normaliseColors(colors);

  // Build items bullet list
  const itemBullets = [];
  if (suitMockup) itemBullets.push(`Suit Design: ${escapeHtml(suitMockup.name)}`);
  if (glovesMockup) itemBullets.push(`Gloves Design: ${escapeHtml(glovesMockup.name)}`);
  if (shoesMockup) itemBullets.push(`Shoes Design: ${escapeHtml(shoesMockup.name)}`);
  if (shoeSize?.label) itemBullets.push(`Shoe Size: ${escapeHtml(shoeSize.label)}`);
  // Multi-logo (2026-09-23): list every uploaded file as its own numbered
  // link. A single "View" link used to hide the fact that more than one
  // asset had been sent, and the extras went unnoticed by the design team.
  if (customLogoUrls.length === 1) {
    itemBullets.push(`Custom Logo: <a href="${escapeHtml(customLogoUrls[0])}" style="color:${BRAND.red};">View</a>`);
  } else if (customLogoUrls.length > 1) {
    const links = customLogoUrls
      .map((u, i) => `<a href="${escapeHtml(u)}" style="color:${BRAND.red};">Logo ${i + 1}</a>`)
      .join(" &nbsp;·&nbsp; ");
    itemBullets.push(`Custom Logos (${customLogoUrls.length}): ${links}`);
  }
  if (customLogoNotes) itemBullets.push(`Logo Notes: ${escapeHtml(customLogoNotes)}`);

  // Determine if this is a deal/offer (package with id) or single item
  const isOffer = pkg.id && /offer|deal|package/i.test(pkg.name);
  const offerLabel = isOffer ? `OFFER #${escapeHtml(String(pkg.id))}` : null;

  // Colour swatches — horizontal circles with labels below
  const swatchHtml = colourList.length
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
         <tr>
           ${colourList.map(c => `<td align="center" style="padding:0 10px 0 0;">
             <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
               <td width="36" height="36" bgcolor="${escapeHtml(c.hex || "#cccccc")}" style="width:36px; height:36px; border-radius:50%; border:2px solid #e0e0e0;">&nbsp;</td>
             </tr></table>
           </td>`).join("")}
         </tr>
         <tr>
           ${colourList.map(c => `<td align="center" style="padding:6px 10px 0 0; font-family:Arial,Helvetica,sans-serif; font-size:11px; color:${BRAND.inkSoft};">
             ${escapeHtml(c.name)}
           </td>`).join("")}
         </tr>
       </table>`
    : `<div style="font-family:Arial,Helvetica,sans-serif; font-size:13px; color:${BRAND.redDeep}; font-weight:bold;">⚠ No colours selected — confirm with customer.</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(orderId)} — New ${escapeHtml(productLabel)}</title>
</head>
<body style="margin:0; padding:0; background:#f4f4f4; -webkit-text-size-adjust:100%;">

<div style="display:none; font-size:1px; color:#f4f4f4; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden;">
  New lead: ${escapeHtml(customer.name)} · ${escapeHtml(pkg.name)} · ${escapeHtml(pricing.totalText)}
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f4" style="background:#f4f4f4;">
  <tr>
    <td align="center" style="padding:20px 0;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px; background:#ffffff; border-radius:8px; overflow:hidden;">

        <!-- ── BRANDED HEADER with diagonal stripe ── -->
        <tr>
          <td style="background: linear-gradient(135deg, ${BRAND.red} 0%, ${BRAND.red} 50%, #4a4a4a 50%, #4a4a4a 100%); height:8px; font-size:1px; line-height:1px;">&nbsp;</td>
        </tr>
        <tr>
          <td style="background:${BRAND.redDark}; padding:20px 30px;" align="center">
            <div style="font-family:Georgia,'Times New Roman',serif; font-size:22px; font-weight:bold; color:#ffffff; letter-spacing:3px;">
              HS RACEGEAR
            </div>
          </td>
        </tr>

        <!-- ── ORDER NUMBER BADGE ── -->
        <tr>
          <td align="center" style="padding:28px 30px 0;">
            <div style="display:inline-block; font-family:Arial,Helvetica,sans-serif; font-size:12px; font-weight:bold; letter-spacing:2px; text-transform:uppercase; color:#fff; background:${BRAND.red}; padding:8px 20px; border-radius:4px;">
              ORDER ${escapeHtml(orderId)}
            </div>
          </td>
        </tr>

        <!-- ── DATE + TOTAL ROW ── -->
        <tr>
          <td style="padding:20px 30px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:Arial,Helvetica,sans-serif; font-size:13px; color:${BRAND.inkSoft};">
                  <strong style="color:${BRAND.ink};">Order Date:</strong> ${escapeHtml(orderPlacedAt)}
                </td>
                <td align="right" style="font-family:Arial,Helvetica,sans-serif; font-size:13px; color:${BRAND.inkSoft};">
                  <strong style="color:${BRAND.ink};">Shipping:</strong> ${escapeHtml(pricing.shippingText || "—")} &nbsp;·&nbsp; <strong style="color:${BRAND.ink};">Total:</strong> <span style="color:${BRAND.red}; font-size:16px; font-weight:bold;">${escapeHtml(pricing.totalText)}</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr><td style="padding:20px 30px 0;"><div style="border-top:1px solid #e8e8e8; height:1px; line-height:1px;">&nbsp;</div></td></tr>

        <!-- ── OFFER / PACKAGE DETAILS ── -->
        <tr>
          <td style="padding:20px 30px 0;">
            ${offerLabel ? `<div style="font-family:Arial,Helvetica,sans-serif; font-size:11px; font-weight:bold; letter-spacing:2px; text-transform:uppercase; color:${BRAND.red}; margin-bottom:6px;">${offerLabel}</div>` : ""}
            <div style="font-family:Arial,Helvetica,sans-serif; font-size:16px; font-weight:bold; color:${BRAND.ink}; margin-bottom:4px;">
              ${escapeHtml(pkg.name)}
            </div>
            <div style="font-family:Arial,Helvetica,sans-serif; font-size:13px; color:${BRAND.inkSoft}; margin-bottom:14px;">
              ${escapeHtml(productLabel)} · Qty: ${escapeHtml(String(pricing.quantity))}
            </div>
            ${itemBullets.length ? `
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif; font-size:13px; color:${BRAND.ink};">
              ${itemBullets.map(b => `<tr>
                <td valign="top" style="padding:3px 8px 3px 0; color:${BRAND.red}; font-size:16px; line-height:1;">•</td>
                <td valign="top" style="padding:3px 0; line-height:1.5;">${b}</td>
              </tr>`).join("")}
            </table>` : ""}
          </td>
        </tr>

        <tr><td style="padding:20px 30px 0;"><div style="border-top:1px solid #e8e8e8; height:1px; line-height:1px;">&nbsp;</div></td></tr>

        <!-- ── COLOURS ── -->
        <tr>
          <td style="padding:20px 30px 0;">
            <div style="font-family:Arial,Helvetica,sans-serif; font-size:11px; font-weight:bold; letter-spacing:2px; text-transform:uppercase; color:${BRAND.ink}; margin-bottom:14px;">
              Colours Selected
            </div>
            ${swatchHtml}
          </td>
        </tr>

        <tr><td style="padding:20px 30px 0;"><div style="border-top:1px solid #e8e8e8; height:1px; line-height:1px;">&nbsp;</div></td></tr>

        <!-- ── CUSTOMER CONTACT ── -->
        <tr>
          <td style="padding:20px 30px 0;">
            <div style="font-family:Arial,Helvetica,sans-serif; font-size:11px; font-weight:bold; letter-spacing:2px; text-transform:uppercase; color:${BRAND.ink}; margin-bottom:12px;">
              Customer Details
            </div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif; font-size:13px; background:#fafafa; border:1px solid #e8e8e8; border-radius:6px;">
              <tr>
                <td style="padding:14px 16px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td width="70" style="padding:3px 8px 3px 0; color:${BRAND.inkSoft};">Name</td>
                      <td style="padding:3px 0; color:${BRAND.ink}; font-weight:bold;">${escapeHtml(customer.name)}</td>
                    </tr>
                    <tr>
                      <td width="70" style="padding:3px 8px 3px 0; color:${BRAND.inkSoft};">Email</td>
                      <td style="padding:3px 0;"><a href="mailto:${escapeHtml(customer.email)}?subject=${encodeURIComponent(`Re: Order ${orderId}`)}" style="color:${BRAND.red}; font-weight:bold; text-decoration:none;">${escapeHtml(customer.email)}</a></td>
                    </tr>
                    <tr>
                      <td width="70" style="padding:3px 8px 3px 0; color:${BRAND.inkSoft};">Phone</td>
                      <td style="padding:3px 0;">
                        <a href="tel:${escapeHtml(telHref(customer.phone))}" style="color:${BRAND.red}; font-weight:bold; text-decoration:none;">${escapeHtml(customer.phone)}</a>
                        ${/* The order form asks for a WhatsApp-reachable number (2026-09-28),
                             so give the team a one-click chat link rather than making them
                             copy the number into WhatsApp by hand. */ ""}
                        <a href="https://wa.me/${escapeHtml(waNumber(customer.phone))}" style="display:inline-block; margin-left:8px; padding:2px 10px; background:#25D366; color:#ffffff; border-radius:3px; font-size:11px; font-weight:bold; text-decoration:none;">WhatsApp</a>
                      </td>
                    </tr>
                    ${address.present ? `<tr>
                      <td width="70" style="padding:3px 8px 3px 0; color:${BRAND.inkSoft}; vertical-align:top;">Address</td>
                      <td style="padding:3px 0; color:${BRAND.ink};">${address.lines.map(l => escapeHtml(l)).join("<br>")}</td>
                    </tr>` : ""}
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr><td style="padding:20px 30px 0;"><div style="border-top:1px solid #e8e8e8; height:1px; line-height:1px;">&nbsp;</div></td></tr>

        <!-- ── SOURCE / ATTRIBUTION ──
             Added 2026-09-24. Tells the team (and the SEO work) which page
             actually earned this lead, which the order form alone can't
             show — all 13 discipline landers submit the same form. -->
        ${renderAttributionBlock(attribution)}

        <!-- ── WHAT HAPPENS NEXT ── -->
        <tr>
          <td style="padding:20px 30px 0;">
            <div style="font-family:Arial,Helvetica,sans-serif; font-size:11px; font-weight:bold; letter-spacing:2px; text-transform:uppercase; color:${BRAND.ink}; margin-bottom:14px;">
              What Happens Next
            </div>
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif; font-size:13px; color:${BRAND.ink};">
              <tr>
                <td valign="top" width="28" style="padding:0 0 8px; color:${BRAND.red}; font-weight:bold; font-size:15px;">1</td>
                <td valign="top" style="padding:0 0 8px; line-height:1.5;">Contact the customer within 24 hours</td>
              </tr>
              <tr>
                <td valign="top" width="28" style="padding:0 0 8px; color:${BRAND.red}; font-weight:bold; font-size:15px;">2</td>
                <td valign="top" style="padding:0 0 8px; line-height:1.5;">Send mockup for approval</td>
              </tr>
              <tr>
                <td valign="top" width="28" style="padding:0 0 8px; color:${BRAND.red}; font-weight:bold; font-size:15px;">3</td>
                <td valign="top" style="padding:0 0 8px; line-height:1.5;">Confirm measurements and collect payment</td>
              </tr>
              <tr>
                <td valign="top" width="28" style="padding:0; color:${BRAND.red}; font-weight:bold; font-size:15px;">4</td>
                <td valign="top" style="padding:0; line-height:1.5;">Production, QC and ship</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- ── WHATSAPP + FOOTER ── -->
        <tr>
          <td style="padding:28px 0 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.redDark}" style="background:${BRAND.redDark};">
              <tr>
                <td align="center" style="padding:24px 30px;">
                  <div style="font-family:Georgia,'Times New Roman',serif; font-size:16px; font-weight:bold; color:#ffffff; letter-spacing:2px;">
                    HS RACEGEAR
                  </div>
                  <div style="font-family:Arial,Helvetica,sans-serif; font-size:11px; color:rgba(255,255,255,0.7); margin-top:6px; letter-spacing:1px;">
                    Race Ready. Always.
                  </div>
                  <div style="margin-top:14px;">
                    <a href="https://wa.me/16173196993" style="display:inline-block; padding:8px 20px; font-family:Arial,Helvetica,sans-serif; font-size:12px; font-weight:bold; color:#ffffff; background:#25D366; border-radius:4px; text-decoration:none; letter-spacing:0.5px;">
                      WhatsApp: +1 (617) 319-6993
                    </a>
                  </div>
                  <div style="font-family:Arial,Helvetica,sans-serif; font-size:11px; color:rgba(255,255,255,0.5); margin-top:12px;">
                    ${escapeHtml(orderId)} · Replying goes straight to the customer
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/**
 * "Where this lead came from" block for the admin email.
 *
 * Attribution is best-effort — blocked storage, privacy modes and direct
 * navigation all legitimately produce nothing. When that happens we say so
 * plainly rather than rendering an empty section that looks like a bug.
 */
function renderAttributionBlock(attribution = {}) {
  const rows = [];

  if (attribution.landingPage) {
    const url = `https://www.hsracegear.com${attribution.landingPage}`;
    rows.push([
      "Landed on",
      `<a href="${escapeHtml(url)}" style="color:${BRAND.red}; text-decoration:none;">${escapeHtml(attribution.landingPage)}</a>`,
    ]);
  }
  if (attribution.orderPage && attribution.orderPage !== attribution.landingPage) {
    rows.push(["Ordered from", escapeHtml(attribution.orderPage)]);
  }

  const source = attribution.utm_source || (attribution.referrer ? hostOf(attribution.referrer) : "");
  if (source) {
    const medium = attribution.utm_medium ? ` / ${escapeHtml(attribution.utm_medium)}` : "";
    rows.push(["Source", `${escapeHtml(source)}${medium}`]);
  } else if (attribution.landingPage) {
    rows.push(["Source", "Direct or unknown"]);
  }

  if (attribution.utm_campaign) rows.push(["Campaign", escapeHtml(attribution.utm_campaign)]);

  if (!rows.length) return "";

  return `
        <tr>
          <td style="padding:20px 30px 0;">
            <div style="font-family:Arial,Helvetica,sans-serif; font-size:11px; font-weight:bold; letter-spacing:2px; text-transform:uppercase; color:${BRAND.ink}; margin-bottom:12px;">
              Where This Lead Came From
            </div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif; font-size:13px;">
              ${rows
                .map(
                  ([k, v]) => `<tr>
                <td width="100" style="padding:3px 8px 3px 0; color:${BRAND.inkSoft};">${k}</td>
                <td style="padding:3px 0; color:${BRAND.ink};">${v}</td>
              </tr>`
                )
                .join("")}
            </table>
          </td>
        </tr>

        <tr><td style="padding:20px 30px 0;"><div style="border-top:1px solid #e8e8e8; height:1px; line-height:1px;">&nbsp;</div></td></tr>`;
}

/** Strip a phone number down to digits and a leading +, for tel: links. */
function telHref(phone) {
  return String(phone || "").replace(/[^0-9+]/g, "");
}

/**
 * wa.me requires digits only — no plus sign, spaces, dashes or parentheses.
 *
 * Numbers typed without a country code can't be dialled internationally, so
 * a bare 10-digit number is assumed to be US/Canada and gets a 1 prefix.
 * That's the right default for this business (Watertown MA, US home market)
 * and the raw number is still shown next to the link if the guess is wrong.
 */
function waNumber(phone) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10) digits = `1${digits}`;
  return digits;
}

/** Hostname only, for readable referrer display. */
function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Plain-text admin notification — concise version. */
function renderAdminNotificationText({
  orderId, orderPlacedAt, customer, productLabel, pkg, pricing,
  address, colors, suitMockup, glovesMockup, shoesMockup, shoeSize, customLogoUrl, customLogoUrls = [], customLogoNotes, attribution = {}
}) {
  const colourList = normaliseColors(colors);
  const L = [];

  L.push("NEW ORDER — HS RACEGEAR");
  L.push("=".repeat(40), "");
  L.push(`Order:    ${orderId}`);
  L.push(`Date:     ${orderPlacedAt}`);
  L.push(`Shipping: ${pricing.shippingText || "—"}`);
  L.push(`Total:    ${pricing.totalText}`, "");
  L.push(`Package:  ${pkg.name}`);
  L.push(`Product:  ${productLabel}`);
  L.push(`Qty:      ${pricing.quantity}`);
  if (suitMockup) L.push(`Suit Design:   ${suitMockup.name}`);
  if (glovesMockup) L.push(`Gloves Design: ${glovesMockup.name}`);
  if (shoesMockup) L.push(`Shoes Design:  ${shoesMockup.name}`);
  if (shoeSize?.label) L.push(`Shoe Size: ${shoeSize.label}`);
  if (customLogoUrls.length === 1) {
    L.push(`Custom Logo: ${customLogoUrls[0]}`);
  } else if (customLogoUrls.length > 1) {
    L.push(`Custom Logos (${customLogoUrls.length}):`);
    customLogoUrls.forEach((u, i) => L.push(`  ${i + 1}. ${u}`));
  }
  if (customLogoNotes) L.push(`Logo Notes: ${customLogoNotes}`);
  L.push("");
  L.push("Colours:");
  if (colourList.length) {
    colourList.forEach((c) => L.push(`  ${c.label}: ${c.name}${c.hex ? ` (${c.hex})` : ""}`));
  } else {
    L.push("  NONE — confirm with customer");
  }
  L.push("");
  L.push("-".repeat(40));
  L.push("CUSTOMER");
  L.push("-".repeat(40));
  L.push(`Name:  ${customer.name}`);
  L.push(`Email: ${customer.email}`);
  L.push(`Phone: ${customer.phone}`);
  L.push(`WhatsApp: https://wa.me/${waNumber(customer.phone)}`);
  if (address.present) {
    L.push(`Address: ${address.lines.join(", ")}`);
  }
  if (attribution.landingPage) {
    L.push("");
    L.push("-".repeat(40));
    L.push("SOURCE");
    L.push("-".repeat(40));
    L.push(`Landed on:  ${attribution.landingPage}`);
    if (attribution.orderPage && attribution.orderPage !== attribution.landingPage) {
      L.push(`Ordered on: ${attribution.orderPage}`);
    }
    const src = attribution.utm_source || (attribution.referrer ? hostOf(attribution.referrer) : "Direct or unknown");
    L.push(`Source:     ${src}${attribution.utm_medium ? ` / ${attribution.utm_medium}` : ""}`);
    if (attribution.utm_campaign) L.push(`Campaign:   ${attribution.utm_campaign}`);
  }

  L.push("");
  L.push("NEXT: Contact within 24h, send mockup, confirm measurements.");
  L.push("");
  L.push("Replying to this email goes straight to the customer.");
  L.push("Race Ready. Always. | WhatsApp: +1 (617) 319-6993");

  return L.join("\n");
}

/* Customer email functions removed — customer no longer receives
   a confirmation email on custom orders. They only see the thank-you
   screen. All lead info goes to the internal admin email above. */


/**
 * Compute the order price breakdown.
 *
 * Deliberately simple and transparent — this is a quote confirmation, not a
 * payment capture. Nothing here charges a card; the designer confirms final
 * pricing before production.
 *
 * No tax is calculated. Shown price is exactly the package price the
 * customer selected on the site (times quantity), plus shipping from
 * lib/customShipping.js (free on suit + gloves deals).
 * Previously this added a Massachusetts sales-tax estimate, but sales tax
 * isn't something this business collects at order time, so it's removed —
 * showing an unrequested tax line implied a charge that doesn't exist.
 */
function computePricing({ pkg, quantity }) {
  const rawPrice = String(pkg?.price ?? "").trim();
  const parsed = Number(rawPrice.replace(/[^0-9.]/g, ""));

  // Some products are quote-only (e.g. custom gloves send
  // price: "Contact for pricing"). Rendering those as "$0.00" would look
  // broken and could imply the order is free, so flag them instead.
  const quoteOnly = !Number.isFinite(parsed) || parsed <= 0;

  const unitPrice = quoteOnly ? 0 : parsed;
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const subtotal = unitPrice * qty;

  // Shipping per lib/customShipping.js: $45/$55 suit only, $35 karting suit
  // only, $45 gloves or shoes only; free on suit + gloves (+ shoes) deals.
  const shipping = quoteOnly ? 0 : (customShippingCents(pkg?.id) / 100) * qty;

  const total = Math.round((subtotal + shipping) * 100) / 100;

  return {
    quoteOnly,
    rawPrice,
    unitPrice,
    quantity: qty,
    subtotal,
    shipping,
    total,
    currency: "USD",
    // Pre-formatted display strings so both email templates agree.
    subtotalText: quoteOnly ? "Quote on request" : money(subtotal),
    shippingText: quoteOnly ? "—" : shipping === 0 ? "Free (deal)" : money(shipping),
    totalText: quoteOnly ? "Quote on request" : `${money(total)} USD`,
  };
}


/**
 * Normalise the `colors` payload into a flat [{ label, hex, name }] list.
 *
 * The order pages send TWO different shapes and the email template previously
 * only handled one, so custom RACE SUIT orders arrived with the colours either
 * missing or rendered as the literal text "undefined":
 *
 *   CustomOrderPage (race suit)  → { primary: [ {hex,name}, ... ] }   // ARRAY, unlimited
 *   Karting / Powerboat /
 *   Gloves / Shoes               → { primary: {hex,name},
 *                                    secondary: {hex,name},
 *                                    accent: {hex,name} }             // single objects
 *
 * With the array shape, `colors.primary` is truthy (even when empty) but
 * `colors.primary.hex` is undefined — which is why the swatch broke and the
 * name printed as "undefined". This handles both, plus arrays appearing in
 * secondary/accent, and ignores entries with no usable hex or name.
 */
function normaliseColors(colors) {
  if (!colors || typeof colors !== "object") return [];

  const out = [];
  const seen = new Set();

  const push = (label, c) => {
    if (!c || typeof c !== "object") return;
    const hex = typeof c.hex === "string" ? c.hex.trim() : "";
    const name = typeof c.name === "string" ? c.name.trim() : "";
    if (!hex && !name) return;
    // Only allow simple hex values through into a CSS background declaration.
    const safeHex = /^#?[0-9a-fA-F]{3,8}$/.test(hex)
      ? (hex.startsWith("#") ? hex : `#${hex}`)
      : "";
    const key = `${label}|${safeHex}|${name}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ label, hex: safeHex, name: name || safeHex || "—" });
  };

  const LABELS = { primary: "Primary", secondary: "Secondary", accent: "Accent" };

  for (const [slot, label] of Object.entries(LABELS)) {
    const val = colors[slot];
    if (Array.isArray(val)) {
      // Race-suit shape: unlimited colours in an array.
      val.forEach((c, i) => push(val.length > 1 ? `${label} ${i + 1}` : label, c));
    } else {
      push(label, val);
    }
  }

  // Catch any additional slots the order pages might add later so new colour
  // fields don't silently vanish from the email again.
  for (const [slot, val] of Object.entries(colors)) {
    if (slot in LABELS) continue;
    const label = slot.charAt(0).toUpperCase() + slot.slice(1);
    if (Array.isArray(val)) {
      val.forEach((c, i) => push(val.length > 1 ? `${label} ${i + 1}` : label, c));
    } else {
      push(label, val);
    }
  }

  return out;
}

/**
 * Render colours as a TABLE, not flexbox — Outlook and several other clients
 * strip `display:flex`, which would collapse the swatch layout.
 */
function renderColorRows(colors) {
  const list = normaliseColors(colors);

  if (list.length === 0) {
    return `<p style="color: #888; font-size: 14px; margin: 0;">No colours were selected on the form.</p>`;
  }

  const rows = list
    .map(({ label, hex, name }) => {
      const swatch = hex
        ? `<td width="34" style="padding: 4px 10px 4px 0;"><div style="width: 28px; height: 28px; border-radius: 6px; background: ${escapeHtml(hex)}; border: 1px solid rgba(255,255,255,0.25);">&nbsp;</div></td>`
        : `<td width="34" style="padding: 4px 10px 4px 0;">&nbsp;</td>`;
      return `<tr>
        ${swatch}
        <td style="padding: 4px 12px 4px 0; color: #888; font-size: 13px; white-space: nowrap;">${escapeHtml(label)}</td>
        <td style="padding: 4px 0; font-weight: 600; font-size: 14px;">${escapeHtml(name)}${hex ? ` <span style="color:#666; font-weight:400;">${escapeHtml(hex)}</span>` : ""}</td>
      </tr>`;
    })
    .join("");

  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">${rows}</table>`;
}

// Minimal HTML escape to prevent injection in the rendered email



/* ────────────────────────────────────────────────────────────────
 * Pay-now helpers
 * ──────────────────────────────────────────────────────────────── */

/** Order-schema address from the form's customer fields (all required there). */
function toOrderAddress(customer) {
  const parts = String(customer.name || "").trim().split(/\s+/);
  const firstName = parts[0] || "Customer";
  const lastName = parts.slice(1).join(" ") || firstName;
  return {
    firstName,
    lastName,
    address1: String(customer.addressLine1 || "").trim(),
    address2: String(customer.addressLine2 || "").trim(),
    city: String(customer.city || "").trim(),
    state: String(customer.state || "").trim(),
    zipCode: String(customer.postalCode || "").trim(),
    country: String(customer.country || "US").trim(),
    phone: String(customer.phone || "").trim(),
    email: String(customer.email || "").trim(),
  };
}

/**
 * Create a Stripe Checkout session for an order that is already saved.
 * The webhook finds the order again through metadata.orderNumber.
 */
async function createOrderCheckout({
  request, orderNumber, customer, productType, productLabel,
  packageName, packageId, serverPrice, quantity,
}) {
  const origin = getSiteUrl(request);
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const shipCents = customShippingCents(packageId) * qty;
  const cancelPath = ORDER_PAGE_PATHS[productType] || "/custom-race-suit/order";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    customer_email: customer.email,
    client_reference_id: orderNumber,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: packageName || productLabel,
            description: `${productLabel} — order ${orderNumber}. Free mockup before production.`,
          },
          unit_amount: Math.round(serverPrice * 100),
        },
        quantity: qty,
      },
      // Shipping as its own line so the customer sees it on Stripe's page.
      ...(shipCents > 0
        ? [{
            price_data: {
              currency: "usd",
              product_data: { name: "Shipping", description: "Tracked shipping. Free on suit + gloves deals." },
              unit_amount: shipCents,
            },
            quantity: 1,
          }]
        : []),
    ],
    // Address was collected on our form; shown on the receipt via metadata.
    metadata: {
      orderType: "custom",
      orderNumber,
      productType: productType || "custom-race-suit",
      productLabel,
      packageId,
      packageName: packageName || "",
      packagePrice: String(serverPrice),
      quantity: String(qty),
      shippingCents: String(shipCents),
      customerName: customer.name || "",
      customerEmail: customer.email || "",
      customerPhone: customer.phone || "",
    },
    payment_intent_data: {
      description: `HS Race Gear ${orderNumber} — ${productLabel}`,
      metadata: { orderNumber },
    },
    success_url: `${origin}/order-confirmation?session_id={CHECKOUT_SESSION_ID}&type=custom`,
    cancel_url: `${origin}${cancelPath}?payment=cancelled&order=${encodeURIComponent(orderNumber)}`,
  });

  // Close the previous unpaid session for this order (if any) so a customer
  // can never pay twice from two open payment pages, then remember this one.
  try {
    const prev = await Order.findOne({ orderNumber }).select("payment.pendingCheckoutSessionId").lean();
    const prevId = prev?.payment?.pendingCheckoutSessionId;
    if (prevId && prevId !== session.id) {
      const old = await stripe.checkout.sessions.retrieve(prevId);
      if (old.status === "open") await stripe.checkout.sessions.expire(prevId);
    }
    await Order.updateOne({ orderNumber }, { $set: { "payment.pendingCheckoutSessionId": session.id } });
  } catch (e) {
    console.error(`[/api/custom-order] could not close previous checkout for ${orderNumber}:`, e?.message);
  }

  return session.url;
}

/** Where each product's order form lives (Stripe cancel_url). */
const ORDER_PAGE_PATHS = {
  "custom-race-suit": "/custom-race-suit/order",
  "karting-suit": "/custom-karting-suit/order",
  "powerboat-suit": "/custom-powerboat-suit/order",
  "custom-gloves": "/custom-gloves/order",
  "custom-shoes": "/custom-shoes/order",
};

/** At least one colour chosen, whatever shape the form sends. */
function hasColour(colors) {
  if (!colors || typeof colors !== "object") return false;
  return Object.values(colors).some((v) => (Array.isArray(v) ? v.length > 0 : !!v));
}
