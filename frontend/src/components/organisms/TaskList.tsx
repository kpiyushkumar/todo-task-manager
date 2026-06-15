import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { TaskRow } from '../molecules/TaskRow';
import { EmptyState } from '../atoms/EmptyState';
import type { Task } from '../../api/types';

interface Props {
  tasks: Task[];
  loading: boolean;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskList({ tasks, loading, onToggle, onEdit, onDelete }: Props) {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (tasks.length === 0) {
    return <EmptyState message="No tasks yet. Create your first one!" />;
  }

  return (
    <Stack spacing={1.5}>
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </Stack>
  );
}
