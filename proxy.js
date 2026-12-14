import { hideCompanionFromPublic } from "@/lib/virtus-admin-identity.mjs";
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function proxy(request) {
  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { user }, error } = await supabase.auth.getUser();

  if (hideCompanionFromPublic(request.nextUrl.pathname, error ? null : user)) {
    const privatePage = NextResponse.redirect(new URL("/", request.url));
    privatePage.headers.set("Cache-Control", "private, no-store");
    privatePage.headers.set("X-Robots-Tag", "noindex");
    for (const cookie of response.cookies.getAll()) privatePage.cookies.set(cookie);
    return privatePage;
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|txt|xml|woff|woff2|ttf|eot)$).*)",
  ],
};