import { createClient } from '@supabase/supabase-js';
import type { Database } from 'types';
import { isValidUrl } from "./utils.js";

const supabaseUrl = import.meta.env?.PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env?.PUBLIC_SUPABASE_ANON_KEY;

// Guarded client creation: returns `null` if env is missing/invalid so calling code can fall back safely.
export const supabase =
  isValidUrl(supabaseUrl) && typeof supabaseAnonKey === 'string' && supabaseAnonKey.length > 0
    ? createClient<Database>(supabaseUrl!, supabaseAnonKey!)
    : null;
    
export default supabase;
