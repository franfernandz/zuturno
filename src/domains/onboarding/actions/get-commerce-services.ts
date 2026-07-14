"use server";

import { createClient } from "@/infra/supabase/server";
import type { Service } from "@/domains/services/types";

export async function getCommerceServices(
  commerceId: string,
): Promise<Service[]> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: commerce } = await supabase
    .from("commerces")
    .select("owner_user_id")
    .eq("id", commerceId)
    .single();

  if (!commerce || commerce.owner_user_id !== user.id) return [];

  const { data } = await supabase
    .from("services")
    .select("*")
    .eq("commerce_id", commerceId)
    .order("created_at", { ascending: true });

  return data ?? [];
}
