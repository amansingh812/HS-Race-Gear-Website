/**
 * Shipping for CUSTOM orders (Dec 2026 price list from the business).
 *
 *   Custom race suit / power boat suit, suit only:  single $45, double $45, triple $55
 *   Karting suit only:                               $35
 *   Custom gloves only / custom shoes only:          $45 each
 *   DEALS — suit + gloves, suit + gloves + shoes
 *   (race, power boat or karting):                   FREE
 *
 * Package IDs are the same ones used in lib/customPackagePrices.js and the
 * order pages. Unknown IDs fall back to $45 so we never undercharge silently.
 * Dependency-free: imported by API routes and client order pages.
 */
export const CUSTOM_SHIPPING_CENTS = {
  "single-suit": 4500,
  "double-suit": 4500,
  "triple-suit": 5500,
  "single-suit-gloves": 0,
  "double-suit-gloves": 0,
  "triple-suit-gloves": 0,
  "single-suit-gloves-shoes": 0,
  "double-suit-gloves-shoes": 0,
  "triple-suit-gloves-shoes": 0,
  "karting-suit": 3500,
  "karting-suit-gloves": 0,
  "karting-suit-gloves-shoes": 0,
  "custom-gloves": 4500,
  "custom-shoes": 4500,
};

export function customShippingCents(packageId) {
  const v = CUSTOM_SHIPPING_CENTS[packageId];
  return v === undefined ? 4500 : v;
}

/** Whole-dollar convenience for UI and emails. */
export function customShippingDollars(packageId) {
  return customShippingCents(packageId) / 100;
}

/** Short label for summaries: "Free (deal)" or "$45". */
export function customShippingLabel(packageId) {
  const c = customShippingCents(packageId);
  return c === 0 ? "Free (deal)" : `$${(c / 100).toFixed(0)}`;
}

/** The one sentence the whole site uses to describe the policy. */
export const SHIPPING_POLICY_SHORT = "Free shipping on deals (suit + gloves, suit + gloves + shoes)";
