import { createClient } from '@supabase/supabase-js';
import browser from 'webextension-polyfill';

const url = (import.meta as any).env?.WXT_PUBLIC_SUPABASE_URL ?? '';
const anonKey = (import.meta as any).env?.WXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
function validUrl(value: string) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
const storage = {
  async getItem(key: string) {
    const values = await browser.storage.local.get(key);
    return typeof values[key] === 'string' ? values[key] : null;
  },
  async setItem(key: string, value: string) {
    await browser.storage.local.set({ [key]: value });
  },
  async removeItem(key: string) {
    await browser.storage.local.remove(key);
  },
};

export const extensionSupabase = validUrl(url) && anonKey
  ? createClient(url, anonKey, {
      auth: {
        storage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;
