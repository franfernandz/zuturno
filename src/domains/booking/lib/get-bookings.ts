import { createClient } from "@/infra/supabase/server";
import type { Booking, BookingWithRelations } from "@/domains/booking/types";

export async function getBookingsByCommerce(
  commerceId: string,
): Promise<BookingWithRelations[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("bookings")
    .select("*, customer:customers(name, email, phone), professional:professionals(name), service:services(name, duration_minutes, price)")
    .eq("commerce_id", commerceId)
    .order("start_datetime", { ascending: false });

  return (data ?? []) as unknown as BookingWithRelations[];
}

export async function getBookingById(
  bookingId: string,
): Promise<BookingWithRelations | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("bookings")
    .select("*, customer:customers(name, email, phone), professional:professionals(name), service:services(name, duration_minutes, price)")
    .eq("id", bookingId)
    .maybeSingle();

  return data as unknown as BookingWithRelations | null;
}

export async function getBookingsByDateRange(
  commerceId: string,
  startDate: Date,
  endDate: Date,
): Promise<BookingWithRelations[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("bookings")
    .select("*, customer:customers(name, email, phone), professional:professionals(name), service:services(name, duration_minutes, price)")
    .eq("commerce_id", commerceId)
    .gte("start_datetime", startDate.toISOString())
    .lte("end_datetime", endDate.toISOString())
    .order("start_datetime", { ascending: true });

  return (data ?? []) as unknown as BookingWithRelations[];
}
