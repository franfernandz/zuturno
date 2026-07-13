"use server";

import { createClient } from "@/infra/supabase/server";
import { logger } from "@/infra/logging/logger";
import { getExportData } from "@/domains/exports/lib/get-export-data";
import { generateXlsx } from "@/domains/exports/lib/generate-xlsx";
import type { ExportState } from "@/domains/exports/types";

export async function exportBookings(
  _prevState: ExportState,
  formData: FormData,
): Promise<ExportState> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado", base64: null, filename: null, count: 0 };

  const commerceId = formData.get("commerce_id") as string;
  const startDate = formData.get("start_date") as string;
  const endDate = formData.get("end_date") as string;
  const status = formData.get("status") as string;
  const professionalId = formData.get("professional_id") as string;
  const serviceId = formData.get("service_id") as string;

  if (!commerceId || !startDate || !endDate) {
    return { error: "El rango de fechas es obligatorio", base64: null, filename: null, count: 0 };
  }

  const start = new Date(startDate);
  const end = new Date(endDate + "T23:59:59.999Z");

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { error: "Fechas inválidas", base64: null, filename: null, count: 0 };
  }

  const { data: commerce } = await supabase
    .from("commerces")
    .select("name")
    .eq("id", commerceId)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!commerce) return { error: "Comercio no encontrado", base64: null, filename: null, count: 0 };

  const rows = await getExportData({
    commerceId,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    status: status || undefined,
    professionalId: professionalId || undefined,
    serviceId: serviceId || undefined,
  });

  if (rows.length === 0) {
    return { error: "No se encontraron reservas para los filtros seleccionados", base64: null, filename: null, count: 0 };
  }

  const buffer = await generateXlsx(rows);
  const base64 = Buffer.from(buffer).toString("base64");
  const slug = formData.get("slug") as string;
  const filename = `bookings-${slug}-${startDate}-${endDate}.xlsx`.replace(/[^a-zA-Z0-9._-]/g, "-");

  logger.info("Bookings exported", { commerceId, count: rows.length, filename });

  return { error: null, base64, filename, count: rows.length };
}
