/**
 * Public site URL used for metadataBase, canonical-style absolute URLs, robots.txt and sitemap.xml.
 * Set NEXT_PUBLIC_SITE_URL when a deployment host is chosen (see README). The default is the local dev address,
 * so no production URL is assumed.
 */
function normalise(raw: string | undefined): string {
  const fallback = "http://localhost:3000";
  if (!raw) return fallback;
  try {
    return new URL(raw).origin;
  } catch {
    return fallback;
  }
}

export const SITE_URL = normalise(process.env.NEXT_PUBLIC_SITE_URL);
export const SITE_NAME = "FORMA";
export const SITE_TAGLINE = "Beyond Products. Experience Design.";
export const SITE_DESCRIPTION = "FORMA is a frontend-only demo store with interactive 3D product viewing. No real payments or orders.";
