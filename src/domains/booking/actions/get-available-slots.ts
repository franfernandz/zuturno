"use server";

import { createClient } from "@/infra/supabase/server";
import { getRulesByProfessional } from "@/domains/availability/lib/get-rules";
import { getBlockedTimesByProfessional } from "@/domains/availability/lib/get-blocked-times";
import { sliceIntoSlots } from "@/domains/availability/lib/compute-slots";
import type { AvailabilityRule, BlockedTime, TimeSlot } from "@/domains/availability/types";

function localTimeToUTC(
  year: number,
  month: number,
  day: number,
  time: string,
  timezoneOffsetMinutes: number,
): Date {
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(Date.UTC(year, month, day, hours, minutes) + timezoneOffsetMinutes * 60000);
}

function computeWindows(
  rules: AvailabilityRule[],
  blockedTimes: BlockedTime[],
  year: number,
  month: number,
  day: number,
  timezoneOffsetMinutes: number,
): TimeSlot[] {
  const dateObj = new Date(Date.UTC(year, month, day));
  const dayOfWeek = dateObj.getUTCDay();

  const dayRules = rules
    .filter((r) => r.day_of_week === dayOfWeek)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  if (dayRules.length === 0) return [];

  const windows: TimeSlot[] = dayRules.map((rule) => ({
    start: localTimeToUTC(year, month, day, rule.start_time, timezoneOffsetMinutes),
    end: localTimeToUTC(year, month, day, rule.end_time, timezoneOffsetMinutes),
  }));

  const dayStartUTC = localTimeToUTC(year, month, day, "00:00", timezoneOffsetMinutes);
  const dayEndUTC = new Date(dayStartUTC.getTime() + 86400000);

  const dayBlocked: TimeSlot[] = blockedTimes
    .filter((bt) => {
      const btStart = new Date(bt.start_datetime);
      const btEnd = new Date(bt.end_datetime);
      return btStart < dayEndUTC && btEnd > dayStartUTC;
    })
    .map((bt) => ({
      start: new Date(bt.start_datetime),
      end: new Date(bt.end_datetime),
    }));

  if (dayBlocked.length === 0) return windows;

  dayBlocked.sort((a, b) => a.start.getTime() - b.start.getTime());

  const result: TimeSlot[] = [];
  for (const window of windows) {
    let currentStart = window.start;
    for (const block of dayBlocked) {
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

export type AvailableTimeSlot = {
  start: string;
  end: string;
};

export async function getAvailableSlotsForBooking(
  professionalId: string,
  year: number,
  month: number,
  day: number,
  durationMinutes: number,
  timezoneOffset: number,
): Promise<AvailableTimeSlot[]> {
  const supabase = await createClient();

  const { data: professional } = await supabase
    .from("professionals")
    .select("id, active")
    .eq("id", professionalId)
    .eq("active", true)
    .maybeSingle();

  if (!professional) return [];

  const [rules, blockedTimes] = await Promise.all([
    getRulesByProfessional(professionalId),
    getBlockedTimesByProfessional(professionalId),
  ]);

  const windows = computeWindows(rules, blockedTimes, year, month, day, timezoneOffset);
  let slots = sliceIntoSlots(windows, durationMinutes);

  const dayStartUTC = localTimeToUTC(year, month, day, "00:00", timezoneOffset);
  const dayEndUTC = new Date(dayStartUTC.getTime() + 86400000);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("start_datetime, end_datetime")
    .eq("professional_id", professionalId)
    .not("status", "eq", "cancelled")
    .gte("start_datetime", dayStartUTC.toISOString())
    .lte("start_datetime", dayEndUTC.toISOString());

  if (bookings && bookings.length > 0) {
    slots = slots.filter((slot) => {
      return !bookings.some((b) => {
        const bStart = new Date(b.start_datetime).getTime();
        const bEnd = new Date(b.end_datetime).getTime();
        const sStart = slot.start.getTime();
        const sEnd = slot.end.getTime();
        return sStart < bEnd && sEnd > bStart;
      });
    });
  }

  const now = new Date();
  slots = slots.filter((s) => s.start > now);

  return slots.map((s) => ({
    start: s.start.toISOString(),
    end: s.end.toISOString(),
  }));
}
