import type { NextRequest } from "next/server";

/**
 * Best-effort country detection from the incoming request.
 *
 * On Vercel, edge/serverless requests carry an `x-vercel-ip-country` header
 * with the visitor's ISO alpha-2 country code — zero config required. We also
 * check a couple of common CDN headers as a fallback. Returns null when nothing
 * is available (e.g. local development), and callers degrade gracefully.
 */
export function detectCountry(req: NextRequest): string | null {
  const headers = req.headers;
  const candidate =
    headers.get("x-vercel-ip-country") ?? // Vercel
    headers.get("cf-ipcountry") ?? // Cloudflare
    headers.get("x-country-code"); // generic proxies

  if (!candidate) return null;
  const code = candidate.trim().toUpperCase();
  // Ignore Cloudflare's "XX"/"T1" sentinels for unknown/Tor.
  if (code.length !== 2 || code === "XX" || code === "T1") return null;
  return code;
}
