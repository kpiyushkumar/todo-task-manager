import { isPastDue } from './dueDate';
import type { Task } from '../api/types';

const base: Task = {
  id: 1,
  title: 't',
  status: 'Todo',
  priority: 'Medium',
  dueDate: null,
  createdAt: '',
  updatedAt: '',
};

describe('isPastDue', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-13T12:00:00'));
  });
  afterAll(() => vi.useRealTimers());

  it('is true for a past due date that is not done', () => {
    expect(isPastDue({ ...base, dueDate: '2026-06-01T00:00:00.000Z' })).toBe(true);
  });

  it('is false for a future due date', () => {
    expect(isPastDue({ ...base, dueDate: '2026-12-01T00:00:00.000Z' })).toBe(false);
  });

  it('is false when the task is done', () => {
    expect(isPastDue({ ...base, dueDate: '2026-06-01T00:00:00.000Z', status: 'Done' })).toBe(false);
  });

  it('is false when due today', () => {
    expect(isPastDue({ ...base, dueDate: '2026-06-13T00:00:00.000Z' })).toBe(false);
  });

  it('is false when there is no due date', () => {
    expect(isPastDue(base)).toBe(false);
  });
});
