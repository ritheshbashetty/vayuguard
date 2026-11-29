/**
 * Input validation and sanitization helpers to protect API routes
 * against malformed payloads, oversized bodies, injection attempts, and out-of-range values.
 */

const CITY_PATTERN = /^[a-zA-Z0-9\s,.-]{1,64}$/;
const MAX_JSON_BODY_BYTES = 32_768;

/** Strips control characters, collapses whitespace, and caps string length. */
export function sanitizeText(input: unknown, maxLength = 500): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Validates and sanitizes a city parameter, returning fallback on invalid input. */
export function sanitizeCity(input: unknown, fallback = 'delhi'): string {
  const cleaned = sanitizeText(input, 64);
  if (!cleaned || !CITY_PATTERN.test(cleaned)) {
    return fallback;
  }
  return cleaned;
}

/** Clamps a numeric or string-numeric value within [min, max], or returns fallback. */
export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

/** Validates latitude/longitude pairs within WGS-84 coordinate bounds. */
export function validateCoordinates(latRaw: unknown, lngRaw: unknown): { lat: number; lng: number } | null {
  if (latRaw === null || lngRaw === null || latRaw === undefined || lngRaw === undefined) {
    return null;
  }
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

/** Sanitizes an unknown input into a bounded array of non-empty strings. */
export function sanitizeStringArray(input: unknown, maxItems = 10, maxItemLength = 80): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, maxItems)
    .map((item) => sanitizeText(item, maxItemLength))
    .filter((item) => item.length > 0);
}

export const ALLOWED_GEMINI_TYPES = ['chat', 'routine', 'indoor', 'alternatives'] as const;
export type GeminiRequestType = (typeof ALLOWED_GEMINI_TYPES)[number];

export function isValidGeminiType(value: unknown): value is GeminiRequestType {
  return typeof value === 'string' && (ALLOWED_GEMINI_TYPES as readonly string[]).includes(value);
}

/** Safely parses a bounded JSON request object, returning null for oversized or malformed payloads. */
export async function safeParseJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const rawText = await request.text();
    if (!rawText || rawText.length > MAX_JSON_BODY_BYTES) {
      return null;
    }
    const body: unknown = JSON.parse(rawText);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return null;
    }
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}
