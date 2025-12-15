import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

declare global {
  interface ImportMetaEnv {
    // TODO : Comment out the ones you don't use
    readonly SUPABASE_URL: string
    readonly SUPABASE_ANON_KEY: string

    readonly PUBLIC_SUPABASE_URL: string
    readonly PUBLIC_SUPABASE_ANON_KEY: string

    // Optional Rybbit integration
    readonly PUBLIC_RYBBIT_URL?: string
    readonly PUBLIC_RYBBIT_SITE_ID?: string
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv
  }

  namespace App {
    type SupabaseServerClient = SupabaseClient<Database>;

    interface Locals {
      // sb_user represents the supabase users table from the protected auth schema
      // You can create your own user table in the public schema to expand it
      sb_user: {
        id: string;
        email: string;
        name?: string;
        emailConfirmedAt: string;
        lastSignInAt: string;
        createdAt: string;
        updatedAt: string;
      } | null;
      isAdmin: boolean;
      supabase: SupabaseServerClient | null;
    }
  }
}

export {};
