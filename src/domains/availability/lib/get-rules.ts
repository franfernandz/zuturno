import { createClient } from "@/infra/supabase/server";
import type { AvailabilityRule, DayOfWeek } from "@/domains/availability/types";

export async function getRulesByProfessional(
  professionalId: string,
): Promise<AvailabilityRule[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("availability_rules")
    .select("*")
    .eq("professional_id", professionalId)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  return data ?? [];
}

export async function getRulesByCommerce(
  commerceId: string,
): Promise<(AvailabilityRule & { professional_name: string })[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("availability_rules")
    .select("*, professionals!inner(name)")
    .eq("professionals.commerce_id", commerceId)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as string,
    professional_id: r.professional_id as string,
    day_of_week: r.day_of_week as DayOfWeek,
    start_time: r.start_time as string,
    end_time: r.end_time as string,
    created_at: r.created_at as string,
    updated_at: r.updated_at as string,
    professional_name: ((r.professionals as Record<string, unknown>)?.name as string) ?? "",
  }));
}
