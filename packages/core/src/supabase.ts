import { createBrowserClient, createServerClient, parseCookieHeader, type CookieOptions } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'types';
import { isValidUrl } from './utils.js';

export interface ServerCookieSetter {
  set(name: string, value: string, options?: CookieOptions): void;
}

type SupabaseEnv = { url?: string; anonKey?: string };
type SupabaseClientTyped = ReturnType<typeof createClient<Database>>;

let browserClient: SupabaseClientTyped | null;
let nodeClient: SupabaseClientTyped | null;

function resolveSupabaseEnv(): SupabaseEnv {
  // Vite-injected env must be read via STATIC keys: the SSR module runner throws on
  // whole-object access of `import.meta.env`. The try/catch lets non-Vite runtimes
  // (Node server/CLI), where `import.meta.env` is undefined, fall through to process.env.
  let metaUrl: string | undefined;
  let metaAnonKey: string | undefined;
  try {
    metaUrl = import.meta.env.PUBLIC_SUPABASE_URL ?? import.meta.env.SUPABASE_URL;
    metaAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? import.meta.env.SUPABASE_ANON_KEY;
  } catch {
    /* import.meta.env unavailable outside Vite — handled by process.env fallback */
  }

  const nodeEnv =
    typeof process !== 'undefined' && typeof process.env !== 'undefined'
      ? process.env
      : undefined;

  const url = metaUrl ?? nodeEnv?.PUBLIC_SUPABASE_URL ?? nodeEnv?.SUPABASE_URL;
  const anonKey = metaAnonKey ?? nodeEnv?.PUBLIC_SUPABASE_ANON_KEY ?? nodeEnv?.SUPABASE_ANON_KEY;

  return { url, anonKey };
}

/**
 * Creates a per-request Supabase client for server-side use (Astro middleware, endpoints, SSR).
 * Returns null when env vars are missing/invalid so callers can gracefully skip Supabase logic.
 */
export function createSupabaseServerClient(request: Request, cookies: ServerCookieSetter) {
  const { url, anonKey } = resolveSupabaseEnv();

  if (typeof url !== 'string' || typeof anonKey !== 'string' || !isValidUrl(url) || anonKey.length === 0) {
    return null;
  }

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('cookie') ?? '').map(
          ({ name, value }: { name: string; value?: string }) => ({ name, value: value ?? '' })
        );
      },
      setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value, options }) => cookies.set(name, value, options));
      },
    },
  });
}

/**
 * Creates (and memoizes) a browser client for SPA contexts (Tauri/web). Returns null when
 * running outside the browser or when env vars are missing/invalid.
 */
export function getSupabaseBrowserClient(): SupabaseClient<Database> | null {
  if (browserClient) return browserClient;

  if (typeof window === 'undefined') {
    return null;
  }

  const { url, anonKey } = resolveSupabaseEnv();

  if (typeof url !== 'string' || typeof anonKey !== 'string' || !isValidUrl(url) || anonKey.length === 0) {
    return null;
  }

  browserClient = createBrowserClient<Database>(url, anonKey) as unknown as SupabaseClientTyped;
  return browserClient;
}

/**
 * Creates (and memoizes) a Node/server client for long-lived contexts (CLI/server).
 * Uses process.env fallbacks so it works when import.meta.env is unavailable.
 */
export function getSupabaseServiceClient(): SupabaseClient<Database> | null {
  if (nodeClient) return nodeClient;

  // If we're actually in a browser, defer to the browser client instead.
  if (typeof window !== 'undefined') {
    return getSupabaseBrowserClient();
  }

  const { url, anonKey } = resolveSupabaseEnv();

  if (typeof url !== 'string' || typeof anonKey !== 'string' || !isValidUrl(url) || anonKey.length === 0) {
    return null;
  }

  nodeClient = createClient<Database>(url, anonKey) as SupabaseClientTyped;
  return nodeClient;
}

// Convenience export for existing imports in client-only contexts (e.g. Tauri app)
export const supabase = typeof window !== 'undefined' ? getSupabaseBrowserClient() : getSupabaseServiceClient();

// Usage notes:
// - Fill `src/database.types.ts` with your DB types and export `Database` so the client is strongly typed.
// - Do NOT commit real secret keys. Use a `.env` file locally and set env vars in your deployment platform.
