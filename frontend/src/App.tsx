import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from './theme/theme';
import { TasksPage } from './pages/TasksPage';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <TasksPage />
    </ThemeProvider>
  );
}
