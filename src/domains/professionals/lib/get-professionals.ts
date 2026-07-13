import { createClient } from "@/infra/supabase/server";
import type { Professional, ProfessionalWithServiceIds } from "@/domains/professionals/types";

export async function getProfessionalsByCommerce(
  commerceId: string,
): Promise<ProfessionalWithServiceIds[]> {
  const supabase = await createClient();

  const { data: professionals } = await supabase
    .from("professionals")
    .select("*")
    .eq("commerce_id", commerceId)
    .order("created_at", { ascending: true });

  if (!professionals || professionals.length === 0) return [];

  const { data: assignments } = await supabase
    .from("professional_services")
    .select("professional_id, service_id")
    .in(
      "professional_id",
      professionals.map((p) => p.id),
    );

  const map = new Map<string, string[]>();
  for (const row of assignments ?? []) {
    const ids = map.get(row.professional_id) ?? [];
    ids.push(row.service_id);
    map.set(row.professional_id, ids);
  }

  return professionals.map((p) => ({
    ...p,
    service_ids: map.get(p.id) ?? [],
  }));
}

export async function getProfessionalById(
  professionalId: string,
): Promise<Professional | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("professionals")
    .select("*")
    .eq("id", professionalId)
    .maybeSingle();

  return data;
}
