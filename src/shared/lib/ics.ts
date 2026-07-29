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

export function downloadIcs(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generateSingleBookingIcs(params: {
  uid: string;
  summary: string;
  description: string;
  location: string;
  startDatetime: string;
  endDatetime: string;
  customerEmail?: string | null;
}): string {
  const start = new Date(params.startDatetime);
  const end = new Date(params.endDatetime);

  const lines: string[] = [];

  lines.push("BEGIN:VCALENDAR");
  lines.push("VERSION:2.0");
  lines.push("PRODID:-//Zuturno//ES");
  lines.push("CALSCALE:GREGORIAN");
  lines.push("METHOD:PUBLISH");

  lines.push("BEGIN:VEVENT");
  lines.push(`UID:${params.uid}@zuturno`);
  lines.push(`DTSTART:${formatIcsDate(start)}`);
  lines.push(`DTEND:${formatIcsDate(end)}`);
  lines.push(`SUMMARY:${escapeIcsText(params.summary)}`);
  lines.push(`DESCRIPTION:${escapeIcsText(params.description)}`);
  lines.push(`LOCATION:${escapeIcsText(params.location)}`);
  if (params.customerEmail) {
    lines.push(`ATTENDEE;CN=${escapeIcsText(params.customerEmail)}:mailto:${params.customerEmail}`);
  }
  lines.push("END:VEVENT");

  lines.push("END:VCALENDAR");

  return lines.join("\r\n");
}
