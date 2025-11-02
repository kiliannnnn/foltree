import { createClient } from "@supabase/supabase-js";
import type { Database } from '@/database.types';
import { isValidUrl } from "./utils";

// IMPORTANT: set these in your environment (server-side)
// SUPABASE_URL and SUPABASE_ANON_KEY are required to enable server-side Supabase functionality.
// If you prefer to only use the public client in the browser, set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY
// and adapt your code accordingly. Keep secrets out of your public env.
const supabaseUrl = import.meta.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.SUPABASE_ANON_KEY;

// Guarded client creation: returns `null` if env is missing/invalid so calling code can fall back safely.
export const supabase =
  isValidUrl(supabaseUrl) && typeof supabaseAnonKey === 'string' && supabaseAnonKey.length > 0
    ? createClient<Database>(supabaseUrl, supabaseAnonKey)
    : null;

// Usage notes:
// - Fill `src/database.types.ts` with your DB types and export `Database` so the client is strongly typed.
// - Do NOT commit real secret keys. Use a `.env` file locally and set env vars in your deployment platform.
