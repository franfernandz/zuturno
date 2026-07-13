"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function saveBlockedTime(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const professionalId = formData.get("professional_id") as string;
  const startDatetime = formData.get("start_datetime") as string;
  const endDatetime = formData.get("end_datetime") as string;
  const reason = formData.get("reason") as string;

  if (!startDatetime || !endDatetime) {
    return { error: "La fecha/hora de inicio y fin son obligatorias" };
  }

  if (new Date(startDatetime) >= new Date(endDatetime)) {
    return { error: "La fecha/hora de fin debe ser posterior a la de inicio" };
  }

  const { data: professional } = await supabase
    .from("professionals")
    .select("commerce_id")
    .eq("id", professionalId)
    .maybeSingle();

  if (!professional) return { error: "Profesional no encontrado" };

  const { data: commerce } = await supabase
    .from("commerces")
    .select("id")
    .eq("id", professional.commerce_id)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) return { error: "Comercio no encontrado" };

  const { error } = await supabase.from("blocked_times").insert({
    professional_id: professionalId,
    start_datetime: startDatetime,
    end_datetime: endDatetime,
    reason: reason?.trim() || null,
  });

  if (error) {
    logger.error("Blocked time creation failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Blocked time created", {
    professionalId,
    startDatetime,
    endDatetime,
  });

  revalidatePath(`/dashboard/commerce/[slug]/availability`);
  return { error: null };
}
