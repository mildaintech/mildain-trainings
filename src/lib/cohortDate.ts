export function getNextCohortStartDate(
  rawDate?: string | Date | null,
  referenceDate: Date = new Date(),
  options: { rollTodayForward?: boolean; stepDays?: number } = {}
): string {
  const { rollTodayForward = true, stepDays = 7 } = options;

  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const fallbackNext = new Date(todayStart);
  fallbackNext.setDate(todayStart.getDate() + stepDays);

  if (!rawDate) return formatYmd(fallbackNext);

  const parsed = typeof rawDate === 'string' ? parseDateInput(rawDate) : new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return formatYmd(fallbackNext);

  const candidate = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  const isExpired = rollTodayForward ? candidate <= todayStart : candidate < todayStart;
  if (!isExpired) return formatYmd(candidate);

  const targetWeekday = candidate.getDay();
  const diffDays = (targetWeekday - todayStart.getDay() + 7) % 7;
  const nextOccurrence = new Date(todayStart);
  nextOccurrence.setDate(todayStart.getDate() + (diffDays === 0 ? stepDays : diffDays));

  return formatYmd(nextOccurrence);
}

function parseDateInput(value: string): Date {
  const trimmed = value.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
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
