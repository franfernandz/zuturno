"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function deleteService(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const serviceId = formData.get("service_id") as string;

  if (!serviceId) {
    return { error: "El ID del servicio es obligatorio" };
  }

  const { data: service } = await supabase
    .from("services")
    .select("commerce_id")
    .eq("id", serviceId)
    .maybeSingle();

  if (!service) {
    return { error: "Servicio no encontrado" };
  }

  const { data: commerce } = await supabase
    .from("commerces")
    .select("id")
    .eq("id", service.commerce_id)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) {
    return { error: "Servicio no encontrado" };
  }

  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", serviceId);

  if (error) {
    logger.error("Service deletion failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Service deleted", { serviceId });
  revalidatePath(`/dashboard/commerce/[slug]/services`);
  return { error: null };
}
