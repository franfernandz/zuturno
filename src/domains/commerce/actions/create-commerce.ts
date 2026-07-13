"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { generateSlug } from "@/domains/commerce/lib/slug";

export async function createCommerce(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const name = formData.get("name") as string;

  if (!name || name.trim().length === 0) {
    return { error: "El nombre del comercio es obligatorio" };
  }

  const slug = await generateSlug(name);

  const { error } = await supabase.from("commerces").insert({
    owner_user_id: user.id,
    name: name.trim(),
    slug,
  });

  if (error) {
    logger.error("Commerce creation failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Commerce created", { slug });
  redirect(`/dashboard/commerce/${slug}/settings`);
}
