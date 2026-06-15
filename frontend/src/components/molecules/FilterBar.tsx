import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import AddIcon from '@mui/icons-material/Add';
import type { StatusFilter } from '../../hooks/useTasks';

const options: { value: StatusFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Todo', label: 'To Do' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'Done', label: 'Done' },
];

interface Props {
  filter: StatusFilter;
  onFilterChange: (value: StatusFilter) => void;
  onAdd: () => void;
}

export function FilterBar({ filter, onFilterChange, onAdd }: Props) {
  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
      <TextField
        select
        size="small"
        label="Status"
        value={filter}
        onChange={(e) => onFilterChange(e.target.value as StatusFilter)}
        sx={{ minWidth: 160 }}
      >
        {options.map((o) => (
          <MenuItem key={o.value} value={o.value}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>
      <Box sx={{ flexGrow: 1 }} />
      <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
        New Task
      </Button>
    </Box>
  );
}
