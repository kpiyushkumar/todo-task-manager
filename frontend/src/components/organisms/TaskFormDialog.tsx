import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import { TaskFormFields, type TaskFormValues } from '../molecules/TaskFormFields';
import type { Task } from '../../api/types';

interface Props {
  open: boolean;
  task: Task | null; // null => create mode
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<boolean>;
}

const emptyValues: TaskFormValues = {
  title: '',
  description: '',
  status: 'Todo',
  priority: 'Medium',
  dueDate: '',
};

function toFormValues(task: Task | null): TaskFormValues {
  if (!task) return emptyValues;
  return {
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  };
}

export function TaskFormDialog({ open, task, onClose, onSubmit }: Props) {
  const [values, setValues] = useState<TaskFormValues>(emptyValues);
  const [titleError, setTitleError] = useState<string>();
  const [submitError, setSubmitError] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Reset the form whenever the dialog opens for a (possibly different) task.
  useEffect(() => {
    if (open) {
      setValues(toFormValues(task));
      setTitleError(undefined);
      setSubmitError(undefined);
    }
  }, [open, task]);

  const handleSubmit = async () => {
    if (!values.title.trim()) {
      setTitleError('Title is required');
      return;
    }
    setSaving(true);
    setSubmitError(undefined);
    try {
      // Only close on success; on failure keep the dialog open so the user
      // doesn't lose their input.
      if (await onSubmit(values)) {
        onClose();
      } else {
        setSubmitError('Could not save the task. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{task ? 'Edit Task' : 'New Task'}</DialogTitle>
      <DialogContent>
        {submitError && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {submitError}
          </Alert>
        )}
        <TaskFormFields
          values={values}
          onChange={setValues}
          showStatus={Boolean(task)}
          titleError={titleError}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={saving}>
          {task ? 'Save' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
