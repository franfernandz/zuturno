"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { requireCommerceByOwner } from "@/domains/commerce/lib/get-commerce";

function parseCoord(value: string): number | null {
  if (!value) return null;
  const parsed = parseFloat(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export async function updateLocation(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();
  const commerce = await requireCommerceByOwner();

  const latitude = parseCoord(formData.get("latitude") as string);
  const longitude = parseCoord(formData.get("longitude") as string);

  const { error } = await supabase
    .from("commerces")
    .update({
      address: (formData.get("address") as string) || null,
      city: (formData.get("city") as string) || null,
      state: (formData.get("state") as string) || null,
      postal_code: (formData.get("postal_code") as string) || null,
      country: (formData.get("country") as string) || null,
      latitude,
      longitude,
    })
    .eq("id", commerce.id);

  if (error) {
    logger.error("Location update failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Location updated", { commerce: commerce.id });
  revalidatePath(`/dashboard/commerce/${commerce.slug}/settings`);
  return { error: null };
}
