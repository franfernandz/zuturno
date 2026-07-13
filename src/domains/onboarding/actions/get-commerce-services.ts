"use server";

import { createClient } from "@/infra/supabase/server";
import type { Service } from "@/domains/services/types";

export async function getCommerceServices(
  commerceId: string,
): Promise<Service[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("services")
    .select("*")
    .eq("commerce_id", commerceId)
    .order("created_at", { ascending: true });

  return data ?? [];
}
