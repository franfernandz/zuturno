import { getRulesByProfessional } from "@/domains/availability/lib/get-rules";
import { getBlockedTimesByProfessional } from "@/domains/availability/lib/get-blocked-times";
import type { AvailabilityRule, BlockedTime, TimeSlot } from "@/domains/availability/types";

function combineDateAndTime(date: Date, time: string): Date {
  const [hours, minutes] = time.split(":").map(Number);
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

function subtractBlockedFromWindows(
  windows: TimeSlot[],
  blocked: TimeSlot[],
): TimeSlot[] {
  if (blocked.length === 0) return windows;

  blocked.sort((a, b) => a.start.getTime() - b.start.getTime());

  const result: TimeSlot[] = [];

  for (const window of windows) {
    let currentStart = window.start;

    for (const block of blocked) {
      if (block.end <= currentStart) continue;
      if (block.start >= window.end) break;

      if (block.start > currentStart) {
        result.push({ start: currentStart, end: block.start });
      }

      currentStart = block.end < window.end ? block.end : window.end;
    }

    if (currentStart < window.end) {
      result.push({ start: currentStart, end: window.end });
    }
  }

  return result;
}

/**
 * Pure function: given weekly rules and blocked times,
 * compute all available time windows for a specific date.
 */
export function computeAvailableWindows(
  rules: AvailabilityRule[],
  blockedTimes: BlockedTime[],
  date: Date,
): TimeSlot[] {
  const dayOfWeek = date.getDay();
  const dayRules = rules
    .filter((r) => r.day_of_week === dayOfWeek)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  if (dayRules.length === 0) return [];

  const windows: TimeSlot[] = dayRules.map((rule) => ({
    start: combineDateAndTime(date, rule.start_time),
    end: combineDateAndTime(date, rule.end_time),
  }));

  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 59, 59, 999);

  const dayBlocked: TimeSlot[] = blockedTimes
    .filter((bt) => {
      const btStart = new Date(bt.start_datetime);
      const btEnd = new Date(bt.end_datetime);
      return btStart < dayEnd && btEnd > dayStart;
    })
    .map((bt) => ({
      start: new Date(bt.start_datetime),
      end: new Date(bt.end_datetime),
    }));

  return subtractBlockedFromWindows(windows, dayBlocked);
}

/**
 * Pure function: slice available windows into discrete slots of a given duration.
 */
export function sliceIntoSlots(
  windows: TimeSlot[],
  durationMinutes: number,
): TimeSlot[] {
  const slots: TimeSlot[] = [];

  for (const window of windows) {
    const windowDuration =
      (window.end.getTime() - window.start.getTime()) / 60000;
    const numSlots = Math.floor(windowDuration / durationMinutes);

    for (let i = 0; i < numSlots; i++) {
      const slotStart = new Date(
        window.start.getTime() + i * durationMinutes * 60000,
      );
      const slotEnd = new Date(
        slotStart.getTime() + durationMinutes * 60000,
      );
      slots.push({ start: slotStart, end: slotEnd });
    }
  }

  return slots;
}

/**
 * Orchestration: fetch rules + blocked times, compute slots for a date.
 */
export async function getAvailableSlots(
  professionalId: string,
  date: Date,
  durationMinutes: number,
): Promise<TimeSlot[]> {
  const [rules, blockedTimes] = await Promise.all([
    getRulesByProfessional(professionalId),
    getBlockedTimesByProfessional(professionalId),
  ]);

  const windows = computeAvailableWindows(rules, blockedTimes, date);
  return sliceIntoSlots(windows, durationMinutes);
}
