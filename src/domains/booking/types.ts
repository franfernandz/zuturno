export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type Customer = {
  id: string;
  commerce_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
};

export type Booking = {
  id: string;
  commerce_id: string;
  customer_id: string;
  professional_id: string;
  service_id: string;
  start_datetime: string;
  end_datetime: string;
  status: BookingStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type BookingWithRelations = Booking & {
  customer: Pick<Customer, "name" | "email" | "phone">;
  professional: { name: string };
  service: { name: string; duration_minutes: number; price: number | null };
};

export type BookingInput = {
  commerce_id: string;
  professional_id: string;
  service_id: string;
  start_datetime: string;
  end_datetime: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  notes?: string;
};
