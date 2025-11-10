import { createClient } from '@supabase/supabase-js';
import type { Database } from 'types';
import { isValidUrl } from "./utils.js";

const supabaseUrlImport = import.meta.env?.PUBLIC_SUPABASE_URL;
const supabaseAnonKeyImport = import.meta.env?.PUBLIC_SUPABASE_ANON_KEY;

const supabaseUrlProcess = process.env.PUBLIC_SUPABASE_URL;
const supabaseAnonKeyProcess = process.env.PUBLIC_SUPABASE_ANON_KEY;

const supabaseUrl = typeof supabaseUrlImport === 'string' && supabaseUrlImport.length > 0
  ? supabaseUrlImport
  : typeof supabaseUrlProcess === 'string' && supabaseUrlProcess.length > 0
    ? supabaseUrlProcess
    : undefined;

const supabaseAnonKey = typeof supabaseAnonKeyImport === 'string' && supabaseAnonKeyImport.length > 0
  ? supabaseAnonKeyImport
  : typeof supabaseAnonKeyProcess === 'string' && supabaseAnonKeyProcess.length > 0
    ? supabaseAnonKeyProcess
    : undefined;

// Guarded client creation: returns `null` if env is missing/invalid so calling code can fall back safely.
export const supabase =
  isValidUrl(supabaseUrl) && typeof supabaseAnonKey === 'string' && supabaseAnonKey.length > 0
    ? createClient<Database>(supabaseUrl!, supabaseAnonKey!)
    : null;
    
export default supabase;
