"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function logout() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    logger.error("Logout failed", { error: error.message });
  }

  redirect("/login");
}
