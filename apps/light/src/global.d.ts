/// <reference types="@solidjs/start/env" />
import type { createSupabaseServerClient } from 'core';

declare global {
  namespace App {
    type SupabaseServerClient = NonNullable<ReturnType<typeof createSupabaseServerClient>>;

    interface RequestEventLocals {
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
