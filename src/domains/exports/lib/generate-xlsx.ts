import ExcelJS from "exceljs";
import type { BookingExportRow } from "@/domains/exports/types";

export async function generateXlsx(rows: BookingExportRow[]): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Bookings");

  sheet.columns = [
    { header: "Fecha", key: "date", width: 16 },
    { header: "Inicio", key: "start_time", width: 10 },
    { header: "Fin", key: "end_time", width: 10 },
    { header: "Cliente", key: "customer_name", width: 24 },
    { header: "Correo electrónico", key: "customer_email", width: 30 },
    { header: "Teléfono", key: "customer_phone", width: 18 },
    { header: "Servicio", key: "service", width: 24 },
    { header: "Profesional", key: "professional", width: 20 },
    { header: "Estado", key: "status", width: 14 },
    { header: "Notas", key: "notes", width: 30 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF2F2F2" },
  };

  for (const row of rows) {
    sheet.addRow(row);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}
