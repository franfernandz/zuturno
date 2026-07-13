"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { requireCommerceByOwner } from "@/domains/commerce/lib/get-commerce";

export async function updateContact(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();
  const commerce = await requireCommerceByOwner();

  const { error } = await supabase
    .from("commerces")
    .update({
      contact_email: (formData.get("contact_email") as string) || null,
      contact_phone: (formData.get("contact_phone") as string) || null,
      website: (formData.get("website") as string) || null,
    })
    .eq("id", commerce.id);

  if (error) {
    logger.error("Contact update failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Contact updated", { commerce: commerce.id });
  revalidatePath(`/dashboard/commerce/${commerce.slug}/settings`);
  return { error: null };
}
