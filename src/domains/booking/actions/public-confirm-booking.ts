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
  const commerceId = formData.get("commerce_id") as string;
  if (!bookingId || !commerceId) return { error: "Campos obligatorios faltantes" };

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, status, commerce_id")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) return { error: "Reserva no encontrada" };
  if (booking.commerce_id !== commerceId) return { error: "Reserva no encontrada" };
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
  revalidatePath(`/[slug]/book/confirm/[id]`);
  return { error: null };
}
