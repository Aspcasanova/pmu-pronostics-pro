"use client";

import { createBrowserClient } from "@supabase/ssr/dist/main/createBrowserClient";
import type { Database } from "@/types/database";

export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase n’est pas configuré pour cette application.");
  return createBrowserClient<Database>(url, key);
}
