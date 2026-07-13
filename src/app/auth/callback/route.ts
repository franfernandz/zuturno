import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      logger.error("Auth callback code exchange failed", {
        error: error.message,
      });
      return NextResponse.redirect(
        `${origin}/login?error=No se pudo verificar el correo electrónico`,
      );
    }
  }

  return NextResponse.redirect(`${origin}${next}`);
}
