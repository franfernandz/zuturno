"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { requireCommerceByOwner } from "@/domains/commerce/lib/get-commerce";

export async function updateNotifications(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();
  const commerce = await requireCommerceByOwner();

  const notify_email = formData.get("notify_email") === "on";
  const notify_sms = formData.get("notify_sms") === "on";

  const { error } = await supabase
    .from("commerces")
    .update({
      notify_email,
      notify_sms,
    })
    .eq("id", commerce.id);

  if (error) {
    logger.error("Notifications update failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Notifications updated", { commerce: commerce.id });
  revalidatePath(`/dashboard/commerce/${commerce.slug}/settings`);
  return { error: null };
}
