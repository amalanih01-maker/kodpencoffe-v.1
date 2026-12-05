import { createClient, SupabaseClient } from '@supabase/supabase-js';

const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (clientInstance) return clientInstance;

  // 1. Check environment variables
  if (envUrl && envKey) {
    clientInstance = createClient(envUrl, envKey);
    return clientInstance;
  }

  // 2. Check localStorage in browser
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('KODPEN_SB_CONFIG') || localStorage.getItem('NUSANTARA_SB_CONFIG');
    if (saved) {
      try {
        const { url, key } = JSON.parse(saved);
        if (url && key) {
          clientInstance = createClient(url, key);
          return clientInstance;
        }
      } catch (e) {
        console.error('Failed to parse Supabase config:', e);
      }
    }
  }

  return null;
}

export function setSupabaseConfig(url: string, key: string): SupabaseClient {
  clientInstance = createClient(url, key);
  if (typeof window !== 'undefined') {
    localStorage.setItem('KODPEN_SB_CONFIG', JSON.stringify({ url, key }));
    localStorage.setItem('NUSANTARA_SB_CONFIG', JSON.stringify({ url, key }));
  }
  return clientInstance;
}

export function getSupabaseConfigInfo(): { url: string; key: string; fromEnv: boolean } | null {
  if (envUrl && envKey) {
    return { url: envUrl, key: envKey, fromEnv: true };
  }
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('KODPEN_SB_CONFIG') || localStorage.getItem('NUSANTARA_SB_CONFIG');
    if (saved) {
      try {
        const { url, key } = JSON.parse(saved);
        if (url && key) {
          return { url, key, fromEnv: false };
        }
      } catch (e) {}
    }
  }
  return null;
}

export function clearSupabaseConfig(): void {
  clientInstance = null;
  if (typeof window !== 'undefined') {
    localStorage.removeItem('KODPEN_SB_CONFIG');
    localStorage.removeItem('NUSANTARA_SB_CONFIG');
  }
}
