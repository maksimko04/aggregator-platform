const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const kyivCalendar = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv" });

export interface Week {
  from: Date;
  to: Date;
}

export function calendarDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day));
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function today(now = new Date()): Date {
  return new Date(kyivCalendar.format(now));
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

export function weekdayIndex(date: Date): number {
  return (date.getUTCDay() + 6) % 7;
}

export function mondayOf(date: Date): Date {
  return addDays(date, -weekdayIndex(date));
}

export function weekRange(offset: number, now = new Date()): Week {
  const monday = addDays(mondayOf(today(now)), offset * 7);
  return { from: monday, to: addDays(monday, 6) };
}

export function weeksBetween(from: Date, to: Date): number {
  return Math.round((mondayOf(to).getTime() - mondayOf(from).getTime()) / WEEK_MS);
}

export function datesBetween(from: Date, to: Date): Date[] {
  const dates: Date[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);
  return dates;
}
