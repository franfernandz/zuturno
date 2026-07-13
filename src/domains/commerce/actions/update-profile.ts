"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { requireCommerceByOwner } from "@/domains/commerce/lib/get-commerce";

export async function updateProfile(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();
  const commerce = await requireCommerceByOwner();

  const name = formData.get("name") as string;

  if (!name || name.trim().length === 0) {
    return { error: "El nombre del comercio es obligatorio" };
  }

  const { error } = await supabase
    .from("commerces")
    .update({
      name: name.trim(),
    })
    .eq("id", commerce.id);

  if (error) {
    logger.error("Profile update failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Profile updated", { commerce: commerce.id });
  revalidatePath(`/dashboard/commerce/${commerce.slug}/settings`);
  return { error: null };
}
