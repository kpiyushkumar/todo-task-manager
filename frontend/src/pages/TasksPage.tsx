import { useState } from 'react';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import { FilterBar } from '../components/molecules/FilterBar';
import { TaskList } from '../components/organisms/TaskList';
import { TaskFormDialog } from '../components/organisms/TaskFormDialog';
import type { TaskFormValues } from '../components/molecules/TaskFormFields';
import { useTasks } from '../hooks/useTasks';
import type { Task } from '../api/types';

function toIsoOrNull(date: string): string | null {
  return date ? new Date(date).toISOString() : null;
}

export function TasksPage() {
  const { tasks, filter, loading, error, setFilter, createTask, updateTask, deleteTask } = useTasks();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setDialogOpen(true);
  };

  const handleSubmit = (values: TaskFormValues): Promise<boolean> => {
    const base = {
      title: values.title.trim(),
      description: values.description || undefined,
      priority: values.priority,
      dueDate: toIsoOrNull(values.dueDate),
    };
    return editing
      ? updateTask(editing.id, { ...base, status: values.status })
      : createTask(base);
  };

  // Flip a task between Done and Todo, keeping its other fields intact.
  const handleToggle = (task: Task) =>
    updateTask(task.id, {
      title: task.title,
      description: task.description ?? undefined,
      priority: task.priority,
      dueDate: task.dueDate ?? null,
      status: task.status === 'Done' ? 'Todo' : 'Done',
    });

  const handleDelete = (task: Task) => {
    if (window.confirm(`Delete "${task.title}"?`)) {
      deleteTask(task.id);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        Todo Task Manager
      </Typography>

      <FilterBar filter={filter} onFilterChange={setFilter} onAdd={openCreate} />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TaskList
        tasks={tasks}
        loading={loading}
        onToggle={handleToggle}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      <TaskFormDialog
        open={dialogOpen}
        task={editing}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />
    </Container>
  );
}
