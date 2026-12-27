import { createServerClient } from "@supabase/ssr/dist/main/createServerClient";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const nextPath = request.nextUrl.searchParams.get("next") ?? "/";
  const redirectPath = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
  const target = new URL(redirectPath, request.url);
  if (target.origin !== request.nextUrl.origin) return NextResponse.redirect(new URL("/", request.url));

  if (code) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return NextResponse.redirect(new URL("/?auth=not-configured", request.url));
    const cookieStore = await cookies();
    const supabase = createServerClient<Database>(url, key, {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (values: { name: string; value: string; options?: Parameters<typeof cookieStore.set>[2] }[]) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    });
    const auth = supabase.auth as unknown as { exchangeCodeForSession: (value: string) => Promise<{ error: Error | null }> };
    const { error } = await auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL("/?auth=failed", request.url));
  }
  return NextResponse.redirect(target);
}
