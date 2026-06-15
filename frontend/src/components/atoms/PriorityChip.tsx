import Chip from '@mui/material/Chip';
import type { TaskPriority } from '../../api/types';

const colors: Record<TaskPriority, 'default' | 'warning' | 'error'> = {
  Low: 'default',
  Medium: 'warning',
  High: 'error',
};

export function PriorityChip({ priority }: { priority: TaskPriority }) {
  return <Chip size="small" variant="outlined" label={priority} color={colors[priority]} />;
}
