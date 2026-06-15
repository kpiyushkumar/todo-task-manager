import type { CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from './types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5174';

// Turn an error response into a readable message. ASP.NET returns ProblemDetails
// JSON, so prefer a specific field error, then detail/title, then raw text.
async function errorMessage(res: Response): Promise<string> {
  const body = await res.text();
  try {
    const data = JSON.parse(body) as {
      title?: string;
      detail?: string;
      errors?: Record<string, string[]>;
    };
    const fieldError = data.errors && Object.values(data.errors).flat()[0];
    return fieldError ?? data.detail ?? data.title ?? `Request failed (${res.status})`;
  } catch {
    return body || `Request failed (${res.status})`;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

  if (!res.ok) {
    throw new Error(await errorMessage(res));
  }

  // DELETE returns 204 No Content.
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const tasksApi = {
  list: (status?: TaskStatus) =>
    request<Task[]>(`/api/tasks${status ? `?status=${status}` : ''}`),

  create: (input: CreateTaskInput) =>
    request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(input) }),

  update: (id: number, input: UpdateTaskInput) =>
    request<Task>(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(input) }),

  remove: (id: number) =>
    request<void>(`/api/tasks/${id}`, { method: 'DELETE' }),
};
