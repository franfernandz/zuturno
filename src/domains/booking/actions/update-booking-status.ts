"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { BOOKING_STATUSES } from "@/domains/booking/types";
import type { BookingStatus } from "@/domains/booking/types";

export async function updateBookingStatus(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const bookingId = formData.get("booking_id") as string;
  const newStatus = formData.get("status") as BookingStatus;

  if (!BOOKING_STATUSES.includes(newStatus)) {
    return { error: "Estado inválido" };
  }

  const { data: booking } = await supabase
    .from("bookings")
    .select("commerce_id, status")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) return { error: "Reserva no encontrada" };

  const { data: commerce } = await supabase
    .from("commerces")
    .select("id")
    .eq("id", booking.commerce_id)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) return { error: "Comercio no encontrado" };

  const validTransitions: Record<string, BookingStatus[]> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["in_progress", "cancelled"],
    in_progress: ["completed", "cancelled"],
    completed: [],
    cancelled: [],
  };

  const allowed = validTransitions[booking.status];
  if (!allowed?.includes(newStatus)) {
    return {
      error: `No se puede pasar de "${booking.status}" a "${newStatus}"`,
    };
  }

  const { error } = await supabase
    .from("bookings")
    .update({ status: newStatus })
    .eq("id", bookingId);

  if (error) {
    logger.error("Booking status update failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Booking status updated", { bookingId, newStatus });

  revalidatePath(`/dashboard/commerce/[slug]/bookings`);
  revalidatePath(`/dashboard/commerce/[slug]/calendar`);
  return { error: null };
}
