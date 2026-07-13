"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { dispatchNotification } from "@/domains/notifications/lib/dispatch";

export async function cancelBooking(
  _prevState: { error: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado" };

  const bookingId = formData.get("booking_id") as string;

  const { data: booking } = await supabase
    .from("bookings")
    .select("commerce_id")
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

  const { data: current } = await supabase
    .from("bookings")
    .select("status")
    .eq("id", bookingId)
    .maybeSingle();

  if (!current) return { error: "Reserva no encontrada" };
  if (current.status === "cancelled" || current.status === "completed") {
    return { error: `No se puede cancelar una reserva con estado "${current.status}"` };
  }

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId);

  if (error) {
    logger.error("Booking cancellation failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Booking cancelled", { bookingId });

  dispatchNotification(bookingId, "cancellation").catch((err) =>
    logger.warn("Cancellation notification failed", {
      bookingId,
      error: err instanceof Error ? err.message : "Unknown",
    }),
  );

  revalidatePath(`/dashboard/commerce/[slug]/bookings`);
  revalidatePath(`/dashboard/commerce/[slug]/calendar`);
  return { error: null };
}

export async function cancelBookingForm(formData: FormData): Promise<void> {
  await cancelBooking({ error: null }, formData);
}
