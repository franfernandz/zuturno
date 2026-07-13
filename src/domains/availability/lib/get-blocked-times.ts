import { createClient } from "@/infra/supabase/server";
import type { BlockedTime } from "@/domains/availability/types";

export async function getBlockedTimesByProfessional(
  professionalId: string,
): Promise<BlockedTime[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("blocked_times")
    .select("*")
    .eq("professional_id", professionalId)
    .order("start_datetime", { ascending: true });

  return data ?? [];
}

export async function getBlockedTimesByCommerce(
  commerceId: string,
): Promise<(BlockedTime & { professional_name: string })[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("blocked_times")
    .select("*, professionals!inner(name)")
    .eq("professionals.commerce_id", commerceId)
    .order("start_datetime", { ascending: true });

  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as string,
    professional_id: r.professional_id as string,
    start_datetime: r.start_datetime as string,
    end_datetime: r.end_datetime as string,
    reason: r.reason as string | null,
    created_at: r.created_at as string,
    professional_name: ((r.professionals as Record<string, unknown>)?.name as string) ?? "",
  }));
}

export async function getBlockedTimesByDateRange(
  professionalId: string,
  startDate: Date,
  endDate: Date,
): Promise<BlockedTime[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("blocked_times")
    .select("*")
    .eq("professional_id", professionalId)
    .lt("start_datetime", endDate.toISOString())
    .gt("end_datetime", startDate.toISOString())
    .order("start_datetime", { ascending: true });

  return data ?? [];
}
