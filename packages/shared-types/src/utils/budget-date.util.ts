/** ISO date string `YYYY-MM-DD` in local calendar semantics (UTC date parts). */
export type IsoDateString = string;

function toIsoDateString(date: Date): IsoDateString {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseIsoDate(isoDate: IsoDateString): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getMonthStart(isoDate: IsoDateString): IsoDateString {
  const date = parseIsoDate(isoDate);
  return toIsoDateString(new Date(date.getFullYear(), date.getMonth(), 1));
}

export function getMonthEnd(isoDate: IsoDateString): IsoDateString {
  const date = parseIsoDate(isoDate);
  return toIsoDateString(new Date(date.getFullYear(), date.getMonth() + 1, 0));
}

/** Remaining days in the calendar month, inclusive of `isoDate`. */
export function getRemainingDaysInMonth(isoDate: IsoDateString): number {
  const date = parseIsoDate(isoDate);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return lastDay - date.getDate() + 1;
}

/** Start of the rolling 7 calendar-day window (inclusive), ending on `isoDate`. */
export function getSevenDayWindowStart(isoDate: IsoDateString): IsoDateString {
  const date = parseIsoDate(isoDate);
  const start = new Date(date);
  start.setDate(start.getDate() - 6);
  return toIsoDateString(start);
}

export function todayIsoDate(refDate: Date = new Date()): IsoDateString {
  return toIsoDateString(refDate);
}
