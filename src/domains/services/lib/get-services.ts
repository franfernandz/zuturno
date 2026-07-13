import { createClient } from "@/infra/supabase/server";
import type { Service } from "@/domains/services/types";

export async function getServicesByCommerce(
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

export async function getServiceById(
  serviceId: string,
): Promise<Service | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("services")
    .select("*")
    .eq("id", serviceId)
    .maybeSingle();

  return data;
}
