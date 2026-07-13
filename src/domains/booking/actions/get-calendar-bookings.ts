"use server";

import { createClient } from "@/infra/supabase/server";
import type { BookingWithRelations } from "@/domains/booking/types";
import { getBookingsByDateRange } from "@/domains/booking/lib/get-bookings";

export async function getCalendarBookings(
  _prevState: { error: string | null; bookings: BookingWithRelations[] },
  formData: FormData,
) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado", bookings: [] };

  const commerceId = formData.get("commerce_id") as string;
  const startDate = formData.get("start_date") as string;
  const endDate = formData.get("end_date") as string;

  if (!commerceId || !startDate || !endDate) {
    return { error: "Campos obligatorios faltantes", bookings: [] };
  }

  const { data: commerce } = await supabase
    .from("commerces")
    .select("id")
    .eq("id", commerceId)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) return { error: "Comercio no encontrado", bookings: [] };

  const bookings = await getBookingsByDateRange(
    commerceId,
    new Date(startDate),
    new Date(endDate),
  );

  return { error: null, bookings };
}
