#!/usr/bin/env node
/**
 * Delete test orders from the database after testing.
 *
 * An order is only treated as a test order when BOTH are true:
 *   - the customer name contains "TEST ORDER Please Ignore", and
 *   - its payment (if any) was not made with a live Stripe card
 *     (live orders always have a real customer name, so this is a second lock).
 * Orders recorded by test-order-flows.mjs in .test-orders.json are listed too,
 * but still have to pass the name check.
 *
 * Usage:
 *   node scripts/test/cleanup-test-orders.mjs         # dry run: lists what would be deleted
 *   node scripts/test/cleanup-test-orders.mjs --yes   # deletes them (permanent)
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
for (const file of [".env.local", ".env"]) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const MARKER = "TEST ORDER Please Ignore";
const LEDGER = path.join(here, ".test-orders.json");
const doDelete = process.argv.includes("--yes");

await mongoose.connect(process.env.MONGODB_URI);
const orders = mongoose.connection.db.collection("orders");

const found = await orders
  .find({
    $or: [
      { "shippingAddress.firstName": { $regex: "^TEST" } },
      { "customer.name": { $regex: MARKER } },
      { customerNotes: { $regex: MARKER } },
    ],
  })
  .project({ orderNumber: 1, shippingAddress: 1, total: 1, status: 1, payment: 1, createdAt: 1, customer: 1 })
  .toArray();

const fullName = (o) => `${o.shippingAddress?.firstName || ""} ${o.shippingAddress?.lastName || ""}`.trim();
const isTest = (o) => fullName(o).includes(MARKER) || (o.customer?.name || "").includes(MARKER);
const targets = found.filter(isTest).filter((o) => !o.payment?.livemode);

if (!targets.length) {
  console.log("No test orders found.");
  await mongoose.disconnect();
  process.exit(0);
}

console.log(`${targets.length} test order(s):`);
for (const o of targets) {
  console.log(`  ${o.orderNumber}  ${o.status}  $${(o.total || 0) / 100}  ${new Date(o.createdAt).toISOString().slice(0, 10)}  "${fullName(o)}"`);
}

if (!doDelete) {
  console.log("\nDry run — nothing deleted. Run again with --yes to delete these permanently.");
} else {
  const r = await orders.deleteMany({ _id: { $in: targets.map((o) => o._id) } });
  console.log(`\nDeleted ${r.deletedCount} test order(s).`);
  if (fs.existsSync(LEDGER)) fs.writeFileSync(LEDGER, "[]\n");
}
await mongoose.disconnect();
