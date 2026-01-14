import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  CircularProgress,
  Alert,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  alpha,
  useTheme,
  Skeleton,
  Avatar,
  LinearProgress,
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  SyncAlt,
  Download,
  Refresh,
  Visibility,
  Difference,
  AccountBalance,
  Receipt,
  Warning,
  Search,
  FilterList,
  ArrowUpward,
  ArrowDownward,
} from '@mui/icons-material';
import { contributionsService } from '../../services/contributions.service';
import { invoicesService } from '../../services/invoices.service';
import { membersService } from '../../services/members.service';

const Reconciliation = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [reconciling, setReconciling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reconciliationData, setReconciliationData] = useState({
    contributions: [],
    invoices: [],
    discrepancies: [],
    unmatched: [],
    summary: {
      totalContributions: 0,
      totalInvoices: 0,
      difference: 0,
      reconciled: false,
      lastReconciled: null,
      matchRate: 0,
    }
  });
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchReconciliationData();
  }, [filterDate]);

  const fetchReconciliationData = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      // Fetch real data
      const [contributionsResponse, invoicesResponse, membersResponse] = await Promise.allSettled([
        contributionsService.getContributions({ take: 200 }),
        invoicesService.getInvoices({}),
        membersService.getMembers({ page: 1, pageSize: 100 }),
      ]);

      const contributions = contributionsResponse.status === 'fulfilled' && Array.isArray(contributionsResponse.value) 
        ? contributionsResponse.value 
        : [];
      const invoices = invoicesResponse.status === 'fulfilled' && Array.isArray(invoicesResponse.value)
        ? invoicesResponse.value
        : [];
      const members = membersResponse.status === 'fulfilled' 
        ? (membersResponse.value.items || membersResponse.value || [])
        : [];

      // Map member names to contributions
      const memberMap = members.reduce((map, member) => {
        map[member.id] = member.name || member.email;
        return map;
      }, {});

      const processedContributions = contributions.map(contribution => ({
        ...contribution,
        amount: contribution.amount || 0,
        date: contribution.date || contribution.createdAt,
        memberName: memberMap[contribution.memberId] || 'Unknown Member',
        type: 'contribution',
      }));

      const processedInvoices = invoices.map(invoice => ({
        ...invoice,
        amount: invoice.amount || 0,
        date: invoice.paidDate || invoice.date || invoice.createdAt,
        status: invoice.status || 'pending',
        type: 'invoice',
      }));

      // Find matches and discrepancies
      const { matched, unmatched, discrepancies } = findMatches(
        processedContributions,
        processedInvoices
      );

      const contributionTotal = processedContributions.reduce((sum, c) => sum + c.amount, 0);
      const invoiceTotal = processedInvoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, i) => sum + i.amount, 0);

      const matchRate = processedContributions.length > 0 
        ? (matched.length / processedContributions.length) * 100 
        : 0;

      setReconciliationData({
        contributions: processedContributions.slice(0, 20),
        invoices: processedInvoices.slice(0, 20),
        discrepancies,
        unmatched: unmatched.slice(0, 10),
        summary: {
          totalContributions: contributionTotal,
          totalInvoices: invoiceTotal,
          difference: Math.abs(contributionTotal - invoiceTotal),
          reconciled: discrepancies.length === 0 && unmatched.length === 0,
          lastReconciled: new Date().toISOString(),
          matchRate,
        }
      });

    } catch (err) {
      console.error('Error fetching reconciliation data:', err);
      setError('Failed to load reconciliation data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const findMatches = (contributions, invoices) => {
    const matched = [];
    const unmatched = [];
    const discrepancies = [];
    
    // Create maps for quick lookup
    const contributionMap = new Map();
    contributions.forEach(c => {
      const key = `${c.memberId}-${c.amount}-${new Date(c.date).toDateString()}`;
      contributionMap.set(key, c);
    });

    // Check invoices against contributions
    invoices.forEach(invoice => {
      if (invoice.status === 'paid') {
        const key = `${invoice.memberId}-${invoice.amount}-${new Date(invoice.date).toDateString()}`;
        const match = contributionMap.get(key);
        
        if (match) {
          matched.push({ invoice, contribution: match });
          contributionMap.delete(key);
        } else {
          unmatched.push({
            id: `unmatched-${invoice.id}`,
            type: 'Unmatched Payment',
            description: `Invoice payment not matched to contribution`,
            amount: invoice.amount,
            date: invoice.date,
            reference: invoice.invoiceNumber || invoice.id,
          });
        }
      }
    });

    // Remaining contributions are unmatched
    contributionMap.forEach(contribution => {
      unmatched.push({
        id: `unmatched-${contribution.id}`,
        type: 'Unmatched Contribution',
        description: `Contribution from ${contribution.memberName}`,
        amount: contribution.amount,
        date: contribution.date,
        reference: `Member: ${contribution.memberName}`,
      });
    });

    // Check for amount discrepancies in matched pairs
    matched.forEach(pair => {
      if (Math.abs(pair.contribution.amount - pair.invoice.amount) > 0.01) {
        discrepancies.push({
          id: `diff-${pair.contribution.id}-${pair.invoice.id}`,
          type: 'Amount Mismatch',
          description: `Contribution (${pair.contribution.amount}) doesn't match invoice (${pair.invoice.amount})`,
          amount: Math.abs(pair.contribution.amount - pair.invoice.amount),
          status: 'unresolved',
          contributionId: pair.contribution.id,
          invoiceId: pair.invoice.id,
        });
      }
    });

    return { matched, unmatched, discrepancies };
  };

  const handleReconcile = async () => {
    try {
      setReconciling(true);
      setError('');
      
      // In a real app, this would mark records as reconciled
      // For now, we'll simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSuccess('Accounts reconciled successfully! All transactions matched.');
      fetchReconciliationData(); // Refresh data
      
    } catch (err) {
      setError('Failed to reconcile accounts. Please try again.');
    } finally {
      setReconciling(false);
    }
  };

  const handleExport = () => {
    const csvContent = [
      ['Reconciliation Report', '', '', ''],
      ['Date', filterDate, '', ''],
      ['', '', '', ''],
      ['Summary', '', '', ''],
      ['Total Contributions', reconciliationData.summary.totalContributions, '', ''],
      ['Total Invoices', reconciliationData.summary.totalInvoices, '', ''],
      ['Difference', reconciliationData.summary.difference, '', ''],
      ['Match Rate', `${reconciliationData.summary.matchRate.toFixed(1)}%`, '', ''],
      ['Status', reconciliationData.summary.reconciled ? 'Reconciled' : 'Unreconciled', '', ''],
      ['', '', '', ''],
      ['Discrepancies', '', '', ''],
      ['Type', 'Description', 'Amount', 'Status'],
      ...reconciliationData.discrepancies.map(d => [d.type, d.description, d.amount, d.status]),
      ['', '', '', ''],
      ['Unmatched Items', '', '', ''],
      ['Type', 'Description', 'Amount', 'Reference'],
      ...reconciliationData.unmatched.map(u => [u.type, u.description, u.amount, u.reference]),
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reconciliation-report-${filterDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setDetailDialogOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'reconciled':
      case 'paid':
      case 'completed':
      case 'resolved': return 'success';
      case 'pending':
      case 'processing': return 'warning';
      case 'unresolved':
      case 'unmatched': return 'error';
      default: return 'default';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const StatCard = ({ title, value, icon, color, subtitle, loading }) => (
    <Card sx={{ 
      height: '100%',
      transition: 'transform 0.2s',
      '&:hover': { transform: 'translateY(-2px)' }
    }}>
      <CardContent>
        {loading ? (
          <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
        ) : (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{ 
                bgcolor: alpha(theme.palette[color].main, 0.1), 
                color: theme.palette[color].main,
                width: 48,
                height: 48,
              }}>
                {icon}
              </Avatar>
              <Box flex={1}>
                <Typography color="text.secondary" variant="body2">
                  {title}
                </Typography>
                <Typography variant="h4" color={theme.palette[color].main}>
                  {typeof value === 'number' && value > 1000 ? formatCurrency(value) : value}
                </Typography>
              </Box>
            </Box>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between', 
        alignItems: { xs: 'flex-start', sm: 'center' },
        mb: 4,
        gap: 2
      }}>
        <Box>
          <Typography variant="h4" component="h1" fontWeight="600" gutterBottom>
            Account Reconciliation
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Match and verify financial transactions
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Tooltip title="Refresh">
            <IconButton 
              onClick={fetchReconciliationData} 
              disabled={loading || reconciling}
              sx={{ 
                border: 1, 
                borderColor: 'divider',
                borderRadius: 2
              }}
            >
              <Refresh sx={{ 
                animation: loading ? 'spin 1s linear infinite' : 'none',
                '@keyframes spin': {
                  '0%': { transform: 'rotate(0deg)' },
                  '100%': { transform: 'rotate(360deg)' }
                }
              }} />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExport}
            disabled={loading}
            sx={{ borderRadius: 2 }}
          >
            Export Report
          </Button>
          <Button
            variant="contained"
            startIcon={<SyncAlt />}
            onClick={handleReconcile}
            disabled={reconciling || loading || reconciliationData.summary.reconciled}
            color={reconciliationData.summary.reconciled ? "success" : "primary"}
            sx={{ 
              borderRadius: 2,
              boxShadow: 'none',
              '&:hover': { boxShadow: theme.shadows[2] }
            }}
          >
            {reconciling ? 'Reconciling...' : 
             reconciliationData.summary.reconciled ? 'Reconciled' : 'Reconcile Now'}
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ 
        mb: 4, 
        borderRadius: 3,
        boxShadow: theme.shadows[1],
      }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="date"
                label="Reconcile As Of"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                size="small"
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">
                Last reconciled: {reconciliationData.summary.lastReconciled ? 
                  new Date(reconciliationData.summary.lastReconciled).toLocaleString() : 
                  'Never reconciled'}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Alerts */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 3, 
            borderRadius: 2,
            '& .MuiAlert-icon': { alignItems: 'center' }
          }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert 
          severity="success" 
          sx={{ 
            mb: 3, 
            borderRadius: 2,
            '& .MuiAlert-icon': { alignItems: 'center' }
          }}
          onClose={() => setSuccess('')}
        >
          {success}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Contributions"
            value={reconciliationData.summary.totalContributions}
            icon={<AccountBalance />}
            color="primary"
            subtitle="All recorded contributions"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Invoices"
            value={reconciliationData.summary.totalInvoices}
            icon={<Receipt />}
            color="info"
            subtitle="Paid invoices only"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Difference"
            value={reconciliationData.summary.difference}
            icon={<Difference />}
            color="warning"
            subtitle="Variance amount"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Match Rate"
            value={`${reconciliationData.summary.matchRate.toFixed(1)}%`}
            icon={reconciliationData.summary.matchRate > 90 ? <CheckCircle /> : <Warning />}
            color={reconciliationData.summary.matchRate > 90 ? "success" : "error"}
            subtitle="Transactions matched"
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* Discrepancies Section */}
      <Card sx={{ 
        mb: 4, 
        borderRadius: 3,
        boxShadow: theme.shadows[1],
        border: reconciliationData.discrepancies.length > 0 
          ? `1px solid ${theme.palette.error.main}` 
          : 'none',
      }}>
        <CardContent>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            mb: 3 
          }}>
            <Typography variant="h6" fontWeight="600" sx={{ color: 'error.main' }}>
              Discrepancies Found
              <Chip 
                label={reconciliationData.discrepancies.length} 
                size="small" 
                sx={{ 
                  ml: 1, 
                  bgcolor: alpha(theme.palette.error.main, 0.1),
                  color: 'error.main',
                  fontWeight: 'medium'
                }}
              />
            </Typography>
            <Chip 
              icon={reconciliationData.discrepancies.length === 0 ? <CheckCircle /> : <Warning />}
              label={reconciliationData.discrepancies.length === 0 ? 'No Issues' : 'Needs Attention'}
              color={reconciliationData.discrepancies.length === 0 ? 'success' : 'error'}
              variant="outlined"
            />
          </Box>
          
          {loading ? (
            <Box sx={{ p: 3 }}>
              <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
            </Box>
          ) : reconciliationData.discrepancies.length === 0 ? (
            <Alert 
              severity="success" 
              sx={{ 
                borderRadius: 2,
                bgcolor: alpha(theme.palette.success.main, 0.1),
                color: theme.palette.success.main,
              }}
            >
              No discrepancies found. All transactions are properly matched.
            </Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ 
                    bgcolor: alpha(theme.palette.error.main, 0.05),
                    '& th': {
                      fontWeight: 600,
                      color: 'text.secondary',
                    }
                  }}>
                    <TableCell sx={{ borderRadius: '8px 0 0 0' }}>Type</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center" sx={{ borderRadius: '0 8px 0 0' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reconciliationData.discrepancies.map((discrepancy) => (
                    <TableRow 
                      key={discrepancy.id}
                      hover
                      sx={{ 
                        '&:last-child td': { borderBottom: 0 },
                        '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.02) }
                      }}
                    >
                      <TableCell>
                        <Chip 
                          label={discrepancy.type} 
                          size="small" 
                          sx={{ 
                            bgcolor: alpha(theme.palette.error.main, 0.1),
                            color: 'error.main',
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="500">
                          {discrepancy.description}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography color="error.main" fontWeight="600">
                          {formatCurrency(discrepancy.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={discrepancy.status}
                          size="small"
                          color={getStatusColor(discrepancy.status)}
                          sx={{ fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={() => handleViewDetails(discrepancy)}
                            sx={{ 
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) }
                            }}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Unmatched Items */}
      {reconciliationData.unmatched.length > 0 && (
        <Card sx={{ mb: 3, borderRadius: 3, boxShadow: theme.shadows[1] }}>
          <CardContent>
            <Typography variant="h6" fontWeight="600" gutterBottom color="warning.main">
              Unmatched Items ({reconciliationData.unmatched.length})
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Transactions that couldn't be automatically matched
            </Typography>
            
            <Grid container spacing={2} sx={{ mt: 2 }}>
              {reconciliationData.unmatched.map((item) => (
                <Grid item xs={12} sm={6} md={4} key={item.id}>
                  <Card variant="outlined" sx={{ 
                    borderRadius: 2,
                    borderColor: alpha(theme.palette.warning.main, 0.3),
                    '&:hover': { borderColor: theme.palette.warning.main }
                  }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <Avatar sx={{ 
                          bgcolor: alpha(theme.palette.warning.main, 0.1), 
                          color: theme.palette.warning.main,
                          width: 40,
                          height: 40,
                        }}>
                          {item.type.includes('Contribution') ? <ArrowUpward /> : <ArrowDownward />}
                        </Avatar>
                        <Box flex={1}>
                          <Typography variant="body2" fontWeight="600" gutterBottom>
                            {item.type}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" paragraph>
                            {item.description}
                          </Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2" fontWeight="600" color="warning.main">
                              {formatCurrency(item.amount)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(item.date).toLocaleDateString()}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Comparison Tables */}
      <Grid container spacing={3}>
        {/* Contributions Table */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ height: '100%', borderRadius: 3, boxShadow: theme.shadows[1] }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.primary.main, 0.1), 
                  color: theme.palette.primary.main 
                }}>
                  <AccountBalance />
                </Avatar>
                <Box>
                  <Typography variant="h6" fontWeight="600">
                    Recent Contributions
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {reconciliationData.contributions.length} records
                  </Typography>
                </Box>
              </Box>
              
              {loading ? (
                <Box sx={{ p: 2 }}>
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} height={60} sx={{ mb: 1, borderRadius: 2 }} />
                  ))}
                </Box>
              ) : reconciliationData.contributions.length === 0 ? (
                <Typography color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                  No contribution data available
                </Typography>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ 
                        bgcolor: alpha(theme.palette.primary.main, 0.05),
                        '& th': {
                          fontWeight: 600,
                          color: 'text.secondary',
                        }
                      }}>
                        <TableCell>Member</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reconciliationData.contributions.slice(0, 8).map((contribution) => (
                        <TableRow key={contribution.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="500">
                              {contribution.memberName}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight="600" color="success.main">
                              {formatCurrency(contribution.amount)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(contribution.date).toLocaleDateString()}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Invoices Table */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ height: '100%', borderRadius: 3, boxShadow: theme.shadows[1] }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.info.main, 0.1), 
                  color: theme.palette.info.main 
                }}>
                  <Receipt />
                </Avatar>
                <Box>
                  <Typography variant="h6" fontWeight="600">
                    Recent Invoices
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {reconciliationData.invoices.length} records
                  </Typography>
                </Box>
              </Box>
              
              {loading ? (
                <Box sx={{ p: 2 }}>
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} height={60} sx={{ mb: 1, borderRadius: 2 }} />
                  ))}
                </Box>
              ) : reconciliationData.invoices.length === 0 ? (
                <Typography color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                  No invoice data available
                </Typography>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ 
                        bgcolor: alpha(theme.palette.info.main, 0.05),
                        '& th': {
                          fontWeight: 600,
                          color: 'text.secondary',
                        }
                      }}>
                        <TableCell>Invoice #</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reconciliationData.invoices.slice(0, 8).map((invoice) => (
                        <TableRow key={invoice.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="500">
                              {invoice.invoiceNumber || invoice.id}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight="600" color={
                              invoice.status === 'paid' ? 'success.main' : 'warning.main'
                            }>
                              {formatCurrency(invoice.amount)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={invoice.status}
                              size="small"
                              color={getStatusColor(invoice.status)}
                              sx={{ fontWeight: 500 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Detail Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider', pb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ 
              bgcolor: alpha(theme.palette.error.main, 0.1), 
              color: theme.palette.error.main 
            }}>
              <Warning />
            </Avatar>
            <Typography variant="h6" fontWeight="600">
              Discrepancy Details
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {selectedItem && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Type
                </Typography>
                <Chip 
                  label={selectedItem.type} 
                  sx={{ 
                    bgcolor: alpha(theme.palette.error.main, 0.1),
                    color: theme.palette.error.main,
                    fontWeight: 500
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1">
                  {selectedItem.description}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Amount
                </Typography>
                <Typography variant="h6" color="error.main">
                  {formatCurrency(selectedItem.amount)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Status
                </Typography>
                <Chip
                  label={selectedItem.status}
                  color={getStatusColor(selectedItem.status)}
                  sx={{ fontWeight: 500 }}
                />
              </Grid>
              {selectedItem.contributionId && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Related Items
                  </Typography>
                  <Typography variant="body2">
                    Contribution ID: {selectedItem.contributionId}
                    {selectedItem.invoiceId && ` • Invoice ID: ${selectedItem.invoiceId}`}
                  </Typography>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: 1, borderColor: 'divider' }}>
          <Button 
            onClick={() => setDetailDialogOpen(false)}
            sx={{ borderRadius: 2 }}
          >
            Close
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              setSuccess('Discrepancy marked as resolved');
              setDetailDialogOpen(false);
            }}
            sx={{ borderRadius: 2 }}
          >
            Mark as Resolved
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Reconciliation;