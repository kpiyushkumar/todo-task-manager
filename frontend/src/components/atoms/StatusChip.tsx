import Chip from '@mui/material/Chip';
import type { TaskStatus } from '../../api/types';

const config: Record<TaskStatus, { label: string; color: 'default' | 'info' | 'success' }> = {
  Todo: { label: 'To Do', color: 'default' },
  InProgress: { label: 'In Progress', color: 'info' },
  Done: { label: 'Done', color: 'success' },
};

export function StatusChip({ status }: { status: TaskStatus }) {
  const { label, color } = config[status];
  return <Chip size="small" label={label} color={color} />;
}
