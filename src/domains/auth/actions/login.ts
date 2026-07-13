"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function login(
  _prevState: { error: string | null },
  formData: FormData,
) {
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
  redirect("/dashboard");
}
