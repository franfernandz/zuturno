import type { NotificationTemplateData } from "@/domains/notifications/types";

function h(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("es", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function wrapper(title: string, body: string, commerceName: string): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;">
  <h2 style="color:#1a202c;">${title}</h2>
  ${body}
  <hr style="margin-top:24px;border:none;border-top:1px solid #e2e8f0;" />
  <p style="color:#718096;font-size:12px;">${h(commerceName)}</p>
</body>
</html>`;
}

function bookingDetails(data: NotificationTemplateData): string {
  const start = formatDate(data.start_datetime);
  const time = `${formatTime(data.start_datetime)} — ${formatTime(data.end_datetime)}`;
  const bookingUrl = `${data.app_url}/${data.commerce_slug}/book/${data.booking_id}`;

  return `
  <table style="width:100%;border-collapse:collapse;margin-top:16px;">
    <tr><td style="padding:8px 0;color:#718096;">Servicio</td><td style="padding:8px 0;font-weight:600;">${h(data.service_name)}</td></tr>
    <tr><td style="padding:8px 0;color:#718096;">Profesional</td><td style="padding:8px 0;font-weight:600;">${h(data.professional_name)}</td></tr>
    <tr><td style="padding:8px 0;color:#718096;">Fecha</td><td style="padding:8px 0;font-weight:600;">${start}</td></tr>
    <tr><td style="padding:8px 0;color:#718096;">Hora</td><td style="padding:8px 0;font-weight:600;">${time}</td></tr>
  </table>
  <p style="margin-top:16px;">
    <a href="${bookingUrl}" style="display:inline-block;padding:10px 20px;background-color:#3182ce;color:#fff;text-decoration:none;border-radius:6px;">Ver Reserva</a>
  </p>`;
}

export function renderConfirmationEmail(data: NotificationTemplateData): string {
  return wrapper(
    "¡Tu cita está confirmada!",
    `<p>Hola ${h(data.customer_name)},</p>
     <p>Tu cita en <strong>${h(data.commerce_name)}</strong> ha sido confirmada.</p>${bookingDetails(data)}`,
    data.commerce_name,
  );
}

export function renderCancellationEmail(data: NotificationTemplateData): string {
  return wrapper(
    "Tu cita ha sido cancelada",
    `<p>Hola ${h(data.customer_name)},</p>
     <p>Tu cita en <strong>${h(data.commerce_name)}</strong> ha sido cancelada.</p>${bookingDetails(data)}
     <p>Si deseas reprogramar, visita nuestra página de reservas.</p>`,
    data.commerce_name,
  );
}

export function renderReminderEmail(data: NotificationTemplateData): string {
  return wrapper(
    "Recordatorio: ¡tu cita es mañana!",
    `<p>Hola ${h(data.customer_name)},</p>
     <p>Este es un recordatorio de tu cita en <strong>${h(data.commerce_name)}</strong>.</p>${bookingDetails(data)}`,
    data.commerce_name,
  );
}
