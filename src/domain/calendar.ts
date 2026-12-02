import { InvalidDateError, InvalidMonthError } from './errors.ts';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_PATTERN = /^(\d{4})-(\d{2})$/;

/** Validates a calendar date written as YYYY-MM-DD. */
export function parseDate(value: string): string {
  const match = DATE_PATTERN.exec(value.trim());
  if (!match) {
    throw new InvalidDateError(`La fecha "${value}" no es válida. Usa el formato AAAA-MM-DD.`);
  }
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  if (
    date.getUTCFullYear() !== Number(y) ||
    date.getUTCMonth() !== Number(m) - 1 ||
    date.getUTCDate() !== Number(d)
  ) {
    throw new InvalidDateError(`La fecha "${value}" no existe en el calendario.`);
  }
  return `${y}-${m}-${d}`;
}

/** Validates a month written as YYYY-MM. */
export function parseMonth(value: string): string {
  const match = MONTH_PATTERN.exec(value.trim());
  const month = match ? Number(match[2]) : 0;
  if (!match || month < 1 || month > 12) {
    throw new InvalidMonthError(`El mes "${value}" no es válido. Usa el formato AAAA-MM.`);
  }
  return `${match[1]}-${match[2]}`;
}

/** Returns the YYYY-MM month of a YYYY-MM-DD date. */
export function monthOf(date: string): string {
  return date.slice(0, 7);
}
