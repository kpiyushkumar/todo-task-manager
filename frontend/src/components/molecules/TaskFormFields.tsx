import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import type { TaskPriority, TaskStatus } from '../../api/types';

export interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // yyyy-mm-dd, or '' when unset
}

interface Props {
  values: TaskFormValues;
  onChange: (values: TaskFormValues) => void;
  showStatus: boolean;
  titleError?: string;
}

const priorities: TaskPriority[] = ['Low', 'Medium', 'High'];
const statuses: { value: TaskStatus; label: string }[] = [
  { value: 'Todo', label: 'To Do' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'Done', label: 'Done' },
];

export function TaskFormFields({ values, onChange, showStatus, titleError }: Props) {
  const set = (patch: Partial<TaskFormValues>) => onChange({ ...values, ...patch });

  return (
    <Stack spacing={2} sx={{ mt: 1 }}>
      <TextField
        label="Title"
        value={values.title}
        onChange={(e) => set({ title: e.target.value })}
        error={Boolean(titleError)}
        helperText={titleError}
        autoFocus
        fullWidth
      />
      <TextField
        label="Description"
        value={values.description}
        onChange={(e) => set({ description: e.target.value })}
        multiline
        minRows={2}
        fullWidth
      />
      <Stack direction="row" spacing={2}>
        {showStatus && (
          <TextField
            select
            label="Status"
            value={values.status}
            onChange={(e) => set({ status: e.target.value as TaskStatus })}
            fullWidth
          >
            {statuses.map((s) => (
              <MenuItem key={s.value} value={s.value}>
                {s.label}
              </MenuItem>
            ))}
          </TextField>
        )}
        <TextField
          select
          label="Priority"
          value={values.priority}
          onChange={(e) => set({ priority: e.target.value as TaskPriority })}
          fullWidth
        >
          {priorities.map((p) => (
            <MenuItem key={p} value={p}>
              {p}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <TextField
        label="Due date"
        type="date"
        value={values.dueDate}
        onChange={(e) => set({ dueDate: e.target.value })}
        slotProps={{ inputLabel: { shrink: true } }}
        fullWidth
      />
    </Stack>
  );
}
