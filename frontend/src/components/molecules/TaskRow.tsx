import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Checkbox from '@mui/material/Checkbox';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { StatusChip } from '../atoms/StatusChip';
import { PriorityChip } from '../atoms/PriorityChip';
import { PastDueChip } from '../atoms/PastDueChip';
import { isPastDue, formatDueDate } from '../../utils/dueDate';
import type { Task } from '../../api/types';

interface Props {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskRow({ task, onToggle, onEdit, onDelete }: Props) {
  const done = task.status === 'Done';
  const overdue = isPastDue(task);

  return (
    <Card variant="outlined">
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1, '&:last-child': { pb: 2 } }}>
        <Checkbox checked={done} onChange={() => onToggle(task)} inputProps={{ 'aria-label': 'toggle done' }} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography
            sx={{
              textDecoration: done ? 'line-through' : 'none',
              color: done ? 'text.secondary' : 'text.primary',
            }}
          >
            {task.title}
          </Typography>
          {task.description && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {task.description}
            </Typography>
          )}
          <Stack direction="row" spacing={1} sx={{ mt: 1, alignItems: 'center' }}>
            <StatusChip status={task.status} />
            <PriorityChip priority={task.priority} />
            {overdue && <PastDueChip />}
            {task.dueDate && (
              <Typography variant="caption" color={overdue ? 'error' : 'text.secondary'}>
                Due {formatDueDate(task.dueDate)}
              </Typography>
            )}
          </Stack>
        </Box>
        <IconButton aria-label="edit" onClick={() => onEdit(task)}>
          <EditIcon />
        </IconButton>
        <IconButton aria-label="delete" onClick={() => onDelete(task)}>
          <DeleteIcon />
        </IconButton>
      </CardContent>
    </Card>
  );
}
