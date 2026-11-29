/**
 * Server-side source of truth for custom package prices (USD, whole dollars).
 *
 * Used by every route that charges for a custom order, so a price sent by the
 * browser is never trusted. These MUST match the PACKAGES arrays in the order
 * page components; a package ID missing from this map cannot be paid for.
 */
export const CUSTOM_PACKAGE_PRICES = {
  // Race suits (CustomOrderPage.jsx + PowerboatOrderPage.jsx)
  "single-suit": 549,
  "double-suit": 649,
  "triple-suit": 749,
  "single-suit-gloves": 649,
  "double-suit-gloves": 749,
  "triple-suit-gloves": 849,
  "single-suit-gloves-shoes": 729,
  "double-suit-gloves-shoes": 829,
  "triple-suit-gloves-shoes": 929,
  // Karting suits (KartingOrderPage.jsx)
  "karting-suit": 289,
  "karting-suit-gloves": 315,
  "karting-suit-gloves-shoes": 415,
  // Standalone gloves (GlovesOrderPage.jsx)
  "custom-gloves": 115,
  // Standalone shoes (ShoesOrderPage.jsx)
  "custom-shoes": 285,
};

/** Countries Stripe Checkout and the order forms accept for shipping. */
export const SHIPPING_COUNTRIES = [
  ["US", "United States"], ["CA", "Canada"], ["AU", "Australia"], ["NZ", "New Zealand"],
  ["GB", "United Kingdom"], ["IE", "Ireland"], ["DE", "Germany"], ["FR", "France"],
  ["IT", "Italy"], ["ES", "Spain"], ["PT", "Portugal"], ["NL", "Netherlands"],
  ["BE", "Belgium"], ["AT", "Austria"], ["CH", "Switzerland"], ["SE", "Sweden"],
  ["NO", "Norway"], ["DK", "Denmark"], ["FI", "Finland"],
];
