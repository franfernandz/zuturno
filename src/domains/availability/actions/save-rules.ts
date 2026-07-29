"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function saveRules(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const professionalId = formData.get("professional_id") as string;
  const days = formData.getAll("days").map((d) => parseInt(d as string, 10));
  const startTime = formData.get("start_time") as string;
  const endTime = formData.get("end_time") as string;

  if (!professionalId) {
    return { error: "Seleccioná un profesional" };
  }

  if (days.length === 0 || days.some((d) => isNaN(d) || d < 0 || d > 6)) {
    return { error: "Seleccioná al menos un día válido" };
  }

  if (!startTime || !endTime) {
    return { error: "Las horas de inicio y fin son obligatorias" };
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

  const rows = days.map((dayOfWeek) => ({
    professional_id: professionalId,
    day_of_week: dayOfWeek,
    start_time: startTime,
    end_time: endTime,
  }));

  const { error } = await supabase.from("availability_rules").insert(rows);

  if (error) {
    logger.error("Rules creation failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Availability rules created", {
    professionalId,
    days,
    startTime,
    endTime,
  });

  revalidatePath(`/dashboard/commerce/[slug]/availability`);
  return { error: null };
}
