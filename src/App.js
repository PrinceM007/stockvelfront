import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Pages - MAKE SURE THESE FILES EXIST AND EXPORT DEFAULT
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Contributions from './pages/Contributions';
import Loans from './pages/Loans';
import NotFound from './pages/NotFound';

// Features - CHECK THESE IMPORTS
import MemberProfile from './features/members/MemberProfile';
import RegisterMember from './features/members/RegisterMember';
import RequestLoan from './features/loans/RequestLoan';
import ApproveLoan from './features/loans/ApproveLoan';

// Finance Features - UNCOMMENTED
import FinanceDashboard from './features/finance/FinanceDashboard';
import CashFlow from './features/finance/CashFlow';
import Reconciliation from './features/finance/Reconciliation';

// Other Features (still commented out)
// import RolesPage from './features/admin/RolesPage';
// import UsersPage from './features/admin/UsersPage';
// import StatementPage from './features/statements/StatementPage';

// Layout
import DashboardLayout from './layouts/DashboardLayout';
import PrivateRoute from './routes/PrivateRoute';
import RoleRoute from './routes/RoleRoute';

// Services
import authService from './services/auth.service';

// Components
import ApiErrorBoundary from './components/ApiErrorBoundary';

// Create theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#9c27b0',
      light: '#ba68c8',
      dark: '#7b1fa2',
    },
    success: {
      main: '#2e7d32',
      light: '#4caf50',
      dark: '#1b5e20',
    },
    warning: {
      main: '#ed6c02',
      light: '#ff9800',
      dark: '#e65100',
    },
    error: {
      main: '#d32f2f',
      light: '#ef5350',
      dark: '#c62828',
    },
    background: {
      default: '#f8f9fa',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      letterSpacing: '-0.5px',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      letterSpacing: '-0.25px',
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 12,
  },
});

// Loading component
const LoadingScreen = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    flexDirection: 'column',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  }}>
    <div style={{
      width: 80,
      height: 80,
      border: '4px solid rgba(255,255,255,0.3)',
      borderTop: '4px solid #fff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginBottom: 20,
    }}></div>
    <p style={{
      color: 'white',
      fontSize: '1.2rem',
      fontWeight: 500,
      margin: 0,
    }}>Loading StockCoop...</p>
    <style>{`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = () => {
      const token = authService.getCurrentToken();
      const userData = localStorage.getItem('user');
      
      if (token && userData) {
        try {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
        } catch (error) {
          console.error('Error parsing user data:', error);
          authService.logout();
        }
      } else {
        // If no token, clear any stale data
        if (!token) {
          authService.logout();
        }
      }
      
      setLoading(false);
    };

    checkAuth();

    // Set up interval to check token expiry
    const interval = setInterval(() => {
      if (!authService.isAuthenticated()) {
        authService.logout();
        setUser(null);
        window.location.href = '/login';
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <ApiErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={
              user ? <Navigate to="/dashboard" /> : <Login />
            } />

            {/* Protected routes with DashboardLayout */}
            <Route element={<PrivateRoute user={user}><DashboardLayout user={user} /></PrivateRoute>}>
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={<Dashboard />} />
              
              {/* Members routes */}
              <Route path="/members" element={<Members />} />
              <Route path="/members/register" element={<RegisterMember />} />
              <Route path="/members/:id" element={<MemberProfile />} />
              
              {/* Contributions routes */}
              <Route path="/contributions" element={<Contributions />} />
              
              {/* Loans routes */}
              <Route path="/loans" element={<Loans />} />
              <Route path="/loans/request" element={<RequestLoan />} />
              <Route path="/loans/approve" element={<ApproveLoan />} />
              
              {/* Finance routes - UNCOMMENTED */}
              <Route path="/finance" element={<FinanceDashboard />} />
              <Route path="/finance/cashflow" element={<CashFlow />} />
              <Route path="/finance/reconciliation" element={<Reconciliation />} />
              
              {/* Statements route - STILL COMMENTED OUT */}
              {/* <Route path="/statements" element={<StatementPage />} /> */}
              
              {/* Admin routes - STILL COMMENTED OUT */}
              {/* <Route path="/admin/roles" element={
                <RoleRoute user={user} allowedRoles={['admin']}>
                  <RolesPage />
                </RoleRoute>
              } />
              <Route path="/admin/users" element={
                <RoleRoute user={user} allowedRoles={['admin', 'group-admin']}>
                  <UsersPage />
                </RoleRoute>
              } /> */}
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </ThemeProvider>
    </ApiErrorBoundary>
  );
}

export default App;