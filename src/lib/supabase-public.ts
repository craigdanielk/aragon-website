import { createClient } from "@supabase/supabase-js";

// Public by design: this key only ever has anonymous rights. The environment
// can point the site at another database (local tests, previews).
const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://wwimngjmnuuitowujnif.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_htgX411WISV2i6fzvRw9-w_V-q9Nn4H";

/** Public/anon Supabase client for reading workflow stats */
export function getPublicSupabaseClient() {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
