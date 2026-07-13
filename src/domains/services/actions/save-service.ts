"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function saveService(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const serviceId = formData.get("service_id") as string;
  const commerceId = formData.get("commerce_id") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const durationMinutes = parseInt(
    formData.get("duration_minutes") as string,
    10,
  );
  const bufferBefore = parseInt(
    (formData.get("buffer_before_minutes") as string) || "0",
    10,
  );
  const bufferAfter = parseInt(
    (formData.get("buffer_after_minutes") as string) || "0",
    10,
  );
  const priceRaw = formData.get("price") as string;

  if (!name || name.trim().length === 0) {
    return { error: "El nombre del servicio es obligatorio" };
  }

  if (!durationMinutes || durationMinutes < 1) {
    return { error: "La duración debe ser al menos 1 minuto" };
  }

  if (bufferBefore < 0 || bufferAfter < 0) {
    return { error: "Los márgenes no pueden ser negativos" };
  }

  if (priceRaw) {
    const price = parseFloat(priceRaw);
    if (isNaN(price) || price < 0) {
      return { error: "Precio inválido" };
    }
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
    description: description?.trim() || null,
    duration_minutes: durationMinutes,
    buffer_before_minutes: bufferBefore,
    buffer_after_minutes: bufferAfter,
    price: priceRaw ? parseFloat(priceRaw) : null,
  };

  if (serviceId) {
    const { error } = await supabase
      .from("services")
      .update(payload)
      .eq("id", serviceId);

    if (error) {
      logger.error("Service update failed", { error: error.message });
      return { error: error.message };
    }

    logger.info("Service updated", { serviceId });
  } else {
    payload.commerce_id = commerceId;

    const { error } = await supabase.from("services").insert(payload);

    if (error) {
      logger.error("Service creation failed", { error: error.message });
      return { error: error.message };
    }

    logger.info("Service created", { commerceId, name: name.trim() });
  }

  revalidatePath(`/dashboard/commerce/[slug]/services`);
  return { error: null };
}
