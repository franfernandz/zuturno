"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function saveProfessional(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const professionalId = formData.get("professional_id") as string;
  const commerceId = formData.get("commerce_id") as string;
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const category = formData.get("category") as string;

  const serviceIdsRaw = formData.getAll("service_ids") as string[];

  if (!name || name.trim().length === 0) {
    return { error: "El nombre del profesional es obligatorio" };
  }

  const { data: commerce } = await supabase
    .from("commerces")
    .select("id")
    .eq("id", commerceId)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) {
    return { error: "Comercio no encontrado" };
  }

  const payload: Record<string, unknown> = {
    name: name.trim(),
    email: email?.trim() || null,
    phone: phone?.trim() || null,
    category: category?.trim() || null,
  };

  if (professionalId) {
    const { data: existing } = await supabase
      .from("professionals")
      .select("id, commerce_id")
      .eq("id", professionalId)
      .maybeSingle();

    if (!existing || existing.commerce_id !== commerceId) {
      return { error: "Profesional no encontrado" };
    }

    const { error } = await supabase
      .from("professionals")
      .update(payload)
      .eq("id", professionalId);

    if (error) {
      logger.error("Professional update failed", { error: error.message });
      return { error: error.message };
    }

    await supabase
      .from("professional_services")
      .delete()
      .eq("professional_id", professionalId);

    if (serviceIdsRaw.length > 0) {
      const { error: assignError } = await supabase
        .from("professional_services")
        .insert(
          serviceIdsRaw.map((serviceId) => ({
            professional_id: professionalId,
            service_id: serviceId,
          })),
        );

      if (assignError) {
        logger.error("Service assignment sync failed", {
          error: assignError.message,
        });
        return { error: assignError.message };
      }
    }

    logger.info("Professional updated", { professionalId });
  } else {
    payload.commerce_id = commerceId;

    const { data: inserted, error } = await supabase
      .from("professionals")
      .insert(payload)
      .select("id")
      .single();

    if (error) {
      logger.error("Professional creation failed", { error: error.message });
      return { error: error.message };
    }

    if (serviceIdsRaw.length > 0) {
      const { error: assignError } = await supabase
        .from("professional_services")
        .insert(
          serviceIdsRaw.map((serviceId) => ({
            professional_id: inserted.id,
            service_id: serviceId,
          })),
        );

      if (assignError) {
        logger.error("Service assignment sync failed", {
          error: assignError.message,
        });
        return { error: assignError.message };
      }
    }

    logger.info("Professional created", { commerceId, name: name.trim() });
  }

  revalidatePath(`/dashboard/commerce/[slug]/professionals`);
  return { error: null };
}
