"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function publicCancelBooking(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const bookingId = formData.get("booking_id") as string;
  if (!bookingId) return { error: "Reserva no especificada" };

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, status")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) return { error: "Reserva no encontrada" };
  if (booking.status === "cancelled") return { error: "La reserva ya está cancelada" };
  if (booking.status === "completed") return { error: "No se puede cancelar una reserva completada" };

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId);

  if (error) {
    logger.error("Public cancel failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Booking publicly cancelled", { bookingId });
  revalidatePath(`/[slug]/book/[id]`);
  return { error: null };
}
