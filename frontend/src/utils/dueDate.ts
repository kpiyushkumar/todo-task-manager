import type { Task } from '../api/types';

// Today's local calendar day as YYYY-MM-DD.
function todayDay(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

// A task is past due if it has a due date before today and isn't done.
// Compared as calendar days (YYYY-MM-DD) to avoid timezone edge cases.
export function isPastDue(task: Task): boolean {
  if (!task.dueDate || task.status === 'Done') return false;
  return task.dueDate.slice(0, 10) < todayDay();
}

// Format a stored ISO date by its calendar day, so the displayed date matches
// the day the user picked regardless of timezone.
export function formatDueDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString();
}
