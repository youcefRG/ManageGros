import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import { AppRoutes } from './routes/AppRoutes';
import { useAppDispatch, useAppSelector } from './hooks/redux';
import { fetchMe } from './store/authSlice';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { useNavigate, BrowserRouter } from 'react-router-dom';

declare global {
  interface Window {
    electron: {
      scanBarcode: () => Promise<{ success: boolean }>;
      onShortcut: (channel: string, callback: () => void) => void;
      removeListener: (channel: string) => void;
    };
  }
}

const theme = createTheme({
  palette: {
    primary: {
      main: '#1a237e',
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#f4f6f8',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

const AppInitializer: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchMe());
    }
  }, [token, dispatch]);

  useEffect(() => {
    if (window.electron) {
      window.electron.onShortcut('shortcut-scan', () => {
        console.log('Shortcut: Scan Product');
      });
      window.electron.onShortcut('shortcut-search', () => {
        navigate('/inventory');
      });
      window.electron.onShortcut('shortcut-orders', () => {
        navigate('/orders');
      });

      return () => {
        window.electron.removeListener('shortcut-scan');
        window.electron.removeListener('shortcut-search');
        window.electron.removeListener('shortcut-orders');
      };
    }
  }, [navigate]);

  return <AppRoutes />;
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AppInitializer />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
};

export default App;
