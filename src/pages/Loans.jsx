/* eslint-disable react/jsx-no-undef */
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Alert,
  CircularProgress,
  Badge,
  TablePagination,
  Stack,
  Avatar,
  LinearProgress,
  Tooltip,
  Paper,
  Fade,
  Grow,
  useTheme,
  useMediaQuery,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  List,
  ListItem,
  ListItemText,
  Fab
} from '@mui/material';
import {
  Add,
  CheckCircle,
  Cancel,
  Visibility,
  Money,
  AccountBalance,
  Schedule,
  Refresh,
  TrendingUp,
  TrendingDown,
  Warning,
  Error as ErrorIcon,
  Search,
  FilterList,
  People,
  Email,
  Phone,
} from '@mui/icons-material';
import { loansService } from '../services/loans.service';
import { membersService } from '../services/members.service';
import RequestLoan from '../features/loans/RequestLoan';
import ApproveLoan from '../features/loans/ApproveLoan';

// Helper function for currency formatting
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

// Helper function for date formatting
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch (e) {
    return 'Invalid Date';
  }
};

// Main Loans Component
const Loans = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // State Management
  const [tabValue, setTabValue] = useState(0);
  const [loans, setLoans] = useState([]);
  const [filteredLoans, setFilteredLoans] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // UI State
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  
  // New modals
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showApproveForm, setShowApproveForm] = useState(false);
  const [loanForApproval, setLoanForApproval] = useState(null);
  
  // Filter State
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    minAmount: '',
    maxAmount: '',
    sortBy: 'newest',
  });

  const getStatusChip = (status) => {
    if (!status) return null;
    
    const statusLower = status.toLowerCase();
    const statusConfig = {
      pending: { color: 'warning', label: 'Pending', icon: <Schedule /> },
      active: { color: 'success', label: 'Active', icon: <CheckCircle /> },
      approved: { color: 'success', label: 'Approved', icon: <CheckCircle /> },
      completed: { color: 'info', label: 'Completed', icon: <CheckCircle /> },
      paid: { color: 'info', label: 'Paid', icon: <CheckCircle /> },
      rejected: { color: 'error', label: 'Rejected', icon: <Cancel /> },
      declined: { color: 'error', label: 'Declined', icon: <Cancel /> },
      defaulted: { color: 'error', label: 'Defaulted', icon: <Warning /> },
      overdue: { color: 'error', label: 'Overdue', icon: <Warning /> },
    };

    const config = statusConfig[statusLower] || { color: 'default', label: status, icon: null };
    return (
      <Chip
        icon={config.icon}
        label={config.label}
        color={config.color}
        size="small"
        sx={{
          fontWeight: 600,
          borderRadius: 1,
          textTransform: 'capitalize',
        }}
      />
    );
  };

  const getMemberName = (memberId) => {
    if (!memberId) return 'Unknown Member';
    const member = members.find(m => m.id === memberId);
    return member ? `${member.firstName || ''} ${member.lastName || ''}` : 'Unknown Member';
  };

  const getMemberAvatar = (memberId) => {
    if (!memberId) return '?';
    const member = members.find(m => m.id === memberId);
    if (!member) return '?';
    return `${member.firstName?.[0] || ''}${member.lastName?.[0] || ''}`.toUpperCase();
  };

  const getMemberColor = (memberId) => {
    if (!memberId) return theme.palette.grey[500];
    const colors = [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      theme.palette.success.main,
      theme.palette.warning.main,
      theme.palette.info.main,
    ];
    const index = memberId?.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  };

  // Effects
  useEffect(() => {
    fetchMembers();
    loadLoansFromLocalStorage();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [loans, tabValue, filters]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const loadLoansFromLocalStorage = () => {
    try {
      const savedLoans = localStorage.getItem('stokvels_loans');
      if (savedLoans) {
        const parsedLoans = JSON.parse(savedLoans);
        if (Array.isArray(parsedLoans)) {
          setLoans(parsedLoans);
        }
      }
    } catch (error) {
      console.error('Error loading loans:', error);
    }
  };

  const saveLoansToLocalStorage = (updatedLoans) => {
    try {
      localStorage.setItem('stokvels_loans', JSON.stringify(updatedLoans));
    } catch (error) {
      console.error('Error saving loans:', error);
    }
  };

  const calculateMonthlyPayment = (principal, annualRate, termMonths) => {
    if (!principal || !annualRate || !termMonths) return 0;
    const monthlyRate = annualRate / 12 / 100;
    if (monthlyRate === 0) return principal / termMonths;
    return principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths) / 
           (Math.pow(1 + monthlyRate, termMonths) - 1);
  };

  const fetchMembers = async () => {
    try {
      // Try to get members from API
      try {
        const params = {
          page: 1,
          pageSize: 100,
          search: '',
          status: 'all',
          sortBy: 'name_asc'
        };
        
        const data = await membersService.getMembers(params);
        
        let membersArray = [];
        
        if (Array.isArray(data)) {
          membersArray = data;
        } else if (data && typeof data === 'object') {
          if (Array.isArray(data.items)) {
            membersArray = data.items;
          } else if (Array.isArray(data.members)) {
            membersArray = data.members;
          } else if (Array.isArray(data.data)) {
            membersArray = data.data;
          }
        }
        
        // Also check localStorage for recent registrations
        try {
          const saved = localStorage.getItem('stokvels_recent_member_registrations_v2');
          if (saved) {
            const recentRegistrations = JSON.parse(saved);
            if (Array.isArray(recentRegistrations) && recentRegistrations.length > 0) {
              // Combine both sources
              membersArray = [...recentRegistrations, ...membersArray];
            }
          }
        } catch (localError) {
          console.warn('Could not load recent registrations:', localError);
        }
        
        setMembers(membersArray);
        
      } catch (apiError) {
        console.warn('API failed, using localStorage members');
        // Use localStorage as fallback
        try {
          const saved = localStorage.getItem('stokvels_recent_member_registrations_v2');
          if (saved) {
            const recentRegistrations = JSON.parse(saved);
            if (Array.isArray(recentRegistrations)) {
              setMembers(recentRegistrations);
            }
          }
        } catch (fallbackError) {
          console.error('Failed to load members:', fallbackError);
          setMembers([]);
        }
      }
      
    } catch (err) {
      console.error('Error in fetchMembers:', err);
      setMembers([]);
    }
  };

  const createSampleMembers = () => {
    const sampleMembers = [
      {
        id: 'member-1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '1234567890',
        username: 'johndoe',
        groupId: 'default-group',
        role: 'Member',
        isActive: true,
        registeredAt: new Date().toISOString(),
        isLocalRecord: true
      },
      {
        id: 'member-2',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        phone: '0987654321',
        username: 'janesmith',
        groupId: 'default-group',
        role: 'Member',
        isActive: true,
        registeredAt: new Date().toISOString(),
        isLocalRecord: true
      },
      {
        id: 'member-3',
        firstName: 'Robert',
        lastName: 'Johnson',
        email: 'robert@example.com',
        phone: '5551234567',
        username: 'robertj',
        groupId: 'default-group',
        role: 'Admin',
        isActive: true,
        registeredAt: new Date().toISOString(),
        isLocalRecord: true
      }
    ];
    
    // Save to localStorage
    localStorage.setItem('stokvels_recent_member_registrations_v2', JSON.stringify(sampleMembers));
    setMembers(sampleMembers);
    showSnackbar('Sample members created', 'info');
  };

  const applyFilters = () => {
    let filtered = [...loans];
    
    // Tab filter
    switch(tabValue) {
      case 0: // Pending Approval
        filtered = filtered.filter(loan => loan.status?.toLowerCase() === 'pending');
        break;
      case 1: // Active Loans
        filtered = filtered.filter(loan => 
          loan.status?.toLowerCase() === 'active' || 
          loan.status?.toLowerCase() === 'approved'
        );
        break;
      case 2: // Completed
        filtered = filtered.filter(loan => 
          loan.status?.toLowerCase() === 'completed' || 
          loan.status?.toLowerCase() === 'paid'
        );
        break;
      case 3: // Defaulted
        filtered = filtered.filter(loan => 
          loan.status?.toLowerCase() === 'defaulted' || 
          loan.status?.toLowerCase() === 'overdue'
        );
        break;
      // case 4: All Loans - no filter needed
    }
    
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(loan => {
        const memberName = getMemberName(loan.memberId).toLowerCase();
        return (
          loan.id?.toLowerCase().includes(searchLower) ||
          memberName.includes(searchLower) ||
          loan.purpose?.toLowerCase().includes(searchLower) ||
          loan.collateral?.toLowerCase().includes(searchLower) ||
          loan.status?.toLowerCase().includes(searchLower)
        );
      });
    }
    
    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(loan => {
        const loanStatus = loan.status?.toLowerCase();
        const filterStatus = filters.status.toLowerCase();
        return loanStatus === filterStatus;
      });
    }
    
    // Amount filter
    if (filters.minAmount) {
      filtered = filtered.filter(loan => loan.principal >= parseFloat(filters.minAmount));
    }
    if (filters.maxAmount) {
      filtered = filtered.filter(loan => loan.principal <= parseFloat(filters.maxAmount));
    }
    
    // Sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'newest':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case 'oldest':
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        case 'amount_high':
          return (b.principal || 0) - (a.principal || 0);
        case 'amount_low':
          return (a.principal || 0) - (b.principal || 0);
        case 'interest_high':
          return (b.annualInterestRate || 0) - (a.annualInterestRate || 0);
        case 'interest_low':
          return (a.annualInterestRate || 0) - (b.annualInterestRate || 0);
        case 'member_name':
          const nameA = getMemberName(a.memberId).toLowerCase();
          const nameB = getMemberName(b.memberId).toLowerCase();
          return nameA.localeCompare(nameB);
        default:
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
    });
    
    setFilteredLoans(filtered);
  };

  const calculateLoanStats = useCallback(() => {
    const activeLoans = loans.filter(loan => 
      loan.status?.toLowerCase() === 'active' || loan.status?.toLowerCase() === 'approved'
    );
    const pendingLoans = loans.filter(loan => 
      loan.status?.toLowerCase() === 'pending'
    );
    const completedLoans = loans.filter(loan => 
      loan.status?.toLowerCase() === 'completed' || loan.status?.toLowerCase() === 'paid'
    );
    const defaultedLoans = loans.filter(loan => 
      loan.status?.toLowerCase() === 'defaulted' || loan.status?.toLowerCase() === 'overdue'
    );
    
    const totalAmount = loans.reduce((sum, loan) => sum + (loan.principal || 0), 0);
    const activeAmount = activeLoans.reduce((sum, loan) => sum + (loan.principal || 0), 0);
    const pendingAmount = pendingLoans.reduce((sum, loan) => sum + (loan.principal || 0), 0);
    const defaultedAmount = defaultedLoans.reduce((sum, loan) => sum + (loan.remainingBalance || loan.principal || 0), 0);
    
    return {
      totalLoans: loans.length,
      activeLoans: activeLoans.length,
      pendingLoans: pendingLoans.length,
      completedLoans: completedLoans.length,
      defaultedLoans: defaultedLoans.length,
      totalAmount,
      activeAmount,
      pendingAmount,
      defaultedAmount,
    };
  }, [loans]);

  const stats = calculateLoanStats();

  const handleCreateLoan = async (loanData) => {
    try {
      setLoading(true);
      
      // Create loan via API (POST should work even if GET doesn't)
      let createdLoan;
      try {
        createdLoan = await loansService.createLoan(loanData);
      } catch (apiError) {
        console.log('API create failed, creating locally');
        createdLoan = { id: `loan-local-${Date.now()}` };
      }
      
      // Create local loan object
      const newLoan = {
        id: createdLoan.id || `loan-local-${Date.now()}`,
        memberId: loanData.memberId,
        principal: loanData.principal,
        annualInterestRate: loanData.annualInterestRate,
        termMonths: loanData.termMonths,
        startDateUtc: loanData.startDateUtc || new Date().toISOString(),
        status: 'pending',
        monthlyPayment: calculateMonthlyPayment(
          loanData.principal,
          loanData.annualInterestRate,
          loanData.termMonths
        ),
        remainingBalance: loanData.principal,
        purpose: loanData.purpose || 'Personal Loan',
        collateral: loanData.collateral || '',
        createdAt: new Date().toISOString(),
      };
      
      // Update local state
      const updatedLoans = [newLoan, ...loans];
      setLoans(updatedLoans);
      saveLoansToLocalStorage(updatedLoans);
      
      setShowRequestForm(false);
      showSnackbar('Loan request submitted successfully!', 'success');
      
    } catch (err) {
      console.error('Create loan error:', err);
      showSnackbar('Failed to create loan', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveLoan = async (loanId, approvalData) => {
    try {
      setLoading(true);
      
      // Try to approve via API
      try {
        await loansService.approveLoan(loanId, approvalData);
      } catch (apiError) {
        console.log('Approve API not available, updating locally');
      }
      
      // Update local state
      const updatedLoans = loans.map(loan => 
        loan.id === loanId ? { ...loan, status: 'approved' } : loan
      );
      
      setLoans(updatedLoans);
      saveLoansToLocalStorage(updatedLoans);
      
      setShowApproveForm(false);
      setLoanForApproval(null);
      showSnackbar('Loan approved successfully!', 'success');
    } catch (err) {
      console.error('Approve loan error:', err);
      showSnackbar('Failed to approve loan', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = (loan) => {
    setLoanForApproval(loan);
    setShowApproveForm(true);
  };

  const handleReject = async (loanId) => {
    if (window.confirm('Reject this loan application?')) {
      try {
        // Try to reject via API
        try {
          await loansService.rejectLoan(loanId);
        } catch (apiError) {
          console.log('Reject API not available, updating locally');
        }
        
        // Update local state
        const updatedLoans = loans.map(loan => 
          loan.id === loanId ? { ...loan, status: 'rejected' } : loan
        );
        
        setLoans(updatedLoans);
        saveLoansToLocalStorage(updatedLoans);
        
        showSnackbar('Loan rejected successfully!', 'success');
        
      } catch (err) {
        console.error('Reject loan error:', err);
        showSnackbar('Failed to reject loan', 'error');
      }
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const renderLoadingState = () => (
    <Card sx={{ borderRadius: 3, p: 4, textAlign: 'center' }}>
      <CircularProgress size={60} thickness={4} sx={{ mb: 3 }} />
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Loading loans data...
      </Typography>
      <LinearProgress sx={{ width: '60%', mx: 'auto', borderRadius: 1 }} />
    </Card>
  );

  const renderEmptyState = () => (
    <Card sx={{ borderRadius: 3, p: 6, textAlign: 'center' }}>
      <Avatar sx={{ 
        width: 80, 
        height: 80, 
        bgcolor: 'primary.light',
        color: 'primary.main',
        mb: 2,
        mx: 'auto'
      }}>
        <Money sx={{ fontSize: 40 }} />
      </Avatar>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        No loans found
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400, mx: 'auto' }}>
        {tabValue === 0 ? 'No pending loans for approval' :
         tabValue === 1 ? 'No active loans at the moment' :
         tabValue === 2 ? 'No completed loans yet' :
         tabValue === 3 ? 'No defaulted loans' :
         'No loans available. Start by requesting a new loan'}
      </Typography>
      <Stack direction="row" spacing={2} justifyContent="center">
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setShowRequestForm(true)}
          disabled={members.length === 0}
          sx={{ borderRadius: 2 }}
        >
          Request First Loan
        </Button>
        {(filters.search || filters.status !== 'all') && (
          <Button
            variant="outlined"
            onClick={() => setFilters({
              search: '',
              status: 'all',
              minAmount: '',
              maxAmount: '',
              sortBy: 'newest',
            })}
          >
            Clear Filters
          </Button>
        )}
      </Stack>
    </Card>
  );

  const StatCard = ({ title, value, change, icon, color, trend, subtitle }) => (
    <Grow in={true} timeout={500}>
      <Card sx={{ 
        height: '100%',
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        transition: 'all 0.3s',
        border: '1px solid',
        borderColor: 'divider',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
          borderColor: `${color}.main`,
        }
      }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Box>
              <Typography variant="h3" fontWeight={800} gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                {typeof value === 'number' && value > 1000 ? 
                  formatCurrency(value) : value}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="caption" color="text.secondary">
                  {subtitle}
                </Typography>
              )}
              {change && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                  {trend === 'up' ? (
                    <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
                  ) : trend === 'down' ? (
                    <TrendingDown sx={{ fontSize: 16, color: 'error.main' }} />
                  ) : null}
                  <Typography variant="caption" color={trend === 'up' ? 'success.main' : 'error.main'}>
                    {change}
                  </Typography>
                </Box>
              )}
            </Box>
            <Avatar sx={{ 
              bgcolor: `${color}.light`, 
              color: `${color}.main`,
              width: { xs: 48, sm: 56 },
              height: { xs: 48, sm: 56 },
            }}>
              {icon}
            </Avatar>
          </Stack>
        </CardContent>
      </Card>
    </Grow>
  );

  return (
    <Box sx={{ 
      p: { xs: 1, sm: 2, md: 3 },
      bgcolor: 'background.default',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <Grow in={true} timeout={300}>
        <Paper
          sx={{
            mb: 3,
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            boxShadow: '0 8px 32px rgba(102, 126, 234, 0.2)',
          }}
        >
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            justifyContent="space-between" 
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
          >
            <Box>
              <Typography variant="h4" component="h1" fontWeight={800} gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                💰 Loans Management
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Manage {stats.totalLoans} loans • {formatCurrency(stats.totalAmount)} total portfolio
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8, fontSize: { xs: '0.75rem', sm: '0.875rem' }, mt: 0.5 }}>
                {members.length} members available for loans
              </Typography>
            </Box>
            
            <Stack 
              direction="row" 
              spacing={1}
              sx={{ 
                width: { xs: '100%', sm: 'auto' },
                flexWrap: 'wrap',
                gap: 1
              }}
            >
              <Tooltip title="Refresh data">
                <IconButton
                  onClick={() => {
                    fetchMembers();
                    loadLoansFromLocalStorage();
                  }}
                  disabled={refreshing || loading}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                  }}
                >
                  <Refresh sx={{ 
                    animation: refreshing ? 'spin 1s linear infinite' : 'none',
                    '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } }
                  }} />
                </IconButton>
              </Tooltip>
              
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setShowRequestForm(true)}
                disabled={members.length === 0 || loading}
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  fontWeight: 600,
                  '&:hover': { 
                    bgcolor: 'grey.100',
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.3s',
                }}
              >
                Request Loan
              </Button>

              {members.length === 0 && (
                <Button
                  variant="outlined"
                  onClick={createSampleMembers}
                  sx={{
                    color: 'white',
                    borderColor: 'rgba(255,255,255,0.3)',
                    '&:hover': { 
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)',
                    },
                  }}
                >
                  Create Sample Members
                </Button>
              )}
            </Stack>
          </Stack>
        </Paper>
      </Grow>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Portfolio"
            value={stats.totalAmount}
            icon={<AccountBalance />}
            color="primary"
            subtitle={`${stats.totalLoans} loans`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Loans"
            value={stats.activeLoans}
            change={`${formatCurrency(stats.activeAmount)} outstanding`}
            icon={<TrendingUp />}
            color="success"
            trend="up"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Approval"
            value={stats.pendingLoans}
            icon={<Schedule />}
            color="warning"
            subtitle={`${formatCurrency(stats.pendingAmount)} requested`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="At Risk"
            value={stats.defaultedLoans}
            change={`${formatCurrency(stats.defaultedAmount)} overdue`}
            icon={<Warning />}
            color="error"
            trend="down"
          />
        </Grid>
      </Grid>

      {/* Main Content */}
      <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <CardContent sx={{ p: 0 }}>
          {/* Header with Tabs and Search */}
          <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <Tabs 
                  value={tabValue} 
                  onChange={(e, newValue) => setTabValue(newValue)}
                  variant={isMobile ? "scrollable" : "standard"}
                  scrollButtons={isMobile ? "auto" : false}
                  allowScrollButtonsMobile
                >
                  <Tab 
                    label={
                      <Badge badgeContent={stats.pendingLoans} color="warning">
                        <span>Pending</span>
                      </Badge>
                    } 
                  />
                  <Tab 
                    label={
                      <Badge badgeContent={stats.activeLoans} color="success">
                        <span>Active</span>
                      </Badge>
                    } 
                  />
                  <Tab 
                    label={
                      <Badge badgeContent={stats.completedLoans} color="info">
                        <span>Completed</span>
                      </Badge>
                    } 
                  />
                  <Tab 
                    label={
                      <Badge badgeContent={stats.defaultedLoans} color="error">
                        <span>Defaulted</span>
                      </Badge>
                    } 
                  />
                  <Tab label="All Loans" />
                </Tabs>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Stack direction="row" spacing={1}>
                  <TextField
                    fullWidth
                    placeholder="Search loans..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    variant="outlined"
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 2 }
                    }}
                  />
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={filters.status}
                      label="Status"
                      onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="approved">Approved</MenuItem>
                      <MenuItem value="completed">Completed</MenuItem>
                      <MenuItem value="paid">Paid</MenuItem>
                      <MenuItem value="rejected">Rejected</MenuItem>
                      <MenuItem value="defaulted">Defaulted</MenuItem>
                      <MenuItem value="overdue">Overdue</MenuItem>
                    </Select>
                  </FormControl>
                </Stack>
              </Grid>
            </Grid>
          </Box>

          {/* Loans Table */}
          {loading ? renderLoadingState() : 
           filteredLoans.length === 0 ? renderEmptyState() : (
            <>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>LOAN DETAILS</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>MEMBER</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>AMOUNT</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>TERM</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>STATUS</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>ACTIONS</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredLoans
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((loan) => (
                      <TableRow key={loan.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                        <TableCell>
                          <Box>
                            <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                              {loan.purpose || 'Personal Loan'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              ID: {loan.id?.substring(0, 8) || 'N/A'}...
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Started: {formatDate(loan.startDateUtc)}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Avatar sx={{ 
                              width: 32, 
                              height: 32,
                              bgcolor: getMemberColor(loan.memberId),
                              fontSize: '0.8rem',
                              fontWeight: 'bold'
                            }}>
                              {getMemberAvatar(loan.memberId)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={500}>
                                {getMemberName(loan.memberId)}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="h6" fontWeight={700} color="primary">
                            {formatCurrency(loan.principal)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatCurrency(loan.monthlyPayment || 0)}/month
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {loan.termMonths || 0} months
                            </Typography>
                            <LinearProgress 
                              variant="determinate" 
                              value={loan.remainingBalance ? 
                                ((loan.principal - loan.remainingBalance) / loan.principal * 100) : 0}
                              sx={{ 
                                height: 6, 
                                borderRadius: 3,
                                mt: 0.5,
                                bgcolor: 'grey.200',
                                '& .MuiLinearProgress-bar': {
                                  bgcolor: loan.status?.toLowerCase() === 'completed' ? 'success.main' : 
                                         loan.status?.toLowerCase() === 'defaulted' ? 'error.main' : 'primary.main',
                                  borderRadius: 3,
                                }
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          {getStatusChip(loan.status)}
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Tooltip title="View Details">
                              <IconButton
                                size="small"
                                color="info"
                                onClick={() => {
                                  // You can implement a details view here
                                  showSnackbar('View details coming soon', 'info');
                                }}
                                sx={{ 
                                  bgcolor: 'info.light', 
                                  color: 'info.main',
                                  '&:hover': { bgcolor: 'info.main', color: 'white' }
                                }}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            {(loan.status?.toLowerCase() === 'pending') && (
                              <>
                                <Tooltip title="Approve Loan">
                                  <IconButton
                                    size="small"
                                    color="success"
                                    onClick={() => handleApprove(loan)}
                                    sx={{ 
                                      bgcolor: 'success.light', 
                                      color: 'success.main',
                                      '&:hover': { bgcolor: 'success.main', color: 'white' }
                                    }}
                                  >
                                    <CheckCircle fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Reject">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleReject(loan.id)}
                                    sx={{ 
                                      bgcolor: 'error.light', 
                                      color: 'error.main',
                                      '&:hover': { bgcolor: 'error.main', color: 'white' }
                                    }}
                                  >
                                    <Cancel fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              
              <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <TablePagination
                  component="div"
                  count={filteredLoans.length}
                  page={page}
                  onPageChange={handleChangePage}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  labelRowsPerPage="Rows per page:"
                  sx={{ '& .MuiTablePagination-toolbar': { px: 0 } }}
                />
              </Box>
            </>
          )}
        </CardContent>
      </Card>

      {/* Speed Dial for Mobile Actions */}
      {isMobile && (
        <Fab
          color="primary"
          aria-label="add"
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            bgcolor: 'primary.main',
            '&:hover': { bgcolor: 'primary.dark' }
          }}
          onClick={() => setShowRequestForm(true)}
          disabled={members.length === 0}
        >
          <Add />
        </Fab>
      )}

      {/* New Loan Modals */}
      {showRequestForm && (
        <RequestLoan
          members={members}
          onClose={() => setShowRequestForm(false)}
          onSubmit={handleCreateLoan}
        />
      )}

      {showApproveForm && (
        <ApproveLoan
          loan={loanForApproval}
          members={members}
          onClose={() => {
            setShowApproveForm(false);
            setLoanForApproval(null);
          }}
          onApprove={handleApproveLoan}
        />
      )}

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={snackbarSeverity}
          variant="filled"
          sx={{ borderRadius: 2 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Loans;