"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";

export async function deleteBooking(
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

  if (booking.status !== "cancelled") {
    return { error: "Solo se pueden eliminar reservas canceladas" };
  }

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId);

  if (error) {
    logger.error("Booking deletion failed", { error: error.message });
    return { error: error.message };
  }

  logger.info("Booking deleted", { bookingId });

  revalidatePath(`/dashboard/commerce/[slug]/bookings`);
  revalidatePath(`/dashboard/commerce/[slug]/calendar`);
  return { error: null };
}
