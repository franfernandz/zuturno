"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function deleteRule(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const ruleId = formData.get("rule_id") as string;

  const { data: rule } = await supabase
    .from("availability_rules")
    .select("professional_id")
    .eq("id", ruleId)
    .maybeSingle();

  if (!rule) return { error: "Horario no encontrado" };

  const { data: professional } = await supabase
    .from("professionals")
    .select("commerce_id")
    .eq("id", rule.professional_id)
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
    .from("availability_rules")
    .delete()
    .eq("id", ruleId);

  if (error) {
    logger.error("Rule deletion failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Availability rule deleted", { ruleId });

  revalidatePath(`/dashboard/commerce/[slug]/availability`);
  return { error: null };
}

export async function deleteRuleForm(formData: FormData): Promise<void> {
  await deleteRule({ error: null }, formData);
}
