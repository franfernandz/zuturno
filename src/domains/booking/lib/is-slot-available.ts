import { createClient } from "@/infra/supabase/server";

export async function isSlotAvailable(
  professionalId: string,
  startDatetime: string,
  endDatetime: string,
  excludeBookingId?: string,
): Promise<boolean> {
  const supabase = await createClient();

  let query = supabase
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("professional_id", professionalId)
    .not("status", "eq", "cancelled")
    .lt("start_datetime", endDatetime)
    .gt("end_datetime", startDatetime);

  if (excludeBookingId) {
    query = query.neq("id", excludeBookingId);
  }

  const { count } = await query;

  return (count ?? 0) === 0;
}
