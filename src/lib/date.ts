/**
 * Local date key utilities (YYYY-MM-DD in user's local timezone).
 */

export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function daysBetween(olderKey: string, newerKey: string): number {
  const a = parseDateKey(olderKey);
  const b = parseDateKey(newerKey);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86_400_000);
}

export function getRecentDateKeys(count: number, anchor: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - i);
    keys.push(toDateKey(dt));
  }
  return keys;
}

export function getShortWeekday(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  if (!dt) return '';
  return dt.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2);
}

export function formatFriendlyDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  if (!dt) return dateKey;
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
