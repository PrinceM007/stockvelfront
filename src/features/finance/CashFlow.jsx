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
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  alpha,
  useTheme,
  Divider,
  Tooltip,
  Skeleton,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Download,
  FilterList,
  Refresh,
  DateRange,
  AccountBalance,
  ArrowUpward,
  ArrowDownward,
} from '@mui/icons-material';
import { contributionsService } from '../../services/contributions.service';
import { invoicesService } from '../../services/invoices.service';
import { loansService } from '../../services/loans.service';

const CashFlow = () => {
  const theme = useTheme();
  const [timeRange, setTimeRange] = useState('month');
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cashFlowData, setCashFlowData] = useState({
    inflows: [],
    outflows: [],
    summary: {
      totalInflow: 0,
      totalOutflow: 0,
      netCashFlow: 0,
    }
  });

  useEffect(() => {
    fetchCashFlowData();
  }, [timeRange, year, month]);

  const fetchCashFlowData = async () => {
    try {
      setLoading(true);
      setRefreshing(true);
      setError('');

      // Fetch real data from services
      const [contributions, invoices, loans] = await Promise.allSettled([
        contributionsService.getContributions({ take: 100 }),
        invoicesService.getInvoices({ status: 'paid' }),
        loansService.getLoans({ status: 'active' }),
      ]);

      // Process contributions as inflows
      const contributionsData = contributions.status === 'fulfilled' && Array.isArray(contributions.value) 
        ? contributions.value 
        : [];
      
      const inflows = contributionsData.map(contribution => ({
        id: contribution.id,
        type: 'Contribution',
        description: contribution.memberName ? `Contribution from ${contribution.memberName}` : 'Member Contribution',
        amount: contribution.amount || 0,
        date: contribution.date || contribution.createdAt,
        status: 'received',
        memberId: contribution.memberId,
      }));

      // Process invoices as outflows
      const invoicesData = invoices.status === 'fulfilled' && Array.isArray(invoices.value)
        ? invoices.value.filter(inv => inv.status === 'paid' || inv.paidDate)
        : [];
      
      const outflows = invoicesData.map(invoice => ({
        id: invoice.id,
        type: 'Invoice Payment',
        description: invoice.description || `Payment for ${invoice.invoiceNumber || 'Invoice'}`,
        amount: invoice.amount || 0,
        date: invoice.paidDate || invoice.date,
        status: 'paid',
      }));

      // Add loan repayments as outflows
      const loansData = loans.status === 'fulfilled' && Array.isArray(loans.value)
        ? loans.value.flatMap(loan => 
            (loan.repayments || []).map(repayment => ({
              id: `loan-${loan.id}-${repayment.id}`,
              type: 'Loan Repayment',
              description: `Repayment for Loan #${loan.loanNumber || loan.id}`,
              amount: repayment.amount || 0,
              date: repayment.paymentDate || repayment.date,
              status: 'paid',
            }))
          )
        : [];

      const allOutflows = [...outflows, ...loansData];

      // Filter by selected time period
      const filteredInflows = filterByPeriod(inflows, timeRange, year, month);
      const filteredOutflows = filterByPeriod(allOutflows, timeRange, year, month);

      // Calculate summary
      const totalInflow = filteredInflows.reduce((sum, item) => sum + item.amount, 0);
      const totalOutflow = filteredOutflows.reduce((sum, item) => sum + item.amount, 0);
      const netCashFlow = totalInflow - totalOutflow;

      setCashFlowData({
        inflows: filteredInflows,
        outflows: filteredOutflows,
        summary: {
          totalInflow,
          totalOutflow,
          netCashFlow,
        }
      });

    } catch (err) {
      console.error('Error fetching cash flow data:', err);
      setError('Failed to load cash flow data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterByPeriod = (items, range, year, month) => {
    const now = new Date();
    const startDate = new Date(year, month - 1, 1);
    let endDate = new Date(year, month, 0);

    if (range === 'year') {
      startDate.setMonth(0);
      startDate.setDate(1);
      endDate = new Date(year, 11, 31);
    } else if (range === 'quarter') {
      const quarter = Math.floor((month - 1) / 3);
      startDate.setMonth(quarter * 3);
      endDate = new Date(year, quarter * 3 + 3, 0);
    } else if (range === 'week') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      startDate.setDate(diff);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
    } else if (range === 'day') {
      startDate.setDate(now.getDate());
      endDate = new Date(startDate);
    }

    return items.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= startDate && itemDate <= endDate;
    });
  };

  const handleExport = () => {
    const csvContent = [
      ['Type', 'Description', 'Amount', 'Date', 'Status'],
      ...cashFlowData.inflows.map(item => [
        'Inflow',
        item.description,
        item.amount,
        new Date(item.date).toLocaleDateString(),
        item.status
      ]),
      ...cashFlowData.outflows.map(item => [
        'Outflow',
        item.description,
        item.amount,
        new Date(item.date).toLocaleDateString(),
        item.status
      ]),
      [],
      ['Total Inflow', '', cashFlowData.summary.totalInflow],
      ['Total Outflow', '', cashFlowData.summary.totalOutflow],
      ['Net Cash Flow', '', cashFlowData.summary.netCashFlow]
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cash-flow-${year}-${month}-${timeRange}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getCashFlowColor = (amount) => {
    return amount >= 0 ? theme.palette.success.main : theme.palette.error.main;
  };

  const getCashFlowIcon = (amount) => {
    return amount >= 0 ? 
      <TrendingUp sx={{ color: theme.palette.success.main }} /> : 
      <TrendingDown sx={{ color: theme.palette.error.main }} />;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const StatCard = ({ title, value, icon, color, changeText }) => (
    <Card sx={{ 
      height: '100%',
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: theme.shadows[4],
      }
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography color="text.secondary" variant="body2" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ color }}>
              {formatCurrency(value)}
            </Typography>
          </Box>
          <Box sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: alpha(color, 0.1),
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {icon}
          </Box>
        </Box>
        {changeText && (
          <Typography variant="caption" color="text.secondary">
            {changeText}
          </Typography>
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
            Cash Flow Analysis
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor your financial inflows and outflows
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, width: { xs: '100%', sm: 'auto' } }}>
          <Tooltip title="Refresh data">
            <IconButton 
              onClick={fetchCashFlowData} 
              disabled={loading}
              sx={{ 
                border: 1, 
                borderColor: 'divider',
                borderRadius: 2
              }}
            >
              <Refresh sx={{ 
                animation: refreshing ? 'spin 1s linear infinite' : 'none',
                '@keyframes spin': {
                  '0%': { transform: 'rotate(0deg)' },
                  '100%': { transform: 'rotate(360deg)' }
                }
              }} />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleExport}
            disabled={loading}
            sx={{ 
              borderRadius: 2,
              boxShadow: 'none',
              '&:hover': {
                boxShadow: theme.shadows[2],
              }
            }}
          >
            Export Report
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
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Time Range"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                size="small"
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                <MenuItem value="day">Daily</MenuItem>
                <MenuItem value="week">Weekly</MenuItem>
                <MenuItem value="month">Monthly</MenuItem>
                <MenuItem value="quarter">Quarterly</MenuItem>
                <MenuItem value="year">Yearly</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Year"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                size="small"
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Month"
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
                size="small"
                disabled={timeRange === 'year'}
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <MenuItem key={i + 1} value={i + 1}>
                    {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 3, 
            borderRadius: 2,
            '& .MuiAlert-icon': {
              alignItems: 'center'
            }
          }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          {loading ? (
            <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 3 }} />
          ) : (
            <StatCard
              title="Total Inflow"
              value={cashFlowData.summary.totalInflow}
              icon={<ArrowUpward />}
              color={theme.palette.success.main}
              changeText="Total money received"
            />
          )}
        </Grid>
        <Grid item xs={12} md={4}>
          {loading ? (
            <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 3 }} />
          ) : (
            <StatCard
              title="Total Outflow"
              value={cashFlowData.summary.totalOutflow}
              icon={<ArrowDownward />}
              color={theme.palette.error.main}
              changeText="Total money spent"
            />
          )}
        </Grid>
        <Grid item xs={12} md={4}>
          {loading ? (
            <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 3 }} />
          ) : (
            <StatCard
              title="Net Cash Flow"
              value={cashFlowData.summary.netCashFlow}
              icon={getCashFlowIcon(cashFlowData.summary.netCashFlow)}
              color={getCashFlowColor(cashFlowData.summary.netCashFlow)}
              changeText="Inflow minus Outflow"
            />
          )}
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Inflows Table */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ 
            height: '100%',
            borderRadius: 3,
            boxShadow: theme.shadows[1],
          }}>
            <CardContent>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                mb: 3 
              }}>
                <Typography variant="h6" fontWeight="600" sx={{ color: theme.palette.success.main }}>
                  Cash Inflows
                  <Chip 
                    label={cashFlowData.inflows.length} 
                    size="small" 
                    sx={{ 
                      ml: 1, 
                      bgcolor: alpha(theme.palette.success.main, 0.1),
                      color: theme.palette.success.main,
                      fontWeight: 'medium'
                    }}
                  />
                </Typography>
                <Chip 
                  icon={<TrendingUp />} 
                  label={formatCurrency(cashFlowData.summary.totalInflow)} 
                  size="small"
                  sx={{
                    bgcolor: alpha(theme.palette.success.main, 0.1),
                    color: theme.palette.success.main,
                  }}
                />
              </Box>
              
              {loading ? (
                <Box sx={{ p: 3 }}>
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} height={60} sx={{ mb: 1, borderRadius: 2 }} />
                  ))}
                </Box>
              ) : cashFlowData.inflows.length === 0 ? (
                <Box sx={{ 
                  p: 4, 
                  textAlign: 'center',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.background.default, 0.5)
                }}>
                  <AccountBalance sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography color="text.secondary">
                    No inflow transactions found for this period
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ 
                        bgcolor: alpha(theme.palette.success.main, 0.05),
                        '& th': {
                          fontWeight: 600,
                          color: 'text.secondary',
                        }
                      }}>
                        <TableCell sx={{ borderRadius: '8px 0 0 0' }}>Date</TableCell>
                        <TableCell>Description</TableCell>
                        <TableCell align="right" sx={{ borderRadius: '0 8px 0 0' }}>Amount</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cashFlowData.inflows.slice(0, 10).map((item) => (
                        <TableRow 
                          key={item.id}
                          hover
                          sx={{ 
                            '&:last-child td': { borderBottom: 0 },
                            transition: 'background-color 0.2s',
                          }}
                        >
                          <TableCell>
                            <Typography variant="body2">
                              {new Date(item.date).toLocaleDateString()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="500">
                              {item.description}
                            </Typography>
                            <Chip 
                              label={item.type} 
                              size="small" 
                              sx={{ 
                                mt: 0.5,
                                bgcolor: alpha(theme.palette.success.main, 0.1),
                                color: theme.palette.success.main,
                                fontSize: '0.7rem',
                                height: 20
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight="600" color="success.main">
                              {formatCurrency(item.amount)}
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

        {/* Outflows Table */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ 
            height: '100%',
            borderRadius: 3,
            boxShadow: theme.shadows[1],
          }}>
            <CardContent>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                mb: 3 
              }}>
                <Typography variant="h6" fontWeight="600" sx={{ color: theme.palette.error.main }}>
                  Cash Outflows
                  <Chip 
                    label={cashFlowData.outflows.length} 
                    size="small" 
                    sx={{ 
                      ml: 1, 
                      bgcolor: alpha(theme.palette.error.main, 0.1),
                      color: theme.palette.error.main,
                      fontWeight: 'medium'
                    }}
                  />
                </Typography>
                <Chip 
                  icon={<TrendingDown />} 
                  label={formatCurrency(cashFlowData.summary.totalOutflow)} 
                  size="small"
                  sx={{
                    bgcolor: alpha(theme.palette.error.main, 0.1),
                    color: theme.palette.error.main,
                  }}
                />
              </Box>
              
              {loading ? (
                <Box sx={{ p: 3 }}>
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} height={60} sx={{ mb: 1, borderRadius: 2 }} />
                  ))}
                </Box>
              ) : cashFlowData.outflows.length === 0 ? (
                <Box sx={{ 
                  p: 4, 
                  textAlign: 'center',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.background.default, 0.5)
                }}>
                  <AccountBalance sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography color="text.secondary">
                    No outflow transactions found for this period
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ 
                        bgcolor: alpha(theme.palette.error.main, 0.05),
                        '& th': {
                          fontWeight: 600,
                          color: 'text.secondary',
                        }
                      }}>
                        <TableCell sx={{ borderRadius: '8px 0 0 0' }}>Date</TableCell>
                        <TableCell>Description</TableCell>
                        <TableCell align="right" sx={{ borderRadius: '0 8px 0 0' }}>Amount</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cashFlowData.outflows.slice(0, 10).map((item) => (
                        <TableRow 
                          key={item.id}
                          hover
                          sx={{ 
                            '&:last-child td': { borderBottom: 0 },
                            transition: 'background-color 0.2s',
                          }}
                        >
                          <TableCell>
                            <Typography variant="body2">
                              {new Date(item.date).toLocaleDateString()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="500">
                              {item.description}
                            </Typography>
                            <Chip 
                              label={item.type} 
                              size="small" 
                              sx={{ 
                                mt: 0.5,
                                bgcolor: alpha(theme.palette.error.main, 0.1),
                                color: theme.palette.error.main,
                                fontSize: '0.7rem',
                                height: 20
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight="600" color="error.main">
                              {formatCurrency(item.amount)}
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
      </Grid>

      {/* Cash Flow Summary */}
      <Card sx={{ 
        mt: 4, 
        borderRadius: 3,
        boxShadow: theme.shadows[1],
      }}>
        <CardContent>
          <Typography variant="h6" gutterBottom fontWeight="600">
            Cash Flow Summary
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ 
                  '& th': {
                    fontWeight: 600,
                    color: 'text.secondary',
                    borderBottomWidth: 2,
                  }
                }}>
                  <TableCell>Period</TableCell>
                  <TableCell align="right">Inflows</TableCell>
                  <TableCell align="right">Outflows</TableCell>
                  <TableCell align="right">Net Flow</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow hover>
                  <TableCell>
                    <Typography fontWeight="500">
                      {timeRange === 'month' ? `${new Date(year, month - 1).toLocaleString('default', { month: 'long' })} ${year}` : 
                       timeRange === 'year' ? `Year ${year}` : 
                       `${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)} View`}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography color="success.main" fontWeight="600">
                      {formatCurrency(cashFlowData.summary.totalInflow)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography color="error.main" fontWeight="600">
                      {formatCurrency(cashFlowData.summary.totalOutflow)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography 
                      fontWeight="600"
                      sx={{ color: getCashFlowColor(cashFlowData.summary.netCashFlow) }}
                    >
                      {formatCurrency(cashFlowData.summary.netCashFlow)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={cashFlowData.summary.netCashFlow >= 0 ? 'Positive' : 'Negative'}
                      color={cashFlowData.summary.netCashFlow >= 0 ? 'success' : 'error'}
                      size="small"
                      sx={{ 
                        fontWeight: 500,
                        px: 1
                      }}
                    />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CashFlow;