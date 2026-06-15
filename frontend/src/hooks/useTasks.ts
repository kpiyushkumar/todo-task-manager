import { useCallback, useEffect, useRef, useState } from 'react';
import { tasksApi } from '../api/client';
import type { CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from '../api/types';

export type StatusFilter = TaskStatus | 'All';

// Single source of truth for task state and all CRUD calls.
// After each successful mutation we refetch so the list matches the server.
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<StatusFilter>('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Guards against out-of-order responses when loads overlap (e.g. fast filter
  // changes): only the most recent request is allowed to update state.
  const latestLoad = useRef(0);

  const load = useCallback(async (status: StatusFilter) => {
    const requestId = ++latestLoad.current;
    setLoading(true);
    setError(null);
    try {
      const data = await tasksApi.list(status === 'All' ? undefined : status);
      if (requestId === latestLoad.current) setTasks(data);
    } catch (e) {
      if (requestId === latestLoad.current) {
        setError(e instanceof Error ? e.message : 'Failed to load tasks');
      }
    } finally {
      if (requestId === latestLoad.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filter);
  }, [filter, load]);

  // Runs a write; on failure it surfaces the message and returns false instead
  // of throwing, so callers can react (e.g. keep the form dialog open).
  const mutate = useCallback(
    async (action: () => Promise<unknown>): Promise<boolean> => {
      setError(null);
      try {
        await action();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Something went wrong');
        return false;
      }
      await load(filter);
      return true;
    },
    [filter, load],
  );

  const createTask = useCallback(
    (input: CreateTaskInput) => mutate(() => tasksApi.create(input)),
    [mutate],
  );
  const updateTask = useCallback(
    (id: number, input: UpdateTaskInput) => mutate(() => tasksApi.update(id, input)),
    [mutate],
  );
  const deleteTask = useCallback((id: number) => mutate(() => tasksApi.remove(id)), [mutate]);

  return { tasks, filter, loading, error, setFilter, createTask, updateTask, deleteTask };
}
