import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

declare global {
  interface ImportMetaEnv {
    // TODO : Comment out the ones you don't use
    readonly SUPABASE_URL: string
    readonly SUPABASE_ANON_KEY: string

    readonly PUBLIC_SUPABASE_URL: string
    readonly PUBLIC_SUPABASE_ANON_KEY: string

    // Billing provider selection and Polar integration
    readonly BILLING_PROVIDER?: 'none' | 'polar'
    readonly SUCCESS_URL?: string
    readonly RETURN_URL?: string
    readonly PORTAL_URL?: string

    readonly POLAR_ACCESS_TOKEN?: string
    readonly POLAR_WEBHOOK_SECRET?: string
    readonly POLAR_SERVER?: 'production' | 'sandbox'

    // Server-only middleware route policy
    readonly ADDITIONAL_PROTECTED_ROUTES?: string
    readonly ADDITIONAL_ADMIN_ROUTES?: string
    readonly ADDITIONAL_MAINTENANCE_BLOCKED_ROUTES?: string
    readonly MAINTENANCE_LEVEL?: '0' | '1' | '2'
    readonly ADMIN_WHITELIST?: string

    // Optional Rybbit integration
    readonly PUBLIC_RYBBIT_URL?: string
    readonly PUBLIC_RYBBIT_SITE_ID?: string

    // Optional external API server
    readonly API_BASE?: string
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
