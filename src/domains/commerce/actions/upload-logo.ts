"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { requireCommerceByOwner } from "@/domains/commerce/lib/get-commerce";

export async function uploadLogo(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();
  let commerce;
  try {
    commerce = await requireCommerceByOwner();
  } catch {
    return { error: "Comercio no encontrado" };
  }

  const file = formData.get("logo_file") as File | null;

  if (!file || file.size === 0) {
    return { error: "Debes seleccionar una imagen" };
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    return { error: "Formato no soportado. Usa PNG, JPEG, WebP o GIF" };
  }

  if (file.size > 2 * 1024 * 1024) {
    return { error: "La imagen no debe superar los 2 MB" };
  }

  const ext = file.name.split(".").pop() ?? "png";
  const filePath = `${commerce.id}/logo.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("logos")
    .upload(filePath, file, { upsert: true });

  if (uploadError) {
    logger.error("Logo upload failed", { error: uploadError.message });
    return { error: uploadError.message };
  }

  const { data: urlData } = supabase.storage.from("logos").getPublicUrl(filePath);
  const logoUrl = urlData.publicUrl;

  const { error: dbError } = await supabase
    .from("commerces")
    .update({ logo_url: logoUrl })
    .eq("id", commerce.id);

  if (dbError) {
    logger.error("Logo URL update failed", { error: dbError.message });
    return { error: dbError.message };
  }

  logger.info("Logo uploaded", { commerce: commerce.id, filePath });
  revalidatePath(`/dashboard/commerce/${commerce.slug}/settings`);
  return { error: null };
}
