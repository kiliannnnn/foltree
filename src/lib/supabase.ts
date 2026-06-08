import { createServerClient, parseCookieHeader, type CookieOptions } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import type { Database } from '@/database.types';
import { isValidUrl } from './utils';

// IMPORTANT: set these in your environment (server-side)
// SUPABASE_URL and SUPABASE_ANON_KEY are required to enable server-side Supabase functionality.
// If you prefer to only use the public client in the browser, set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY
// and adapt your code accordingly. Keep secrets out of your public env.
const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL ?? import.meta.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? import.meta.env.SUPABASE_ANON_KEY;

/**
 * Creates a per-request Supabase client for server-side use (Astro middleware, endpoints, SSR).
 * Returns null when env vars are missing/invalid so callers can gracefully skip Supabase logic.
 */
export function createSupabaseServerClient(request: Request, cookies: AstroCookies) {
  if (!isValidUrl(supabaseUrl) || typeof supabaseAnonKey !== 'string' || supabaseAnonKey.length === 0) {
    return null;
  }

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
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

// Usage notes:
// - Fill `src/database.types.ts` with your DB types and export `Database` so the client is strongly typed.
// - Do NOT commit real secret keys. Use a `.env` file locally and set env vars in your deployment platform.
