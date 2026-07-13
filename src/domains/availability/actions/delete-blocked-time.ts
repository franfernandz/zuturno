"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function deleteBlockedTime(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const blockedTimeId = formData.get("blocked_time_id") as string;

  const { data: blocked } = await supabase
    .from("blocked_times")
    .select("professional_id")
    .eq("id", blockedTimeId)
    .maybeSingle();

  if (!blocked) return { error: "Bloque de tiempo no encontrado" };

  const { data: professional } = await supabase
    .from("professionals")
    .select("commerce_id")
    .eq("id", blocked.professional_id)
    .maybeSingle();

  if (!professional) return { error: "Profesional no encontrado" };

  const { data: commerce } = await supabase
    .from("commerces")
    .select("id")
    .eq("id", professional.commerce_id)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) return { error: "Comercio no encontrado" };

  const { error } = await supabase
    .from("blocked_times")
    .delete()
    .eq("id", blockedTimeId);

  if (error) {
    logger.error("Blocked time deletion failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Blocked time deleted", { blockedTimeId });

  revalidatePath(`/dashboard/commerce/[slug]/availability`);
  return { error: null };
}

export async function deleteBlockedTimeForm(formData: FormData): Promise<void> {
  await deleteBlockedTime({ error: null }, formData);
}
