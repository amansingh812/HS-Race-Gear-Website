#!/usr/bin/env node
/**
 * Local end-to-end test of every custom order flow — Stripe TEST mode only.
 *
 * What it does, for each product/package:
 *   1. Places an order through /api/custom-order exactly like the website does
 *      (customer "TEST ORDER Please Ignore", a colour, a design, an address).
 *   2. Checks the Stripe test checkout: price, shipping and total come from the
 *      server price list (the browser's price is ignored), and the cancel link
 *      goes back to the right order page.
 *   3. Sends a signed "payment completed" webhook to the local server, the same
 *      event Stripe sends after a customer pays.
 *   4. Checks the order in the database is now paid/confirmed with the right
 *      total, shipping, design names and colours.
 *   5. Checks that orders without a colour or without an address are rejected.
 *
 * The PAID emails really go out (customer email → TEST_EMAIL, team email →
 * BUSINESS_EMAIL), so after the run open the inbox and check each one shows the
 * design pictures, colours, logo and address (checklist printed at the end).
 *
 * Every order it creates is recorded in scripts/test/.test-orders.json so
 * cleanup-test-orders.mjs can delete them afterwards.
 *
 * Usage (local server must be running, with TEST Stripe keys in .env.local):
 *   npm run build && npm start           # or: npm run dev
 *   node scripts/test/test-order-flows.mjs
 *   BASE_URL=http://localhost:3123 TEST_EMAIL=you@gmail.com node scripts/test/test-order-flows.mjs
 *
 * It refuses to run with live Stripe keys or against hsracegear.com.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";
import mongoose from "mongoose";
import { CUSTOM_PACKAGE_PRICES } from "../../lib/customPackagePrices.js";
import { customShippingCents } from "../../lib/customShipping.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

// ── Load .env.local without extra dependencies ──
for (const file of [".env.local", ".env"]) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const TEST_EMAIL = process.env.TEST_EMAIL || "info@hsracegear.com";
const LEDGER = path.join(here, ".test-orders.json");

// ── Safety checks: never touch real money or the live site ──
const key = process.env.STRIPE_SECRET_KEY || "";
if (!key.startsWith("sk_test_")) {
  console.error("STOP: STRIPE_SECRET_KEY in .env.local is not a TEST key (sk_test_...). Refusing to run.");
  process.exit(1);
}
if (/hsracegear\.com/i.test(BASE)) {
  console.error("STOP: BASE_URL points at the live site. This script only runs against a local server.");
  process.exit(1);
}
if (!process.env.STRIPE_WEBHOOK_SECRET) {
  console.error("STOP: STRIPE_WEBHOOK_SECRET is missing from .env.local (any value works locally, e.g. whsec_local_test).");
  process.exit(1);
}
try {
  await fetch(BASE, { method: "HEAD" });
} catch {
  console.error(`STOP: no server at ${BASE}. Start it first (npm run dev, or npm run build && npm start).`);
  process.exit(1);
}

const stripe = new Stripe(key);

const customer = {
  name: "TEST ORDER Please Ignore",
  email: TEST_EMAIL,
  phone: "+16173196993",
  addressLine1: "59 Kondazian St",
  city: "Watertown",
  state: "MA",
  postalCode: "02472",
  country: "US",
  size: "M",
};
const colours = {
  primary: [{ name: "Black", hex: "#000000" }, { name: "Bright Red", hex: "#dc2626" }],
};
const logo = `${BASE}/images/favicon/apple-touch-icon.png`;

// [productType, packageId, designs]
const CASES = [
  ["custom-race-suit", "single-suit", { suitMockup: { name: "Design 33" } }],
  ["custom-race-suit", "triple-suit-gloves-shoes", { suitMockup: { name: "Design 75" }, glovesMockup: { name: "Gloves Design 18" }, shoesMockup: { name: "Shoes Design 51" } }],
  ["karting-suit", "karting-suit", { suitMockup: { name: "Design 5" } }],
  ["karting-suit", "karting-suit-gloves", { suitMockup: { name: "Design 6" }, glovesMockup: { name: "Gloves Design 2" } }],
  ["powerboat-suit", "double-suit", { suitMockup: { name: "Design 3" } }],
  ["custom-gloves", "custom-gloves", { glovesMockup: { name: "Gloves Design 10" } }],
  ["custom-shoes", "custom-shoes", { shoesMockup: { name: "Shoes Design 12" }, shoeSize: { label: "US 10" } }],
];
const ORDER_PAGES = {
  "custom-race-suit": "/custom-race-suit/order",
  "karting-suit": "/custom-karting-suit/order",
  "powerboat-suit": "/custom-powerboat-suit/order",
  "custom-gloves": "/custom-gloves/order",
  "custom-shoes": "/custom-shoes/order",
};

let pass = 0;
let fail = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? "PASS" : "FAIL"} ${msg}`);
  ok ? pass++ : fail++;
};

const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : [];
const record = (orderNumber) => {
  if (orderNumber && !ledger.includes(orderNumber)) ledger.push(orderNumber);
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 2));
};

async function placeOrder(body) {
  const r = await fetch(`${BASE}/api/custom-order`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return [r.status, await r.json().catch(() => ({}))];
}

async function sendPaidWebhook(session) {
  const paid = { ...session, status: "complete", payment_status: "paid", payment_intent: null };
  const payload = JSON.stringify({
    id: `evt_localtest_${Date.now()}`,
    object: "event",
    type: "checkout.session.completed",
    data: { object: paid },
  });
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET });
  const r = await fetch(`${BASE}/api/stripe/webhook`, {
    method: "POST",
    headers: { "stripe-signature": header, "content-type": "application/json" },
    body: payload,
  });
  return r.status;
}

await mongoose.connect(process.env.MONGODB_URI);
const orders = mongoose.connection.db.collection("orders");
const paidOrders = [];

console.log(`Testing order flows against ${BASE} (Stripe test mode)\n`);

for (const [productType, packageId, designs] of CASES) {
  const expectedPrice = CUSTOM_PACKAGE_PRICES[packageId];
  const expectedShip = customShippingCents(packageId) / 100;
  const expectedTotal = expectedPrice + expectedShip;
  console.log(`${productType} / ${packageId}`);

  const body = {
    customer,
    package: { id: packageId, name: packageId, price: 1, includes: [] }, // $1 on purpose: server must ignore it
    productType,
    checkout: "stripe",
    submissionId: `localtest-${packageId}-${productType}-${Date.now()}`,
    colors: colours,
    customLogoUrls: [logo],
    customLogoNotes: "TEST — logo on chest and back",
    quantity: 1,
    ...designs,
  };
  const [status, res] = await placeOrder(body);
  if (status !== 200 || !res.checkoutUrl) {
    check(false, `order not created: HTTP ${status} ${JSON.stringify(res).slice(0, 150)}`);
    continue;
  }
  record(res.orderId);

  const sessionId = res.checkoutUrl.match(/cs_test_[A-Za-z0-9]+/)?.[0];
  check(!!sessionId, `Stripe TEST checkout opened for ${res.orderId}`);
  if (!sessionId) continue;
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  check(session.amount_total === expectedTotal * 100, `Stripe total $${session.amount_total / 100} = $${expectedPrice} + $${expectedShip} shipping`);
  check(new URL(session.cancel_url).pathname === ORDER_PAGES[productType], `cancel link → ${new URL(session.cancel_url).pathname}`);

  const hook = await sendPaidWebhook(session);
  check(hook === 200, `payment webhook accepted (HTTP ${hook})`);
  await stripe.checkout.sessions.expire(sessionId).catch(() => {});

  const o = await orders.findOne({ orderNumber: res.orderId });
  const notes = JSON.parse(o?.customerNotes || "{}");
  check(o?.status === "confirmed" && o?.payment?.status === "captured", `order marked paid (status ${o?.status}, payment ${o?.payment?.status})`);
  check(o?.total === expectedTotal * 100 && o?.shippingCost === expectedShip * 100, `saved total $${(o?.total || 0) / 100}, shipping $${(o?.shippingCost || 0) / 100}`);
  check((notes.colors?.primary || []).length === 2, `colours saved: ${(notes.colors?.primary || []).map((c) => c.name).join(", ")}`);
  const wantDesigns = [designs.suitMockup, designs.glovesMockup, designs.shoesMockup].filter(Boolean).map((d) => d.name);
  const gotDesigns = [notes.suitMockup, notes.glovesMockup, notes.shoesMockup].filter(Boolean);
  check(wantDesigns.every((d) => gotDesigns.includes(d)), `designs saved: ${gotDesigns.join(", ")}`);
  check((o?.customLogoUrls || []).length === 1, `logo saved`);
  paidOrders.push({ orderNumber: res.orderId, productType, packageId, designs: wantDesigns, total: expectedTotal });
}

console.log("\nRejections");
{
  const [st, j] = await placeOrder({
    customer, package: { id: "karting-suit" }, productType: "karting-suit", checkout: "stripe",
    submissionId: `localtest-nocolour-${Date.now()}`, colors: {}, suitMockup: { name: "Design 1" },
  });
  check(st === 400 && /colou?r/i.test(j.error || ""), `no colour → HTTP ${st} "${j.error || ""}"`);
}
{
  const [st, j] = await placeOrder({
    customer: { ...customer, addressLine1: "" }, package: { id: "custom-gloves" }, productType: "custom-gloves", checkout: "stripe",
    submissionId: `localtest-noaddress-${Date.now()}`, colors: colours, glovesMockup: { name: "Gloves Design 1" },
  });
  check(st === 400, `no address → HTTP ${st}`);
}

await mongoose.disconnect();

console.log(`\n${pass} passed, ${fail} failed`);
console.log(`\nNow check the inboxes (customer copies → ${TEST_EMAIL}, team copies → ${process.env.BUSINESS_EMAIL || "BUSINESS_EMAIL"}).`);
console.log("Each PAID team email must show: design picture(s), colours, logo + notes, address, total.");
for (const p of paidOrders) console.log(`  [ ] ${p.orderNumber}  ${p.productType}/${p.packageId}  $${p.total}  ${p.designs.join(" + ")}`);
console.log(`\nWhen done:  node scripts/test/cleanup-test-orders.mjs        (shows what would be deleted)`);
console.log(`            node scripts/test/cleanup-test-orders.mjs --yes  (deletes them)`);
process.exit(fail ? 1 : 0);
