export type BookingExportRow = {
  date: string;
  start_time: string;
  end_time: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  service: string;
  professional: string;
  status: string;
  notes: string;
};

export type ExportState = {
  error: string | null;
  base64: string | null;
  filename: string | null;
  count: number;
};
