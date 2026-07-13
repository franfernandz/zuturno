import { createClient } from "@/infra/supabase/server";
import { env } from "@/infra/config/env";
import { logger } from "@/infra/logging/logger";
import { sendEmail } from "@/domains/notifications/lib/send-email";
import {
  renderConfirmationEmail,
  renderCancellationEmail,
  renderReminderEmail,
} from "@/domains/notifications/lib/templates";
import type { NotificationType, NotificationTemplateData } from "@/domains/notifications/types";

function subjectFor(type: NotificationType, commerceName: string): string {
  switch (type) {
    case "confirmation":
      return `Cita confirmada en ${commerceName}`;
    case "cancellation":
      return `Cita cancelada en ${commerceName}`;
    case "reminder":
      return `Recordatorio: cita en ${commerceName} mañana`;
  }
}

function renderFor(type: NotificationType, data: NotificationTemplateData): string {
  switch (type) {
    case "confirmation":
      return renderConfirmationEmail(data);
    case "cancellation":
      return renderCancellationEmail(data);
    case "reminder":
      return renderReminderEmail(data);
  }
}

/**
 * Dispatch a notification for a booking.
 *
 * Checks idempotency (notification_log), renders the template, sends the email,
 * and records the result.
 */
export async function dispatchNotification(
  bookingId: string,
  type: NotificationType,
): Promise<void> {
  const supabase = await createClient();

  // 1. Idempotency check
  const { data: existing } = await supabase
    .from("notification_log")
    .select("id")
    .eq("booking_id", bookingId)
    .eq("type", type)
    .maybeSingle();

  if (existing) {
    logger.info("Notification already sent, skipping", { bookingId, type });
    return;
  }

  // 2. Fetch booking with relations
  const { data: booking } = await supabase
    .from("bookings")
    .select("*, customer:customers(name, email, phone), professional:professionals(name), service:services(name, duration_minutes, price), commerce:commerces!inner(name, slug)")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    logger.warn("Booking not found for notification", { bookingId });
    return;
  }

  const customer = booking.customer as { name: string; email: string | null; phone: string | null };
  const professional = booking.professional as { name: string };
  const service = booking.service as { name: string; duration_minutes: number; price: number | null };
  const commerce = booking.commerce as { name: string; slug: string };

  if (!customer.email) {
    logger.warn("Customer has no email, skipping notification", { bookingId });
    return;
  }

  const templateData: NotificationTemplateData = {
    customer_name: customer.name,
    customer_email: customer.email,
    booking_id: booking.id,
    commerce_name: commerce.name,
    commerce_slug: commerce.slug,
    service_name: service.name,
    professional_name: professional.name,
    start_datetime: booking.start_datetime,
    end_datetime: booking.end_datetime,
    app_url: env.app.url,
  };

  const html = renderFor(type, templateData);
  const subject = subjectFor(type, commerce.name);

  // 3. Send email
  try {
    await sendEmail({ to: customer.email, subject, html });
  } catch (err) {
    // 4. Log failure
    await supabase.from("notification_log").insert({
      booking_id: bookingId,
      type,
      recipient_email: customer.email,
      recipient_name: customer.name,
      status: "failed",
      error_message: err instanceof Error ? err.message : "Unknown error",
    });

    logger.error("Notification dispatch failed", {
      bookingId,
      type,
      error: err instanceof Error ? err.message : "Unknown error",
    });

    return;
  }

  // 5. Log success
  const { error: logError } = await supabase.from("notification_log").insert({
    booking_id: bookingId,
    type,
    recipient_email: customer.email,
    recipient_name: customer.name,
    status: "sent",
  });

  if (logError) {
    logger.error("Failed to log notification", { error: logError.message });
  }

  logger.info("Notification dispatched", { bookingId, type, email: customer.email });
}
