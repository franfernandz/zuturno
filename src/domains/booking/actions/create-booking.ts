"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { upsertCustomer } from "@/domains/booking/lib/get-customers";
import { dispatchNotification } from "@/domains/notifications/lib/dispatch";

export async function createBooking(
  _prevState: { error: string | null; bookingId?: string },
  formData: FormData,
) {
  const supabase = await createClient();

  const commerceId = formData.get("commerce_id") as string;
  const professionalId = formData.get("professional_id") as string;
  const serviceId = formData.get("service_id") as string;
  const startDatetime = formData.get("start_datetime") as string;
  const customerName = formData.get("customer_name") as string;
  const customerEmail = formData.get("customer_email") as string;
  const customerPhone = formData.get("customer_phone") as string;
  const notes = formData.get("notes") as string;

  if (!commerceId || !professionalId || !serviceId || !startDatetime) {
    return { error: "Campos obligatorios faltantes", bookingId: undefined };
  }

  const { data: svc } = await supabase
    .from("services")
    .select("duration_minutes")
    .eq("id", serviceId)
    .maybeSingle();

  if (!svc) return { error: "Servicio no encontrado", bookingId: undefined };

  const startDate = new Date(startDatetime);
  const endDate = new Date(startDate.getTime() + svc.duration_minutes * 60000);
  const startDatetimeISO = startDate.toISOString();
  const endDatetime = endDate.toISOString();

  const now = new Date();
  if (startDate < new Date(now.getTime() - 60000)) {
    return { error: "La cita debe ser en el futuro", bookingId: undefined };
  }

  if (startDate >= endDate) {
    return { error: "La hora de fin debe ser posterior a la de inicio", bookingId: undefined };
  }

  if (!customerName || customerName.trim().length === 0) {
    return { error: "El nombre del cliente es obligatorio", bookingId: undefined };
  }

  if (!customerEmail || customerEmail.trim().length === 0) {
    return { error: "El correo electrónico es obligatorio", bookingId: undefined };
  }

  const { data: commerce } = await supabase
    .from("commerces")
    .select("id, owner_user_id")
    .eq("id", commerceId)
    .maybeSingle();

  if (!commerce) {
    return { error: "Comercio no encontrado", bookingId: undefined };
  }

  const { data: professional } = await supabase
    .from("professionals")
    .select("id, active")
    .eq("id", professionalId)
    .eq("commerce_id", commerceId)
    .eq("active", true)
    .maybeSingle();

  if (!professional) {
    return { error: "Profesional no encontrado o inactivo", bookingId: undefined };
  }

  const { data: service } = await supabase
    .from("services")
    .select("id, active")
    .eq("id", serviceId)
    .eq("commerce_id", commerceId)
    .eq("active", true)
    .maybeSingle();

  if (!service) {
    return { error: "Servicio no encontrado o inactivo", bookingId: undefined };
  }

  const { data: assignment } = await supabase
    .from("professional_services")
    .select("professional_id, service_id")
    .eq("professional_id", professionalId)
    .eq("service_id", serviceId)
    .maybeSingle();

  if (!assignment) {
    return { error: "El profesional no está asignado a este servicio", bookingId: undefined };
  }

  let customer;
  try {
    customer = await upsertCustomer(
      commerceId,
      customerName.trim(),
      customerEmail.trim(),
      customerPhone?.trim() || null,
    );
  } catch {
    return { error: "Error al crear o encontrar el cliente", bookingId: undefined };
  }

  const { data: rpcResult, error: rpcError } = await supabase.rpc("insert_booking", {
    p_commerce_id: commerceId,
    p_customer_id: customer.id,
    p_professional_id: professionalId,
    p_service_id: serviceId,
    p_start_datetime: startDatetimeISO,
    p_end_datetime: endDatetime,
    p_notes: notes?.trim() || null,
  });

  if (rpcError) {
    logger.error("Booking creation failed", { error: rpcError.message });
    return { error: rpcError.message, bookingId: undefined };
  }

  const result = rpcResult as { ok: boolean; booking_id?: string; error?: string };

  if (!result.ok) {
    return { error: result.error ?? "Error al crear la reserva", bookingId: undefined };
  }

  logger.info("Booking created", {
    bookingId: result.booking_id,
    commerceId,
    professionalId,
  });

  dispatchNotification(result.booking_id!, "confirmation").catch((err) =>
    logger.warn("Confirmation notification failed", {
      bookingId: result.booking_id,
      error: err instanceof Error ? err.message : "Unknown",
    }),
  );

  revalidatePath(`/dashboard/commerce/[slug]/bookings`);
  revalidatePath(`/dashboard/commerce/[slug]/calendar`);
  return { error: null, bookingId: result.booking_id };
}
