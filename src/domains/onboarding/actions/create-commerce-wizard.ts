"use server";

import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { generateSlug } from "@/domains/commerce/lib/slug";

export async function createCommerceWizard(
  _prevState: { error: string | null; commerceId: string | null; slug: string | null },
  formData: FormData,
): Promise<{ error: string | null; commerceId: string | null; slug: string | null }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado", commerceId: null, slug: null };

  const name = formData.get("name") as string;

  if (!name || name.trim().length === 0) {
    return { error: "El nombre del comercio es obligatorio", commerceId: null, slug: null };
  }

  const slug = await generateSlug(name);

  const { data, error } = await supabase
    .from("commerces")
    .insert({ owner_user_id: user.id, name: name.trim(), slug })
    .select("id, slug")
    .single();

  if (error) {
    logger.error("Commerce creation failed", { error: error.message });
    return { error: error.message, commerceId: null, slug: null };
  }

  logger.info("Commerce created via wizard", { slug: data.slug });
  return { error: null, commerceId: data.id, slug: data.slug };
}
