export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Sunday … 6=Saturday

export type AvailabilityRule = {
  id: string;
  professional_id: string;
  day_of_week: DayOfWeek;
  start_time: string; // HH:mm
  end_time: string;   // HH:mm
  created_at: string;
  updated_at: string;
};

export type BlockedTime = {
  id: string;
  professional_id: string;
  start_datetime: string; // ISO
  end_datetime: string;   // ISO
  reason: string | null;
  created_at: string;
};

export type TimeSlot = {
  start: Date;
  end: Date;
};

export type RuleInput = {
  professional_id: string;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
};

export type BlockedTimeInput = {
  professional_id: string;
  start_datetime: string;
  end_datetime: string;
  reason?: string;
};

export const DAY_NAMES: Record<DayOfWeek, string> = {
  0: "Dom",
  1: "Lun",
  2: "Mar",
  3: "Mié",
  4: "Jue",
  5: "Vie",
  6: "Sáb",
};

export const DAY_FULL_NAMES: Record<DayOfWeek, string> = {
  0: "Domingo",
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};
