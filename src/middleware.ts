import { createServerClient } from "@supabase/ssr/dist/main/createServerClient";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

type CookieUpdate = { name: string; value: string; options?: unknown };

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (updates: CookieUpdate[]) => {
        updates.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        updates.forEach(({ name, value, options }) => response.cookies.set(name, value, options as never));
      },
    },
  });
  const auth = supabase.auth as unknown as { getUser: () => Promise<unknown> };
  await auth.getUser();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
