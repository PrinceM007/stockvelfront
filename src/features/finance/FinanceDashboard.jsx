import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  alpha,
  useTheme,
  Tooltip,
  LinearProgress,
  Skeleton,
  Alert,
  Chip,
  Divider,
  useMediaQuery,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Receipt,
  AttachMoney,
  BarChart,
  Download,
  MoreVert,
  Payment,
  AccountBalanceWallet,
  MonetizationOn,
  ArrowForward,
  Visibility,
  People,
  Refresh,
  ErrorOutline,
  WarningAmber,
  CheckCircle,
  TrendingFlat,
} from '@mui/icons-material';
import api from '../../api/axios';

const FinanceDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [dataStatus, setDataStatus] = useState({
    contributions: 'pending',
    members: 'pending',
    invoices: 'pending',
    loans: 'warning',
  });
  const [financeData, setFinanceData] = useState({
    totalContributions: 0,
    totalMembers: 0,
    outstandingInvoices: 0,
    totalLoans: 0,
    recentTransactions: [],
    monthlyTrend: [],
    avgContribution: 0,
    lastUpdated: null,
  });
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    fetchFinanceData();
    
    // Auto-refresh every 2 minutes
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchFinanceData(true);
      }
    }, 120000);
    
    return () => clearInterval(interval);
  }, []);

  // Direct API calls based on your Swagger documentation
  const fetchMembers = async () => {
    try {
      console.log('📋 Fetching members...');
      const response = await api.get('/api/Members', {
        params: { 
          page: 1, 
          pageSize: 100,
          _: Date.now() // Cache buster
        }
      });
      
      console.log('✅ Members API response:', response.data);
      const members = response.data?.items || [];
      console.log(`✅ Fetched ${members.length} members`);
      return members;
    } catch (error) {
      console.error('❌ Error fetching members:', error);
      throw error;
    }
  };

  const fetchContributions = async () => {
    try {
      console.log('💰 Fetching contributions...');
      const response = await api.get('/api/Contributions', {
        params: { 
          take: 100,
          _: Date.now()
        }
      });
      
      const contributions = Array.isArray(response.data) ? response.data : [];
      console.log(`✅ Fetched ${contributions.length} contributions`);
      return contributions;
    } catch (error) {
      console.error('❌ Error fetching contributions:', error);
      // Return empty array to continue with other data
      return [];
    }
  };

  const fetchInvoices = async () => {
    try {
      console.log('🧾 Fetching invoices...');
      
      // Since we need to get all invoices, we'll fetch members first
      // then get invoices for each member
      const members = await fetchMembers();
      let allInvoices = [];
      
      // Fetch invoices for the first 5 members to avoid too many requests
      const membersToFetch = members.slice(0, 5);
      
      for (const member of membersToFetch) {
        try {
          const response = await api.get(`/api/Invoices/member/${member.id}`);
          if (Array.isArray(response.data)) {
            const memberInvoices = response.data
              .filter(invoice => invoice.status === 'pending' || invoice.status === 'unpaid')
              .map(invoice => ({
                ...invoice,
                memberId: member.id,
                memberName: `${member.firstName} ${member.lastName}`
              }));
            allInvoices = [...allInvoices, ...memberInvoices];
          }
        } catch (error) {
          console.warn(`⚠️ Could not fetch invoices for member ${member.id}:`, error.message);
        }
      }
      
      console.log(`✅ Found ${allInvoices.length} outstanding invoices`);
      return allInvoices;
    } catch (error) {
      console.error('❌ Error fetching invoices:', error);
      return [];
    }
  };

  const fetchFinanceData = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
        setError('');
      } else {
        setRefreshing(true);
      }

      console.log('🚀 Fetching finance data...');

      // Fetch all data
      const [members, contributions, invoices] = await Promise.all([
        fetchMembers(),
        fetchContributions(),
        fetchInvoices(),
      ]);

      // Update data status
      setDataStatus({
        contributions: contributions.length > 0 ? 'success' : 'partial',
        members: members.length > 0 ? 'success' : 'partial',
        invoices: invoices.length > 0 ? 'success' : 'partial',
        loans: 'warning', // Loans endpoint not available via GET
      });

      // Calculate metrics
      const totalContributions = contributions.reduce((sum, c) => sum + (c.amount || 0), 0);
      const avgContribution = contributions.length > 0 ? totalContributions / contributions.length : 0;
      
      // Calculate outstanding invoices
      const outstandingInvoices = invoices.reduce((sum, invoice) => {
        return sum + (invoice.balance || invoice.totalAmount || 0);
      }, 0);

      // Get recent transactions (last 5 contributions)
      const recentTransactions = contributions
        .sort((a, b) => {
          try {
            const dateA = a.date ? new Date(a.date).getTime() : 0;
            const dateB = b.date ? new Date(b.date).getTime() : 0;
            return dateB - dateA;
          } catch {
            return 0;
          }
        })
        .slice(0, 5)
        .map(contribution => ({
          id: contribution.id,
          type: 'Contribution',
          amount: contribution.amount || 0,
          date: contribution.date || new Date().toISOString(),
          description: contribution.notes || 'Contribution',
          status: 'completed',
          memberId: contribution.memberId,
        }));

      // Calculate monthly trend
      const monthlyTrend = calculateMonthlyTrend(contributions);

      setFinanceData({
        totalContributions,
        totalMembers: members.length,
        outstandingInvoices,
        totalLoans: 0, // Loans data not available
        recentTransactions,
        monthlyTrend,
        avgContribution,
        lastUpdated: new Date().toISOString(),
      });

      console.log('✅ Finance data loaded successfully');
    } catch (err) {
      console.error('❌ Error fetching finance data:', err);
      setError('Failed to load financial data. Please try again.');
      
      // Set error status
      setDataStatus({
        contributions: 'error',
        members: 'error',
        invoices: 'error',
        loans: 'error',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateMonthlyTrend = (contributions) => {
    const months = [];
    const now = new Date();
    
    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const monthlyTotal = contributions.reduce((sum, c) => {
        try {
          const contributionDate = new Date(c.date);
          if (contributionDate >= monthStart && contributionDate <= monthEnd) {
            return sum + (c.amount || 0);
          }
        } catch (e) {
          // Skip invalid dates
        }
        return sum;
      }, 0);
      
      const prevMonth = months[months.length - 1];
      const trend = prevMonth ? monthlyTotal - prevMonth.amount : 0;
      const trendPercent = prevMonth && prevMonth.amount > 0 
        ? (trend / prevMonth.amount) * 100 
        : monthlyTotal > 0 ? 100 : 0;
      
      months.push({
        month: date.toLocaleString('default', { month: 'short' }),
        amount: monthlyTotal,
        year: date.getFullYear(),
        trend: trend,
        trendPercent: trendPercent,
      });
    }
    
    return months;
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleRefresh = () => {
    fetchFinanceData();
  };

  const handleExport = () => {
    try {
      const csvContent = [
        ['Metric', 'Value'],
        ['Total Contributions', formatCurrency(financeData.totalContributions)],
        ['Total Members', financeData.totalMembers],
        ['Outstanding Invoices', formatCurrency(financeData.outstandingInvoices)],
        ['Total Active Loans', formatCurrency(financeData.totalLoans)],
        ['Average Contribution', formatCurrency(financeData.avgContribution)],
        ['Last Updated', new Date(financeData.lastUpdated).toLocaleString()],
        [],
        ['Month', 'Contributions', 'Trend', 'Trend %'],
        ...financeData.monthlyTrend.map(m => [
          `${m.month} ${m.year}`, 
          formatCurrency(m.amount), 
          formatCurrency(m.trend),
          `${m.trendPercent.toFixed(1)}%`
        ]),
        [],
        ['Recent Transactions'],
        ['Date', 'Description', 'Amount', 'Status'],
        ...financeData.recentTransactions.map(t => [
          new Date(t.date).toLocaleDateString(),
          t.description,
          formatCurrency(t.amount),
          t.status
        ]),
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `finance-dashboard-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      handleMenuClose();
      
      // Show success message
      setError('');
      setTimeout(() => {
        setError('Report exported successfully');
        setTimeout(() => setError(''), 3000);
      }, 100);
    } catch (err) {
      console.error('Error exporting data:', err);
      setError('Failed to export data. Please try again.');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatCompactCurrency = (amount) => {
    if (amount >= 1000000) {
      return `R${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
      return `R${(amount / 1000).toFixed(1)}K`;
    }
    return formatCurrency(amount);
  };

  const getDataStatusIcon = (status) => {
    switch (status) {
      case 'loading':
        return <Refresh fontSize="small" sx={{ animation: 'spin 2s linear infinite' }} />;
      case 'error':
        return <ErrorOutline fontSize="small" color="error" />;
      case 'warning':
        return <WarningAmber fontSize="small" color="warning" />;
      case 'partial':
        return <CheckCircle fontSize="small" color="info" />;
      case 'success':
        return <CheckCircle fontSize="small" color="success" />;
      default:
        return null;
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'loading': return 'Loading...';
      case 'error': return 'Failed to load';
      case 'warning': return 'API not available';
      case 'partial': return 'Limited data';
      case 'success': return 'Loaded successfully';
      default: return 'Unknown';
    }
  };

  const financeCards = [
    {
      title: 'Total Contributions',
      value: formatCurrency(financeData.totalContributions),
      subtitle: `${financeData.recentTransactions.length} recent transactions`,
      icon: <AccountBalance />,
      color: 'success',
      path: '/contributions',
      status: dataStatus.contributions,
      change: financeData.monthlyTrend.length > 1 
        ? `${financeData.monthlyTrend[financeData.monthlyTrend.length - 1].trendPercent >= 0 ? '+' : ''}${financeData.monthlyTrend[financeData.monthlyTrend.length - 1].trendPercent.toFixed(1)}%`
        : '0%',
      changePositive: financeData.monthlyTrend.length > 1 
        ? financeData.monthlyTrend[financeData.monthlyTrend.length - 1].trendPercent >= 0
        : true,
    },
    {
      title: 'Total Members',
      value: financeData.totalMembers,
      subtitle: 'Active contributing members',
      icon: <People />,
      color: 'primary',
      path: '/members',
      status: dataStatus.members,
    },
    {
      title: 'Outstanding Invoices',
      value: formatCurrency(financeData.outstandingInvoices),
      subtitle: `${financeData.outstandingInvoices > 0 ? 'Requires attention' : 'All invoices settled'}`,
      icon: <Receipt />,
      color: 'warning',
      path: '/finance/reconciliation',
      status: dataStatus.invoices,
    },
    {
      title: 'Active Loans',
      value: 'N/A',
      subtitle: 'API endpoint not available',
      icon: <AttachMoney />,
      color: 'info',
      path: '/loans',
      status: dataStatus.loans,
      disabled: true,
    },
  ];

  const quickActions = [
    {
      title: 'Record Contribution',
      description: 'Add new member contribution',
      icon: <Payment />,
      path: '/contributions/new',
      color: 'success',
    },
    {
      title: 'View Members',
      description: 'Manage all members',
      icon: <People />,
      path: '/members',
      color: 'primary',
    },
    {
      title: 'Financial Reports',
      description: 'Generate detailed reports',
      icon: <BarChart />,
      path: '/finance/reports',
      color: 'warning',
    },
    {
      title: 'Account Reconciliation',
      description: 'Review transactions',
      icon: <AccountBalanceWallet />,
      path: '/finance/reconciliation',
      color: 'info',
    },
  ];

  const StatCard = ({ card }) => (
    <Card 
      sx={{ 
        height: '100%',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: card.disabled ? 'default' : 'pointer',
        position: 'relative',
        overflow: 'visible',
        opacity: card.disabled ? 0.7 : 1,
        '&:hover': !card.disabled && { 
          transform: 'translateY(-4px)',
          boxShadow: theme.shadows[4],
        }
      }}
      onClick={() => !card.disabled && navigate(card.path)}
    >
      <CardContent sx={{ position: 'relative' }}>
        {card.status === 'error' && (
          <Tooltip title="Failed to load data">
            <ErrorOutline 
              color="error" 
              sx={{ 
                position: 'absolute', 
                top: 12, 
                right: 12,
                fontSize: 16,
              }} 
            />
          </Tooltip>
        )}
        
        {card.status === 'warning' && (
          <Tooltip title="API endpoint not available">
            <WarningAmber 
              color="warning" 
              sx={{ 
                position: 'absolute', 
                top: 12, 
                right: 12,
                fontSize: 16,
              }} 
            />
          </Tooltip>
        )}
        
        {card.status === 'partial' && (
          <Tooltip title="Limited data available">
            <CheckCircle 
              color="info" 
              sx={{ 
                position: 'absolute', 
                top: 12, 
                right: 12,
                fontSize: 16,
              }} 
            />
          </Tooltip>
        )}
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography color="text.secondary" variant="body2" gutterBottom>
              {card.title}
            </Typography>
            {card.status === 'loading' ? (
              <Skeleton variant="text" width={120} height={40} />
            ) : (
              <Typography variant="h4" fontWeight="800" gutterBottom>
                {card.value}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {card.subtitle}
            </Typography>
          </Box>
          <Avatar sx={{ 
            bgcolor: alpha(theme.palette[card.color].main, 0.1), 
            color: theme.palette[card.color].main,
            width: 56,
            height: 56,
          }}>
            {card.icon}
          </Avatar>
        </Box>
        
        {card.change && card.status !== 'loading' && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {card.changePositive ? (
              <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
            ) : card.change.includes('0%') ? (
              <TrendingFlat sx={{ fontSize: 16, color: 'text.secondary' }} />
            ) : (
              <TrendingDown sx={{ fontSize: 16, color: 'error.main' }} />
            )}
            <Typography 
              variant="caption" 
              color={
                card.changePositive ? 'success.main' : 
                card.change.includes('0%') ? 'text.secondary' : 'error.main'
              } 
              fontWeight="500"
            >
              {card.change} from last month
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const QuickActionCard = ({ action }) => (
    <Card 
      sx={{ 
        height: '100%',
        transition: 'transform 0.2s',
        cursor: 'pointer',
        border: 1,
        borderColor: 'divider',
        '&:hover': { 
          transform: 'translateY(-2px)',
          borderColor: theme.palette[action.color].main,
          bgcolor: alpha(theme.palette[action.color].main, 0.02),
        }
      }}
      onClick={() => navigate(action.path)}
    >
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ 
            bgcolor: alpha(theme.palette[action.color].main, 0.1), 
            color: theme.palette[action.color].main,
            width: 48,
            height: 48,
          }}>
            {action.icon}
          </Avatar>
          <Box flex={1}>
            <Typography variant="body1" fontWeight="600" sx={{ fontSize: '0.95rem' }}>
              {action.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {action.description}
            </Typography>
          </Box>
          <ArrowForward sx={{ color: 'text.secondary', fontSize: 18 }} />
        </Box>
      </CardContent>
    </Card>
  );

  const DataStatusIndicator = () => {
    const anyError = Object.values(dataStatus).some(status => status === 'error');
    const anyWarning = Object.values(dataStatus).some(status => status === 'warning');
    const anyLoading = Object.values(dataStatus).some(status => status === 'loading');
    const anyPartial = Object.values(dataStatus).some(status => status === 'partial');

    if (!anyError && !anyWarning && !anyPartial) return null;

    let severity = 'info';
    let message = '';
    
    if (anyLoading) {
      severity = 'info';
      message = 'Loading data...';
    } else if (anyError) {
      severity = 'error';
      message = 'Some data failed to load';
    } else if (anyWarning) {
      severity = 'warning';
      message = 'Some features are limited';
    } else if (anyPartial) {
      severity = 'info';
      message = 'Limited data available';
    }

    return (
      <Alert 
        severity={severity}
        sx={{ 
          mb: 3, 
          borderRadius: 2,
          alignItems: 'center',
        }}
        icon={anyLoading ? <Refresh sx={{ animation: 'spin 2s linear infinite' }} /> : undefined}
        action={
          <Button 
            size="small" 
            variant="outlined" 
            onClick={handleRefresh}
            sx={{ ml: 2 }}
          >
            Refresh
          </Button>
        }
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="body2">
            {message}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
            {Object.entries(dataStatus).map(([key, status]) => (
              <Tooltip key={key} title={`${key}: ${getStatusMessage(status)}`}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {getDataStatusIcon(status)}
                </Box>
              </Tooltip>
            ))}
          </Box>
        </Box>
      </Alert>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between', 
        alignItems: { xs: 'flex-start', sm: 'center' },
        mb: 3,
        gap: 2
      }}>
        <Box>
          <Typography variant="h4" component="h1" fontWeight="600" gutterBottom>
            Financial Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {financeData.lastUpdated && `Last updated: ${formatDate(financeData.lastUpdated)}`}
            {!financeData.lastUpdated && 'Loading...'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Tooltip title="Refresh Data">
            <IconButton
              onClick={handleRefresh}
              disabled={refreshing || loading}
              sx={{ 
                border: 1, 
                borderColor: 'divider',
                borderRadius: 2,
                ...((refreshing || loading) && { 
                  animation: 'spin 2s linear infinite',
                  '@keyframes spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' }
                  }
                })
              }}
            >
              <Refresh />
            </IconButton>
          </Tooltip>
          <Tooltip title="Export Report">
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={handleExport}
              sx={{ 
                borderRadius: 2,
                borderColor: 'divider',
              }}
            >
              {isMobile ? '' : 'Export'}
            </Button>
          </Tooltip>
          <Tooltip title="More options">
            <IconButton
              onClick={handleMenuClick}
              sx={{ 
                border: 1, 
                borderColor: 'divider',
                borderRadius: 2
              }}
            >
              <MoreVert />
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: {
                mt: 1,
                minWidth: 200,
                borderRadius: 2,
                boxShadow: theme.shadows[3],
              }
            }}
          >
            <MenuItem onClick={() => { navigate('/finance/reports'); handleMenuClose(); }}>
              <BarChart sx={{ mr: 2, fontSize: 20 }} />
              Financial Reports
            </MenuItem>
            <MenuItem onClick={() => { navigate('/finance/reconciliation'); handleMenuClose(); }}>
              <AccountBalanceWallet sx={{ mr: 2, fontSize: 20 }} />
              Reconciliation
            </MenuItem>
            <MenuItem onClick={handleExport}>
              <Download sx={{ mr: 2, fontSize: 20 }} />
              Export Report
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert 
          severity="error"
          sx={{ 
            mb: 3, 
            borderRadius: 2,
          }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      <DataStatusIndicator />

      {/* Quick Actions */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {quickActions.map((action, index) => (
          <Grid key={index} item xs={12} sm={6} md={3}>
            <QuickActionCard action={action} />
          </Grid>
        ))}
      </Grid>

      {/* Finance Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {financeCards.map((card, index) => (
          <Grid key={index} item xs={12} sm={6} md={3}>
            <StatCard card={card} />
          </Grid>
        ))}
      </Grid>

      {/* Recent Transactions & Monthly Trend */}
      <Grid container spacing={3}>
        {/* Recent Transactions */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ 
            height: '100%',
            borderRadius: 3,
          }}>
            <CardContent>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                mb: 3 
              }}>
                <Typography variant="h6" fontWeight="600">
                  Recent Transactions
                </Typography>
                <Button 
                  variant="text" 
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/contributions')}
                  size="small"
                  sx={{ borderRadius: 2 }}
                >
                  View All
                </Button>
              </Box>
              
              {loading ? (
                <Box sx={{ p: 2 }}>
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} height={60} sx={{ mb: 1, borderRadius: 2 }} />
                  ))}
                </Box>
              ) : financeData.recentTransactions.length === 0 ? (
                <Box sx={{ 
                  p: 4, 
                  textAlign: 'center',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.background.default, 0.5)
                }}>
                  <Receipt sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography color="text.secondary" gutterBottom>
                    No recent transactions
                  </Typography>
                  <Button 
                    variant="outlined" 
                    size="small"
                    onClick={() => navigate('/contributions/new')}
                    sx={{ mt: 1 }}
                  >
                    Record First Transaction
                  </Button>
                </Box>
              ) : (
                <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {financeData.recentTransactions.map((transaction, index) => (
                    <React.Fragment key={transaction.id}>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          py: 2,
                          px: 1,
                          borderRadius: 2,
                          '&:hover': {
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                          },
                          cursor: 'pointer',
                          transition: 'background-color 0.2s',
                        }}
                        onClick={() => navigate(`/contributions/${transaction.id}`)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                          <Avatar sx={{ 
                            bgcolor: alpha(theme.palette.success.main, 0.1), 
                            color: theme.palette.success.main,
                            width: 40,
                            height: 40,
                            fontSize: 16,
                          }}>
                            <Payment />
                          </Avatar>
                          <Box flex={1} sx={{ minWidth: 0 }}>
                            <Typography variant="body2" fontWeight="600" noWrap>
                              {transaction.type}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {transaction.description}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Box sx={{ textAlign: 'right', minWidth: 100, mx: 2 }}>
                          <Typography variant="body2" fontWeight="600" color="success.main">
                            {formatCurrency(transaction.amount)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(transaction.date)}
                          </Typography>
                        </Box>
                        
                        <IconButton size="small" sx={{ ml: 'auto' }}>
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Box>
                      {index < financeData.recentTransactions.length - 1 && (
                        <Divider sx={{ mx: 1 }} />
                      )}
                    </React.Fragment>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Trend */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ 
            height: '100%',
            borderRadius: 3,
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="600">
                  Monthly Trend
                </Typography>
                <Chip
                  label="6 Months"
                  size="small"
                  sx={{ borderRadius: 1 }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Contribution trends over time
              </Typography>
              
              {loading ? (
                <Box sx={{ p: 2 }}>
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} height={40} sx={{ mb: 1, borderRadius: 2 }} />
                  ))}
                </Box>
              ) : financeData.monthlyTrend.length === 0 ? (
                <Typography color="text.secondary" sx={{ p: 4, textAlign: 'center' }}>
                  No trend data available
                </Typography>
              ) : (
                <Box sx={{ mt: 2 }}>
                  {financeData.monthlyTrend.map((month, index) => {
                    const maxAmount = Math.max(...financeData.monthlyTrend.map(m => m.amount));
                    const progressValue = maxAmount > 0 ? (month.amount / maxAmount) * 100 : 0;
                    
                    return (
                      <Box
                        key={index}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          py: 1.5,
                          borderBottom: index < financeData.monthlyTrend.length - 1 ? '1px solid' : 'none',
                          borderColor: 'divider',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                          <Typography variant="body2" fontWeight="500" sx={{ width: 60 }}>
                            {month.month}
                          </Typography>
                          <Box sx={{ flex: 1 }}>
                            <LinearProgress 
                              variant="determinate" 
                              value={progressValue}
                              sx={{ 
                                height: 8,
                                borderRadius: 4,
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                '& .MuiLinearProgress-bar': {
                                  borderRadius: 4,
                                  bgcolor: month.trend >= 0 ? theme.palette.success.main : theme.palette.error.main,
                                }
                              }}
                            />
                          </Box>
                        </Box>
                        <Box sx={{ textAlign: 'right', minWidth: 100 }}>
                          <Typography variant="body2" fontWeight="600">
                            {formatCompactCurrency(month.amount)}
                          </Typography>
                          <Typography 
                            variant="caption" 
                            color={month.trend >= 0 ? 'success.main' : 'error.main'}
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                          >
                            {month.trend >= 0 ? 
                              <TrendingUp fontSize="inherit" /> : 
                              <TrendingDown fontSize="inherit" />
                            }
                            {formatCompactCurrency(Math.abs(month.trend))}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
              
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
                <Chip
                  icon={financeData.totalContributions > 0 ? <TrendingUp /> : <TrendingDown />}
                  label={financeData.totalContributions > 0 ? 'Positive Growth' : 'No Activity'}
                  color={financeData.totalContributions > 0 ? 'success' : 'default'}
                  variant="outlined"
                  sx={{ 
                    borderRadius: 2,
                    fontWeight: 500,
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Financial Health Status */}
      <Card sx={{ 
        mt: 3, 
        borderRadius: 3,
      }}>
        <CardContent>
          <Typography variant="h6" fontWeight="600" gutterBottom>
            Financial Health Status
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2, 
                p: 2,
                borderRadius: 2,
                border: 1,
                borderColor: 'divider',
                bgcolor: alpha(theme.palette.success.main, 0.02),
              }}>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.success.main, 0.1), 
                  color: theme.palette.success.main 
                }}>
                  <TrendingUp />
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight="600">
                    Contributions Tracking
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {financeData.totalContributions > 0 
                      ? `${financeData.recentTransactions.length} recent transactions` 
                      : 'No contributions recorded'}
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2, 
                p: 2,
                borderRadius: 2,
                border: 1,
                borderColor: 'divider',
                bgcolor: alpha(theme.palette.info.main, 0.02),
              }}>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.info.main, 0.1), 
                  color: theme.palette.info.main 
                }}>
                  <AccountBalance />
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight="600">
                    Data Integrity
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {Object.values(dataStatus).every(s => s === 'success' || s === 'partial') 
                      ? 'All available data loaded' 
                      : 'Some data sources need attention'}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
          
          {financeData.avgContribution > 0 && (
            <Box sx={{ 
              mt: 2, 
              p: 2, 
              borderRadius: 2,
              bgcolor: alpha(theme.palette.warning.main, 0.05),
              border: 1,
              borderColor: alpha(theme.palette.warning.main, 0.2),
            }}>
              <Typography variant="body2" fontWeight="600" gutterBottom>
                Average Contribution Per Transaction
              </Typography>
              <Typography variant="h5" color="warning.main">
                {formatCurrency(financeData.avgContribution)}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default FinanceDashboard;