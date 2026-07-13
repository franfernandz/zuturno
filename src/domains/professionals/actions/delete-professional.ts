"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function deleteProfessional(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const professionalId = formData.get("professional_id") as string;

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

  const { error } = await supabase
    .from("professionals")
    .delete()
    .eq("id", professionalId);

  if (error) {
    logger.error("Professional deletion failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Professional deleted", { professionalId });

  revalidatePath(`/dashboard/commerce/[slug]/professionals`);
  return { error: null };
}
