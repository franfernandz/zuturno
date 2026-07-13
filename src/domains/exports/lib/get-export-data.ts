import { createClient } from "@/infra/supabase/server";
import type { BookingExportRow } from "@/domains/exports/types";

type GetExportDataParams = {
  commerceId: string;
  startDate: string;
  endDate: string;
  status?: string;
  professionalId?: string;
  serviceId?: string;
};

export async function getExportData(params: GetExportDataParams): Promise<BookingExportRow[]> {
  const supabase = await createClient();

  let query = supabase
    .from("bookings")
    .select("*, customer:customers(name, email, phone), professional:professionals(name), service:services(name, duration_minutes, price)")
    .eq("commerce_id", params.commerceId)
    .gte("start_datetime", params.startDate)
    .lte("start_datetime", params.endDate)
    .order("start_datetime", { ascending: true });

  if (params.status) {
    query = query.eq("status", params.status);
  }
  if (params.professionalId) {
    query = query.eq("professional_id", params.professionalId);
  }
  if (params.serviceId) {
    query = query.eq("service_id", params.serviceId);
  }

  const { data } = await query;

  if (!data) return [];

  function fmt(iso: string): string {
    return new Date(iso).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });
  }

  function fmtDate(iso: string): string {
    return new Date(iso).toLocaleDateString("en", {
      weekday: "short", year: "numeric", month: "short", day: "numeric",
    });
  }

  return data.map((b: Record<string, unknown>) => {
    const customer = b.customer as { name?: string; email?: string | null; phone?: string | null } | undefined;
    const professional = b.professional as { name?: string } | undefined;
    const service = b.service as { name?: string } | undefined;
    return {
      date: fmtDate(b.start_datetime as string),
      start_time: fmt(b.start_datetime as string),
      end_time: fmt(b.end_datetime as string),
      customer_name: customer?.name ?? "",
      customer_email: customer?.email ?? "",
      customer_phone: customer?.phone ?? "",
      service: service?.name ?? "",
      professional: professional?.name ?? "",
      status: b.status as string,
      notes: (b.notes as string | null) ?? "",
    };
  });
}
