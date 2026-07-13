"use server";

import { createClient } from "@/infra/supabase/server";
import { env } from "@/infra/config/env";
import { logger } from "@/infra/logging/logger";

export async function requestPasswordReset(
  _prevState: { error: string | null; success: boolean },
  formData: FormData,
) {
  const supabase = await createClient();

  const email = formData.get("email") as string;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${env.app.url}/auth/callback?next=/update-password`,
  });

  if (error) {
    logger.error("Password reset request failed", {
      email,
      error: error.message,
    });
    return { error: error.message, success: false };
  }

  logger.info("Password reset email sent", { email });
  return { error: null, success: true };
}

export async function updatePassword(
  _prevState: { error: string | null; success: boolean },
  formData: FormData,
) {
  const supabase = await createClient();

  const password = formData.get("password") as string;

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    logger.error("Password update failed", { error: error.message });
    return { error: error.message, success: false };
  }

  logger.info("Password updated successfully");
  return { error: null, success: true };
}
