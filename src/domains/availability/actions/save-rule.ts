"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function saveRule(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const professionalId = formData.get("professional_id") as string;
  const dayOfWeek = parseInt(formData.get("day_of_week") as string, 10);
  const startTime = formData.get("start_time") as string;
  const endTime = formData.get("end_time") as string;

  if (isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
    return { error: "Día de la semana inválido" };
  }

  if (!startTime || !endTime) {
    return { error: "La hora de inicio y fin son obligatorias" };
  }

  if (startTime >= endTime) {
    return { error: "La hora de fin debe ser posterior a la de inicio" };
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

  const { error } = await supabase.from("availability_rules").insert({
    professional_id: professionalId,
    day_of_week: dayOfWeek,
    start_time: startTime,
    end_time: endTime,
  });

  if (error) {
    logger.error("Rule creation failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Availability rule created", {
    professionalId,
    dayOfWeek,
    startTime,
    endTime,
  });

  revalidatePath(`/dashboard/commerce/[slug]/availability`);
  return { error: null };
}
