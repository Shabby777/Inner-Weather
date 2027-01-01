/**
 * Local calendar date helpers avoiding UTC off-by-one bugs.
 * Format: YYYY-MM-DD
 */

export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(localDate: string): Date {
  const [y, m, d] = localDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(localDate: string, delta: number): string {
  const d = parseLocalDate(localDate);
  d.setDate(d.getDate() + delta);
  return toLocalDateString(d);
}

export function formatShortDate(localDate: string): string {
  const d = parseLocalDate(localDate);
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

export function formatWeekdayDay(localDate: string): string {
  const d = parseLocalDate(localDate);
  return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatMonthYear(year: number, monthIndex: number): string {
  const d = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatTime(isoUtc: string): string {
  const d = new Date(isoUtc);
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}

export function formatReminderTime(hour: number, minute: number): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}

export function getGreeting(hour: number = new Date().getHours()): string {
  if (hour < 5) return 'Quiet hours';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Winding down';
}

export function generateId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}-${ts}-${rand}`;
}
