import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;
let supabaseConfigFingerprint = '';

function isServiceRoleCredential(value: string): boolean {
  if (!value) return false;
  // Current Supabase secret keys are server-only and use the sb_secret_ prefix.
  if (value.startsWith('sb_secret_')) return true;

  // Legacy service_role keys are JWTs. Verify the signed-key's role claim
  // without logging or exposing the credential itself.
  const payload = value.split('.')[1];
  if (!payload) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded?.role === 'service_role';
  } catch {
    return false;
  }
}

export function getResolvedSupabaseKeys(): {
  url: string | undefined;
  key: string | undefined;
  isSecretKey: boolean;
} {
  const url = process.env.SUPABASE_URL;
  let serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  let anonKey = process.env.SUPABASE_ANON_KEY || '';

  // Accept a corrected pair if the publishable and secret values were swapped.
  if (serviceRoleKey.startsWith('sb_publishable_') && anonKey.startsWith('sb_secret_')) {
    const temp = serviceRoleKey;
    serviceRoleKey = anonKey;
    anonKey = temp;
  }

  const key = serviceRoleKey || anonKey || undefined;
  return {
    url,
    key,
    // An anon/publishable key must never be treated as the server's database credential.
    isSecretKey: Boolean(serviceRoleKey && isServiceRoleCredential(serviceRoleKey)),
  };
}

/**
 * Returns a server-only Supabase client. The anon/publishable key is deliberately
 * not accepted here: all calls made through this module run with server privileges.
 */
export function getSupabase(): SupabaseClient | null {
  const { url, key, isSecretKey } = getResolvedSupabaseKeys();
  if (!url || !key || !isSecretKey) return null;

  const fingerprint = `${url}:${key}`;
  if (!supabaseClient || supabaseConfigFingerprint !== fingerprint) {
    try {
      supabaseClient = createClient(url, key, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
      supabaseConfigFingerprint = fingerprint;
      console.log('[Supabase] Initialized server-only Supabase client.');
    } catch (err) {
      supabaseClient = null;
      supabaseConfigFingerprint = '';
      console.error('[Supabase] Initialization error:', err);
      return null;
    }
  }

  return supabaseClient;
}

export interface SupabaseDetailedStatus {
  configured: boolean;
  connected: boolean;
  url?: string;
  tablesExist: boolean;
  missingTables: string[];
  errorMessage?: string;
}

let readinessCache: { fingerprint: string; expiresAt: number; status: SupabaseDetailedStatus } | null = null;
const READINESS_CACHE_MS = 5000;

const REQUIRED_TABLES = [
  'users',
  'orders',
  'organizations',
  'audit_logs',
  'login_attempts',
  'refresh_tokens',
] as const;

export async function verifySupabaseTables(): Promise<SupabaseDetailedStatus> {
  const { url, key, isSecretKey } = getResolvedSupabaseKeys();
  if (!url || !key || !isSecretKey) {
    return {
      configured: false,
      connected: false,
      tablesExist: false,
      missingTables: [...REQUIRED_TABLES],
      errorMessage: 'A SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY are required.',
    };
  }

  const fingerprint = `${url}:${key}`;
  if (readinessCache && readinessCache.fingerprint === fingerprint && readinessCache.expiresAt > Date.now()) {
    return readinessCache.status;
  }

  const client = getSupabase();
  if (!client) {
    return {
      configured: true,
      connected: false,
      url,
      tablesExist: false,
      missingTables: [...REQUIRED_TABLES],
      errorMessage: 'The server-only Supabase client could not be initialized.',
    };
  }

  const missingTables: string[] = [];
  const failures: string[] = [];
  let connected = true;

  for (const table of REQUIRED_TABLES) {
    try {
      const { error } = await client.from(table).select('id').limit(1);
      if (error) {
        if (
          error.code === 'PGRST205' ||
          error.code === '42P01' ||
          error.message?.toLowerCase().includes('schema cache') ||
          error.message?.toLowerCase().includes('does not exist')
        ) {
          missingTables.push(table);
        } else {
          failures.push(table);
          console.error(`[Supabase] Readiness probe failed for table ${table}.`);
        }
      }
    } catch {
      connected = false;
      failures.push(table);
    }
  }

  // Confirm the migration RPCs used for transaction-safe shipment persistence are installed.
  try {
    const { data: healthData, error: healthError } = await client.rpc('medigo_database_health');
    if (healthError || healthData !== true) {
      failures.push('database readiness RPC');
    }
  } catch {
    connected = false;
    failures.push('database readiness RPC');
  }

  const tablesExist = missingTables.length === 0 && failures.length === 0;
  const status: SupabaseDetailedStatus = {
    configured: true,
    connected,
    url,
    tablesExist,
    missingTables,
    errorMessage: tablesExist
      ? undefined
      : missingTables.length > 0
        ? `Required database tables are missing: ${missingTables.join(', ')}.`
        : 'One or more required database tables or server RPC functions could not be queried with the server credential.',
  };
  if (tablesExist) {
    readinessCache = { fingerprint, expiresAt: Date.now() + READINESS_CACHE_MS, status };
  } else {
    readinessCache = null;
  }
  return status;
}

export function checkSupabaseStatus(): {
  configured: boolean;
  serviceRoleAvailable: boolean;
  url?: string;
} {
  const { url, key, isSecretKey } = getResolvedSupabaseKeys();
  return {
    configured: Boolean(url && key && isSecretKey),
    serviceRoleAvailable: isSecretKey,
    url: url || undefined,
  };
}
