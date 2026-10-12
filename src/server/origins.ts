/**
 * Centralized Origin Allowlist and Verification Module
 * UN 3373 ADR & GDPR Art. 9 compliant security controls
 */

function parseOriginSafely(raw: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  // Reject wildcard entries or empty strings
  if (!trimmed || trimmed.includes('*')) return null;

  const urlString = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Returns the consolidated set of allowed origins based on environment configuration.
 * Localhost and dynamic deployment previews (VERCEL_URL) are strictly forbidden in production.
 */
export function getAllowedOrigins(): Set<string> {
  const isProd = process.env.NODE_ENV === 'production';
  const origins = new Set<string>();

  // 1. Primary application domain
  if (process.env.APP_URL) {
    const origin = parseOriginSafely(process.env.APP_URL);
    if (origin) origins.add(origin);
  }

  // 2. Explicitly allowed external/partner origins (comma-separated)
  if (process.env.ALLOWED_ORIGINS) {
    process.env.ALLOWED_ORIGINS.split(',').forEach(item => {
      const origin = parseOriginSafely(item);
      if (origin) origins.add(origin);
    });
  }

  // 3. Vercel project canonical production domain
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    const origin = parseOriginSafely(process.env.VERCEL_PROJECT_PRODUCTION_URL);
    if (origin) origins.add(origin);
  }

  // 4. VERCEL_URL preview deployments: only allowed when NOT in production
  if (!isProd && process.env.VERCEL_URL) {
    const origin = parseOriginSafely(process.env.VERCEL_URL);
    if (origin) origins.add(origin);
  }

  // 5. Local development origins: strictly prohibited in production
  if (!isProd) {
    const localhostOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
    ];
    for (const loc of localhostOrigins) {
      const origin = parseOriginSafely(loc);
      if (origin) origins.add(origin);
    }
  }

  return origins;
}

/**
 * Validates whether an incoming HTTP Origin header matches the trusted allowlist.
 */
export function isAllowedOrigin(origin: string | undefined | null): boolean {
  if (!origin || typeof origin !== 'string') return false;
  const trimmed = origin.trim().toLowerCase();
  if (trimmed === 'null' || trimmed === '' || trimmed.includes('*')) {
    return false;
  }

  try {
    const parsed = new URL(trimmed).origin.toLowerCase();
    return getAllowedOrigins().has(parsed);
  } catch {
    return false;
  }
}
