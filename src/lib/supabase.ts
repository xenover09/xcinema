import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Optional Supabase backend.
 *
 * When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set (Netlify
 * environment variables), the catalog lives in Supabase and the admin panel
 * uses a real email + password login that works in every browser.
 *
 * When they are NOT set, `backendConfigured` is false and the app behaves
 * exactly as before: catalog + admin password in this browser's
 * localStorage. The site therefore never breaks just because the backend
 * is not configured yet.
 *
 * The anon key is safe to expose in the frontend: row-level security in
 * supabase-setup.sql decides what it may do (public read; only the admin
 * email may write). NEVER put the service_role key in the frontend.
 *
 * The client library is loaded lazily (dynamic import) so normal visitors
 * in local mode never download it and the site stays fast.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const backendConfigured = Boolean(url && anonKey);

let clientPromise: Promise<SupabaseClient> | null = null;

export function getSupabase(): Promise<SupabaseClient> {
  if (!backendConfigured) return Promise.reject(new Error('Backend is not configured.'));
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url as string, anonKey as string),
  );
  return clientPromise;
}
