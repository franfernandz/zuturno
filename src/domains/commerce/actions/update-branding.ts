"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { requireCommerceByOwner } from "@/domains/commerce/lib/get-commerce";

export async function updateBranding(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();
  const commerce = await requireCommerceByOwner();

  const { error } = await supabase
    .from("commerces")
    .update({
      logo_url: (formData.get("logo_url") as string) || null,
      brand_color: (formData.get("brand_color") as string) || null,
    })
    .eq("id", commerce.id);

  if (error) {
    logger.error("Branding update failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Branding updated", { commerce: commerce.id });
  revalidatePath(`/dashboard/commerce/${commerce.slug}/settings`);
  return { error: null };
}
