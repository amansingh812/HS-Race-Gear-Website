/**
 * Public base URL for links that leave the site and come back
 * (Stripe success/cancel URLs, emails).
 *
 * On AWS the app runs behind nginx, so the request's own host can be
 * "localhost:3000". Never trust it in production: use NEXT_PUBLIC_SITE_URL,
 * else the canonical domain. In development the request origin is fine.
 */
export function getSiteUrl(request) {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_BASE_URL || "").trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") return "https://www.hsracegear.com";
  try {
    if (request?.url) return new URL(request.url).origin;
  } catch { /* fall through */ }
  return "http://localhost:3000";
}
