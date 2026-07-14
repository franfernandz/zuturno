"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function publicConfirmBooking(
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
  if (booking.status !== "pending") {
    return { error: "Solo se pueden confirmar reservas pendientes" };
  }

  const { error } = await supabase
    .from("bookings")
    .update({ status: "confirmed" })
    .eq("id", bookingId);

  if (error) {
    logger.error("Public confirm failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Booking publicly confirmed", { bookingId });
  revalidatePath(`/[slug]/book/[id]`);
  return { error: null };
}
