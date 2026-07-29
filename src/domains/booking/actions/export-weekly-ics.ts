"use server";

import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { getBookingsByDateRange } from "@/domains/booking/lib/get-bookings";
import type { BookingWithRelations } from "@/domains/booking/types";

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function icsStatus(bookingStatus: string): string {
  switch (bookingStatus) {
    case "confirmed":
      return "CONFIRMED";
    case "cancelled":
      return "CANCELLED";
    case "pending":
      return "TENTATIVE";
    default:
      return "CONFIRMED";
  }
}

function generateIcs(
  bookings: BookingWithRelations[],
  commerceName: string,
): string {
  const lines: string[] = [];

  lines.push("BEGIN:VCALENDAR");
  lines.push("VERSION:2.0");
  lines.push("PRODID:-//Zuturno//ES");
  lines.push("CALSCALE:GREGORIAN");
  lines.push("METHOD:PUBLISH");

  for (const booking of bookings) {
    const start = new Date(booking.start_datetime);
    const end = new Date(booking.end_datetime);

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${booking.id}@zuturno`);
    lines.push(`DTSTART:${formatIcsDate(start)}`);
    lines.push(`DTEND:${formatIcsDate(end)}`);
    lines.push(`SUMMARY:${escapeIcsText(`${booking.service.name} - ${booking.customer.name}`)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(
      [
        `Profesional: ${booking.professional.name}`,
        `Cliente: ${booking.customer.name}`,
        `Email: ${booking.customer.email ?? ""}`,
        `Teléfono: ${booking.customer.phone ?? ""}`,
        `Estado: ${booking.status}`,
      ].join("\\n"),
    )}`);
    lines.push(`LOCATION:${escapeIcsText(commerceName)}`);
    lines.push(`STATUS:${icsStatus(booking.status)}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  return lines.join("\r\n");
}

export async function exportWeeklyIcs(
  _prevState: { error: string | null; icsContent: string | null },
  formData: FormData,
) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado", icsContent: null };

  const commerceId = formData.get("commerce_id") as string;
  const startDate = formData.get("start_date") as string;
  const endDate = formData.get("end_date") as string;

  if (!commerceId || !startDate || !endDate) {
    return { error: "Campos obligatorios faltantes", icsContent: null };
  }

  const { data: commerce } = await supabase
    .from("commerces")
    .select("name")
    .eq("id", commerceId)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) return { error: "Comercio no encontrado", icsContent: null };

  const bookings = await getBookingsByDateRange(
    commerceId,
    new Date(startDate),
    new Date(endDate),
  );

  const icsContent = generateIcs(bookings, commerce.name);

  logger.info("Weekly ICS exported", { commerceId, bookingCount: bookings.length });

  return { error: null, icsContent };
}
