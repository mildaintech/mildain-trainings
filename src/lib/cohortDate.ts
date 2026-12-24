export function getNextCohortStartDate(
  rawDate?: string | Date | null,
  referenceDate: Date = new Date(),
  options: { stepDays?: number; inclusiveToday?: boolean } = {}
): string {
  const stepDays = Math.max(1, options.stepDays ?? 7);
  const inclusiveToday = options.inclusiveToday ?? false;

  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const fallback = new Date(todayStart);
  fallback.setDate(todayStart.getDate() + stepDays);

  if (!rawDate) return formatYmd(fallback);

  const parsed = typeof rawDate === 'string' ? parseDateInput(rawDate) : new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return formatYmd(fallback);

  const candidate = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());

  while (inclusiveToday ? candidate < todayStart : candidate <= todayStart) {
    candidate.setDate(candidate.getDate() + stepDays);
  }

  return formatYmd(candidate);
}

function parseDateInput(value: string): Date {
  const trimmed = value.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  return new Date(trimmed);
}

function formatYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
