"use server";

import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

type LoginState = { error: string | null; success?: boolean };

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    logger.error("Login failed", { email, error: error.message });
    return { error: error.message };
  }

  logger.info("Login success", { email });
  return { error: null, success: true };
}
