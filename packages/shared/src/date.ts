import { addDays, endOfWeek, startOfWeek } from "date-fns";
import { formatInTimeZone, toZonedTime } from "date-fns-tz";

const TIMEZONE = "Asia/Kolkata";

export const toIso = (date: Date) =>
  formatInTimeZone(date, TIMEZONE, "yyyy-MM-dd'T'HH:mm:ssXXX");

export const resolveRelativeDate = (phrase: string, baseDate = new Date()) => {
  const normalized = phrase.toLowerCase().trim();
  const zoned = toZonedTime(baseDate, TIMEZONE);

  if (normalized.includes("tomorrow")) {
    return {
      resolved: toIso(addDays(zoned, 1)),
      ambiguous: true,
      reason: "Relative date 'tomorrow' needs a time",
    };
  }

  if (normalized.includes("next week")) {
    const start = startOfWeek(addDays(zoned, 7), { weekStartsOn: 1 });
    const end = endOfWeek(addDays(zoned, 7), { weekStartsOn: 1 });
    return {
      resolved: `${toIso(start)} -> ${toIso(end)}`,
      ambiguous: true,
      reason: "'next week' needs a specific date",
    };
  }

  return { resolved: null, ambiguous: false, reason: null };
};

export const nowIso = () => toIso(new Date());
