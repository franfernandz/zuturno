import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/infra/supabase/middleware";

const authRoutes = ["/login", "/signup", "/reset-password", "/update-password"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const { response, user } = await updateSession(request);

  const isAuthPage = authRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  const isDashboardPage = pathname.startsWith("/dashboard");

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (!user && isDashboardPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
