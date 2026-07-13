export const NOTIFICATION_TYPES = [
  "confirmation",
  "reminder",
  "cancellation",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type NotificationLog = {
  id: string;
  booking_id: string;
  type: NotificationType;
  recipient_email: string;
  recipient_name: string;
  status: "sent" | "failed";
  error_message: string | null;
  sent_at: string;
};

export type NotificationTemplateData = {
  customer_name: string;
  customer_email: string | null;
  commerce_name: string;
  commerce_slug: string;
  booking_id: string;
  service_name: string;
  professional_name: string;
  start_datetime: string;
  end_datetime: string;
  app_url: string;
};
