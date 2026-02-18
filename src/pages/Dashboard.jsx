import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Avatar,
  Chip,
  Stack,
  alpha,
  IconButton,
  Paper,
  Divider,
  Badge,
  LinearProgress,
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
  CardActions,
  Fab,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Skeleton,
  Tooltip,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText as MuiListItemText,
  Tab,
  Tabs,
  Fade,
  Zoom,
  Grow,
  Slide,
} from '@mui/material';
import {
  People,
  AccountBalance,
  TrendingUp,
  Receipt,
  AddCircle,
  Payment,
  AccountBalanceWallet,
  Description,
  Refresh,
  ExitToApp,
  Download,
  Group,
  VerifiedUser,
  Speed,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat,
  MoreVert,
  AttachMoney,
  MonetizationOn,
  PersonAdd,
  Timeline,
  Dashboard as DashboardIcon,
  Analytics,
  Insights,
  Notifications,
  ArrowForward,
  BarChart,
  PieChart,
  CalendarToday,
  FilterList,
  Search,
  Settings,
  Help,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  Visibility,
  Edit,
  Email,
  Phone,
  AccountCircle,
  AccessTime,
  Info,
  WarningAmber,
  CheckCircleOutline,
  Cancel,
  Schedule,
  Loop,
  KeyboardArrowUp,
  KeyboardArrowDown,
  Today,
  DateRange,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO, subDays, startOfMonth, endOfMonth, subMonths, isWithinInterval, differenceInDays } from 'date-fns';

// Import services and hooks
import { membersService } from '../services/members.service';
import { contributionsService } from '../services/contributions.service';
import { loansService } from '../services/loans.service';
import { useAuth } from '../hooks/useAuth';
import { usePermissions } from '../hooks/usePermissions';

// Helper function for currency formatting
const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return 'R0';
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

// Helper function for date formatting
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    return format(new Date(dateString), 'MMM d, yyyy');
  } catch (e) {
    return 'Invalid Date';
  }
};

// Helper function for time ago
const timeAgo = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return format(date, 'MMM d, yyyy');
  } catch (e) {
    return 'Invalid Date';
  }
};

// Enhanced Chart Component
const EnhancedChart = ({ data, loading, theme, type = 'bar', title, timeRange, onTimeRangeChange }) => {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (data && data.length > 0) {
      setChartData(data);
    }
  }, [data]);

  if (loading) {
    return (
      <Box sx={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <Box sx={{ 
        height: 320, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        justifyContent: 'center',
        p: 4,
        borderRadius: 4,
        bgcolor: alpha(theme.palette.background.default, 0.5),
        border: `2px dashed ${alpha(theme.palette.divider, 0.3)}`,
      }}>
        <BarChart sx={{ fontSize: 60, color: alpha(theme.palette.text.secondary, 0.5), mb: 2 }} />
        <Typography variant="h6" fontWeight={700} color="text.primary" gutterBottom>
          No Chart Data Available
        </Typography>
        <Typography variant="body2" color="text.secondary" align="center">
          Start recording contributions to visualize trends and patterns
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddCircle />}
          onClick={() => window.location.href = '/contributions/new'}
          sx={{ mt: 2 }}
        >
          Record First Contribution
        </Button>
      </Box>
    );
  }

  const maxAmount = Math.max(...chartData.map(item => item.amount || 0));

  const renderBarChart = () => (
    <Box sx={{ height: 320, position: 'relative', p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', height: 'calc(100% - 60px)', gap: 1.5 }}>
        {chartData.map((item, index) => {
          const height = ((item.amount || 0) / Math.max(maxAmount, 1)) * 100;
          const date = item.date ? parseISO(item.date) : new Date();
          const isToday = format(new Date(), 'yyyy-MM-dd') === item.date;
          
          return (
            <Tooltip
              key={index}
              title={`${format(date, 'MMM d')}: ${formatCurrency(item.amount || 0)}`}
              arrow
            >
              <Box
                sx={{ 
                  flex: 1, 
                  height: '100%',
                  display: 'flex',
                  alignItems: 'flex-end',
                  flexDirection: 'column',
                  gap: 0.5,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {timeRange === 'week' ? format(date, 'EEE') : format(date, 'MMM')}
                </Typography>
                <Box
                  component={motion.div}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(height, 5)}%` }}
                  transition={{ duration: 0.8, delay: index * 0.05 }}
                  sx={{
                    width: '80%',
                    background: isToday 
                      ? `linear-gradient(180deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.light} 100%)`
                      : `linear-gradient(180deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.light} 100%)`,
                    borderRadius: '6px 6px 0 0',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
                    },
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {timeRange === 'week' ? format(date, 'd') : format(date, 'd')}
                </Typography>
              </Box>
            </Tooltip>
          );
        })}
      </Box>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 1 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {chartData[0]?.date ? format(parseISO(chartData[0].date), 'MMM d, yyyy') : 'Start'}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {chartData[chartData.length - 1]?.date ? format(parseISO(chartData[chartData.length - 1].date), 'MMM d, yyyy') : 'End'}
        </Typography>
      </Box>
    </Box>
  );

  const renderLineChart = () => (
    <Box sx={{ height: 320, position: 'relative', p: 2 }}>
      <Box sx={{ height: 'calc(100% - 60px)', position: 'relative' }}>
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path
            d={`M ${chartData.map((item, i) => {
              const x = (i / (chartData.length - 1)) * 100;
              const y = 100 - ((item.amount || 0) / Math.max(maxAmount, 1)) * 100;
              return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
            }).join(' ')}`}
            fill="none"
            stroke={theme.palette.primary.main}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {chartData.map((item, i) => {
            const x = (i / (chartData.length - 1)) * 100;
            const y = 100 - ((item.amount || 0) / Math.max(maxAmount, 1)) * 100;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="2"
                fill={theme.palette.primary.main}
                stroke={theme.palette.background.paper}
                strokeWidth="1"
              />
            );
          })}
        </svg>
      </Box>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 1 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {chartData[0]?.date ? format(parseISO(chartData[0].date), 'MMM d') : 'Start'}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {chartData[chartData.length - 1]?.date ? format(parseISO(chartData[chartData.length - 1].date), 'MMM d') : 'End'}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" fontWeight={600}>
          {title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip
            icon={type === 'bar' ? <BarChart /> : <Timeline />}
            label={type === 'bar' ? 'Bar Chart' : 'Line Chart'}
            size="small"
            variant="outlined"
          />
          {onTimeRangeChange && (
            <ToggleButtonGroup
              size="small"
              value={timeRange}
              exclusive
              onChange={(e, newValue) => newValue && onTimeRangeChange(newValue)}
            >
              <ToggleButton value="week">W</ToggleButton>
              <ToggleButton value="month">M</ToggleButton>
              <ToggleButton value="quarter">Q</ToggleButton>
            </ToggleButtonGroup>
          )}
        </Box>
      </Box>
      {type === 'bar' ? renderBarChart() : renderLineChart()}
    </Box>
  );
};

// Enhanced KPI Card
const EnhancedKPICard = ({ title, value, change, icon, color, loading, onClick, trend, tooltip, subtitle }) => {
  const theme = useTheme();

  if (loading) {
    return (
      <Card sx={{ 
        height: '100%', 
        borderRadius: 2,
        overflow: 'hidden',
      }}>
        <CardContent sx={{ p: 3 }}>
          <Skeleton variant="rectangular" width={40} height={40} sx={{ borderRadius: 2, mb: 2 }} />
          <Skeleton variant="text" width="60%" height={32} sx={{ mb: 1 }} />
          <Skeleton variant="text" width="40%" height={20} />
        </CardContent>
      </Card>
    );
  }

  const TrendIcon = trend === 'up' ? TrendingUpIcon : trend === 'down' ? TrendingDownIcon : TrendingFlat;

  return (
    <Tooltip title={tooltip} arrow placement="top">
      <motion.div
        whileHover={{ y: -4, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <Card 
          sx={{ 
            height: '100%',
            borderRadius: 2,
            cursor: 'pointer',
            overflow: 'hidden',
            position: 'relative',
            background: `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.05)} 0%, ${alpha(theme.palette[color].main, 0.1)} 100%)`,
            border: `1px solid ${alpha(theme.palette[color].main, 0.1)}`,
            '&:before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: `linear-gradient(90deg, ${theme.palette[color].main} 0%, ${theme.palette[color].light} 100%)`,
            }
          }}
          onClick={onClick}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Avatar 
                sx={{ 
                  bgcolor: alpha(theme.palette[color].main, 0.1),
                  color: theme.palette[color].main,
                  width: 48,
                  height: 48,
                }}
              >
                {icon}
              </Avatar>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {trend && (
                  <TrendIcon 
                    sx={{ 
                      color: trend === 'up' ? theme.palette.success.main : 
                            trend === 'down' ? theme.palette.error.main : 
                            theme.palette.warning.main,
                      fontSize: 20,
                    }}
                  />
                )}
                {change && (
                  <Chip
                    label={change}
                    size="small"
                    sx={{
                      bgcolor: alpha(theme.palette[color].main, 0.1),
                      color: theme.palette[color].main,
                      fontWeight: 600,
                      height: 24,
                    }}
                  />
                )}
              </Box>
            </Box>
            
            <Typography variant="h3" fontWeight={900} gutterBottom sx={{ fontSize: { xs: '2rem', sm: '2.5rem' } }}>
              {value}
            </Typography>
            
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                {subtitle}
              </Typography>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </Tooltip>
  );
};

// Recent Members List Component
const RecentMembersList = ({ members, loading, onViewMember }) => {
  const theme = useTheme();
  
  if (loading) {
    return (
      <Stack spacing={2}>
        {[...Array(5)].map((_, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" height={24} />
              <Skeleton variant="text" width="40%" height={20} />
            </Box>
          </Box>
        ))}
      </Stack>
    );
  }

  if (!members || members.length === 0) {
    return (
      <Box sx={{ 
        textAlign: 'center', 
        p: 4,
        border: `2px dashed ${alpha(theme.palette.divider, 0.3)}`,
        borderRadius: 2,
        bgcolor: alpha(theme.palette.background.default, 0.5),
      }}>
        <PersonAdd sx={{ fontSize: 60, color: alpha(theme.palette.text.secondary, 0.5), mb: 2 }} />
        <Typography variant="h6" color="text.primary" gutterBottom>
          No Members Yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Start by adding your first member
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ py: 0 }}>
      <AnimatePresence>
        {members.slice(0, 5).map((member, index) => (
          <motion.div
            key={member.id || index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: index * 0.1 }}
          >
            <ListItem
              sx={{
                py: 2,
                px: 1,
                borderBottom: index < members.length - 1 ? `1px solid ${alpha(theme.palette.divider, 0.1)}` : 'none',
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.04),
                  borderRadius: 1,
                }
              }}
              secondaryAction={
                <IconButton edge="end" onClick={() => onViewMember(member)} size="small">
                  <Visibility fontSize="small" />
                </IconButton>
              }
            >
              <ListItemAvatar>
                <Avatar
                  sx={{
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: theme.palette.primary.main,
                  }}
                >
                  {member.firstName?.[0]?.toUpperCase() || member.username?.[0]?.toUpperCase() || '?'}
                </Avatar>
              </ListItemAvatar>
              <MuiListItemText
                primary={
                  <Typography variant="body1" fontWeight={600}>
                    {member.firstName} {member.lastName}
                  </Typography>
                }
                secondary={
                  <Stack direction="row" spacing={2} alignItems="center">
                    {member.email && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Email fontSize="small" sx={{ fontSize: 12 }} />
                        <Typography variant="caption" color="text.secondary">
                          {member.email}
                        </Typography>
                      </Box>
                    )}
                    {member.phone && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Phone fontSize="small" sx={{ fontSize: 12 }} />
                        <Typography variant="caption" color="text.secondary">
                          {member.phone}
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                }
              />
            </ListItem>
          </motion.div>
        ))}
      </AnimatePresence>
    </List>
  );
};

// Recent Contributions Component
const RecentContributions = ({ contributions, loading, onViewAll }) => {
  const theme = useTheme();
  
  if (loading) {
    return (
      <Stack spacing={2}>
        {[...Array(5)].map((_, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="70%" height={24} />
              <Skeleton variant="text" width="50%" height={20} />
            </Box>
            <Skeleton variant="text" width="80px" height={24} />
          </Box>
        ))}
      </Stack>
    );
  }

  if (!contributions || contributions.length === 0) {
    return (
      <Box sx={{ 
        textAlign: 'center', 
        p: 4,
        border: `2px dashed ${alpha(theme.palette.divider, 0.3)}`,
        borderRadius: 2,
        bgcolor: alpha(theme.palette.background.default, 0.5),
      }}>
        <AttachMoney sx={{ fontSize: 60, color: alpha(theme.palette.text.secondary, 0.5), mb: 2 }} />
        <Typography variant="h6" color="text.primary" gutterBottom>
          No Contributions Yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Record your first contribution to get started
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddCircle />}
          onClick={() => window.location.href = '/contributions/new'}
          sx={{ mt: 2 }}
        >
          Record Contribution
        </Button>
      </Box>
    );
  }

  return (
    <>
      <List sx={{ py: 0 }}>
        <AnimatePresence>
          {contributions.slice(0, 5).map((contribution, index) => (
            <motion.div
              key={contribution.id || index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.1 }}
            >
              <ListItem
                sx={{
                  py: 2,
                  px: 1,
                  borderBottom: index < contributions.length - 1 ? `1px solid ${alpha(theme.palette.divider, 0.1)}` : 'none',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.success.main, 0.04),
                    borderRadius: 1,
                  }
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: alpha(theme.palette.success.main, 0.1),
                      color: theme.palette.success.main,
                    }}
                  >
                    <AttachMoney />
                  </Avatar>
                </ListItemAvatar>
                <MuiListItemText
                  primary={
                    <Typography variant="body1" fontWeight={600}>
                      {contribution.memberName || 'Member Contribution'}
                    </Typography>
                  }
                  secondary={
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <CalendarToday fontSize="small" sx={{ fontSize: 12 }} />
                        <Typography variant="caption" color="text.secondary">
                          {contribution.paidAtUtc ? formatDate(contribution.paidAtUtc) : 'No date'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <AccessTime fontSize="small" sx={{ fontSize: 12 }} />
                        <Typography variant="caption" color="text.secondary">
                          {contribution.paidAtUtc ? format(new Date(contribution.paidAtUtc), 'h:mm a') : ''}
                        </Typography>
                      </Box>
                    </Stack>
                  }
                />
                <Typography variant="h6" fontWeight={700} color="success.main">
                  {formatCurrency(contribution.amount || 0)}
                </Typography>
              </ListItem>
            </motion.div>
          ))}
        </AnimatePresence>
      </List>
      {contributions.length > 5 && (
        <Button
          fullWidth
          variant="text"
          endIcon={<ArrowForward />}
          onClick={onViewAll}
          sx={{ mt: 2 }}
        >
          View All Contributions
        </Button>
      )}
    </>
  );
};

// Recent Loans Component
const RecentLoans = ({ loans, loading, onViewAll }) => {
  const theme = useTheme();
  
  if (loading) {
    return (
      <Stack spacing={2}>
        {[...Array(5)].map((_, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="70%" height={24} />
              <Skeleton variant="text" width="50%" height={20} />
            </Box>
            <Skeleton variant="text" width="80px" height={24} />
          </Box>
        ))}
      </Stack>
    );
  }

  if (!loans || loans.length === 0) {
    return (
      <Box sx={{ 
        textAlign: 'center', 
        p: 4,
        border: `2px dashed ${alpha(theme.palette.divider, 0.3)}`,
        borderRadius: 2,
        bgcolor: alpha(theme.palette.background.default, 0.5),
      }}>
        <MonetizationOn sx={{ fontSize: 60, color: alpha(theme.palette.text.secondary, 0.5), mb: 2 }} />
        <Typography variant="h6" color="text.primary" gutterBottom>
          No Loans Yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Members can request loans when needed
        </Typography>
      </Box>
    );
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return 'success';
      case 'pending':
      case 'requested': return 'warning';
      case 'rejected': return 'error';
      case 'disbursed': return 'info';
      default: return 'default';
    }
  };

  return (
    <>
      <List sx={{ py: 0 }}>
        <AnimatePresence>
          {loans.slice(0, 5).map((loan, index) => (
            <motion.div
              key={loan.id || index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.1 }}
            >
              <ListItem
                sx={{
                  py: 2,
                  px: 1,
                  borderBottom: index < loans.length - 1 ? `1px solid ${alpha(theme.palette.divider, 0.1)}` : 'none',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.info.main, 0.04),
                    borderRadius: 1,
                  }
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: alpha(theme.palette.info.main, 0.1),
                      color: theme.palette.info.main,
                    }}
                  >
                    <MonetizationOn />
                  </Avatar>
                </ListItemAvatar>
                <MuiListItemText
                  primary={
                    <Typography variant="body1" fontWeight={600}>
                      {loan.memberName || 'Loan Request'}
                    </Typography>
                  }
                  secondary={
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Chip
                        label={loan.status || 'Pending'}
                        size="small"
                        color={getStatusColor(loan.status)}
                        sx={{ height: 20 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {loan.requestedAtUtc ? timeAgo(loan.requestedAtUtc) : ''}
                      </Typography>
                    </Stack>
                  }
                />
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="h6" fontWeight={700} color="info.main">
                    {formatCurrency(loan.principal || 0)}
                  </Typography>
                  {loan.outstandingBalance > 0 && (
                    <Typography variant="caption" color="text.secondary">
                      Balance: {formatCurrency(loan.outstandingBalance)}
                    </Typography>
                  )}
                </Box>
              </ListItem>
            </motion.div>
          ))}
        </AnimatePresence>
      </List>
      {loans.length > 5 && (
        <Button
          fullWidth
          variant="text"
          endIcon={<ArrowForward />}
          onClick={onViewAll}
          sx={{ mt: 2 }}
        >
          View All Loans
        </Button>
      )}
    </>
  );
};

// Activity Timeline Component
const ActivityTimeline = ({ activities, loading }) => {
  const theme = useTheme();

  if (loading) {
    return (
      <Stack spacing={2}>
        {[...Array(5)].map((_, index) => (
          <Box key={index} sx={{ display: 'flex', gap: 2, p: 2 }}>
            <Skeleton variant="circular" width={32} height={32} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" height={20} />
              <Skeleton variant="text" width="40%" height={16} />
            </Box>
          </Box>
        ))}
      </Stack>
    );
  }

  if (!activities || activities.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Notifications sx={{ fontSize: 40, color: alpha(theme.palette.text.secondary, 0.3), mb: 1 }} />
        <Typography variant="body2" color="text.secondary">
          No recent activity
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative' }}>
      {activities.map((activity, index) => (
        <Grow in key={activity.id} timeout={500 + index * 100}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette[activity.color || 'primary'].main, 0.1),
                color: theme.palette[activity.color || 'primary'].main,
                width: 32,
                height: 32,
              }}
            >
              {activity.icon}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" fontWeight={600}>
                {activity.title}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {activity.description}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ opacity: 0.7 }}>
                {activity.time}
              </Typography>
            </Box>
          </Box>
        </Grow>
      ))}
    </Box>
  );
};

const Dashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  
  // Use the auth and permissions hooks
  const { user: userInfo, isAuthenticated } = useAuth();
  const permissions = usePermissions();

  // State Management
  const [dashboardData, setDashboardData] = useState({
    members: { total: 0, active: 0, newThisMonth: 0, recent: [], all: [] },
    contributions: { 
      total: 0, 
      monthly: 0, 
      weekly: 0,
      average: 0,
      chartData: [],
      recent: [],
      all: [],
      expectations: [],
    },
    loans: { 
      total: 0, 
      active: 0, 
      pending: 0, 
      totalAmount: 0,
      outstandingAmount: 0,
      overdue: 0,
      recent: [],
      all: [],
    },
    recentActivity: [],
    summary: null,
  });
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('week');
  const [statsMenuAnchor, setStatsMenuAnchor] = useState(null);
  const [viewMode, setViewMode] = useState('overview');
  const [chartType, setChartType] = useState('bar');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [dateRange, setDateRange] = useState({
    start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd'),
  });

  // Initialize and check authentication
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    fetchDashboardData();
  }, [isAuthenticated, navigate]);

  // Fetch all dashboard data
  const fetchDashboardData = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      
      setError(null);
      
      // Fetch data based on user role
      let membersData, contributionsData, loansData, summaryData;
      
      if (permissions.isPlatformAdmin || permissions.isTenantAdmin) {
        // Admin sees all data
        [membersData, contributionsData, loansData] = await Promise.allSettled([
          fetchAllMembers(),
          fetchAllContributions(),
          fetchAllLoans(),
        ]);
      } else {
        // Member sees only their data
        [summaryData, contributionsData, loansData] = await Promise.allSettled([
          fetchMemberSummary(),
          fetchMyContributions(),
          fetchMyLoans(),
        ]);
      }
      
      // Process results
      const processedData = {
        members: membersData?.status === 'fulfilled' ? membersData.value : { total: 0, active: 0, newThisMonth: 0, recent: [], all: [] },
        contributions: contributionsData?.status === 'fulfilled' ? contributionsData.value : { total: 0, monthly: 0, weekly: 0, average: 0, chartData: [], recent: [], all: [] },
        loans: loansData?.status === 'fulfilled' ? loansData.value : { total: 0, active: 0, pending: 0, totalAmount: 0, outstandingAmount: 0, overdue: 0, recent: [], all: [] },
        summary: summaryData?.status === 'fulfilled' ? summaryData.value : null,
      };
      
      // Generate recent activity
      const activityData = generateRecentActivity(processedData);
      processedData.recentActivity = activityData;
      
      setDashboardData(processedData);
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch member summary (for members)
  const fetchMemberSummary = async () => {
    try {
      const response = await membersService.getCurrentMemberSummary();
      return response;
    } catch (err) {
      console.error('Error fetching member summary:', err);
      return null;
    }
  };

  // Fetch all members (for admins)
  const fetchAllMembers = async () => {
    try {
      console.log('📋 Fetching all members...');
      
      const response = await membersService.getMembers(100, '');
      
      let membersArray = [];
      let totalMembers = 0;
      
      if (response && response.items) {
        membersArray = response.items;
        totalMembers = response.totalCount || membersArray.length;
      } else if (Array.isArray(response)) {
        membersArray = response;
        totalMembers = response.length;
      }
      
      console.log('✅ Loaded members:', membersArray.length);
      
      const activeMembers = membersArray.filter(m => m.isActive).length;
      
      const startOfCurrentMonth = startOfMonth(new Date());
      const newThisMonth = membersArray.filter(m => 
        m.joinedAtUtc && new Date(m.joinedAtUtc) >= startOfCurrentMonth
      ).length;
      
      const recentMembers = membersArray
        .sort((a, b) => new Date(b.joinedAtUtc || 0) - new Date(a.joinedAtUtc || 0))
        .slice(0, 5)
        .map(m => ({
          ...m,
          memberName: `${m.firstName || ''} ${m.lastName || ''}`.trim() || m.username,
        }));
      
      return {
        total: totalMembers,
        active: activeMembers,
        newThisMonth: newThisMonth,
        recent: recentMembers,
        all: membersArray,
      };
      
    } catch (err) {
      console.error('❌ Error fetching members:', err);
      return {
        total: 0,
        active: 0,
        newThisMonth: 0,
        recent: [],
        all: [],
      };
    }
  };

  // Fetch my contributions (for members)
  const fetchMyContributions = async () => {
    try {
      console.log('💰 Fetching my contributions...');
      
      const response = await contributionsService.getMyContributions();
      
      const expectations = response?.expectations || [];
      const payments = response?.payments || [];
      
      console.log('✅ Loaded contributions:', { expectations: expectations.length, payments: payments.length });
      
      const total = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      
      const now = new Date();
      const oneWeekAgo = subDays(now, 7);
      const startOfCurrentMonth = startOfMonth(now);
      
      const weekly = payments
        .filter(p => new Date(p.paidAtUtc) >= oneWeekAgo)
        .reduce((sum, p) => sum + (p.amount || 0), 0);
      
      const monthly = payments
        .filter(p => new Date(p.paidAtUtc) >= startOfCurrentMonth)
        .reduce((sum, p) => sum + (p.amount || 0), 0);
      
      const average = payments.length > 0 ? total / payments.length : 0;
      
      // Prepare chart data
      let chartData = [];
      const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90;
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = format(date, 'yyyy-MM-dd');
        
        const dayTotal = payments
          .filter(p => format(new Date(p.paidAtUtc), 'yyyy-MM-dd') === dateStr)
          .reduce((sum, p) => sum + (p.amount || 0), 0);
        
        chartData.push({
          date: dateStr,
          amount: dayTotal,
        });
      }
      
      const recentContributions = payments
        .sort((a, b) => new Date(b.paidAtUtc) - new Date(a.paidAtUtc))
        .slice(0, 5)
        .map(p => ({
          ...p,
          memberName: 'You',
        }));
      
      return {
        total,
        monthly,
        weekly,
        average,
        chartData,
        recent: recentContributions,
        all: payments,
        expectations,
      };
      
    } catch (err) {
      console.error('❌ Error fetching contributions:', err);
      return {
        total: 0,
        monthly: 0,
        weekly: 0,
        average: 0,
        chartData: [],
        recent: [],
        all: [],
        expectations: [],
      };
    }
  };

  // Fetch all contributions (for admins)
  const fetchAllContributions = async () => {
    try {
      console.log('💰 Fetching all contributions...');
      
      // This would need a different endpoint for admin view
      // For now, using same endpoint
      const response = await contributionsService.getMyContributions();
      
      // TODO: Replace with admin endpoint when available
      
      const payments = response?.payments || [];
      
      const total = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
      
      const now = new Date();
      const oneWeekAgo = subDays(now, 7);
      const startOfCurrentMonth = startOfMonth(now);
      
      const weekly = payments
        .filter(p => new Date(p.paidAtUtc) >= oneWeekAgo)
        .reduce((sum, p) => sum + (p.amount || 0), 0);
      
      const monthly = payments
        .filter(p => new Date(p.paidAtUtc) >= startOfCurrentMonth)
        .reduce((sum, p) => sum + (p.amount || 0), 0);
      
      // Prepare chart data
      let chartData = [];
      const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90;
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = format(date, 'yyyy-MM-dd');
        
        const dayTotal = payments
          .filter(p => format(new Date(p.paidAtUtc), 'yyyy-MM-dd') === dateStr)
          .reduce((sum, p) => sum + (p.amount || 0), 0);
        
        chartData.push({
          date: dateStr,
          amount: dayTotal,
        });
      }
      
      const recentContributions = payments
        .sort((a, b) => new Date(b.paidAtUtc) - new Date(a.paidAtUtc))
        .slice(0, 5);
      
      return {
        total,
        monthly,
        weekly,
        average: payments.length > 0 ? total / payments.length : 0,
        chartData,
        recent: recentContributions,
        all: payments,
      };
      
    } catch (err) {
      console.error('❌ Error fetching all contributions:', err);
      return {
        total: 0,
        monthly: 0,
        weekly: 0,
        average: 0,
        chartData: [],
        recent: [],
        all: [],
      };
    }
  };

  // Fetch my loans (for members)
  const fetchMyLoans = async () => {
    try {
      console.log('🏦 Fetching my loans...');
      
      const response = await loansService.getMyLoans();
      
      let loansArray = [];
      
      if (Array.isArray(response)) {
        loansArray = response;
      }
      
      console.log('✅ Loaded loans:', loansArray.length);
      
      const activeLoans = loansArray.filter(loan => 
        ['Disbursed', 'Approved'].includes(loan.status)
      ).length;
      
      const pendingLoans = loansArray.filter(loan => 
        loan.status === 'Requested'
      ).length;
      
      const totalAmount = loansArray.reduce((sum, loan) => sum + (loan.principal || 0), 0);
      const outstandingAmount = loansArray.reduce((sum, loan) => sum + (loan.outstandingBalance || 0), 0);
      
      // Calculate overdue loans
      const overdueLoans = loansArray.filter(loan => {
        if (loan.status !== 'Disbursed') return false;
        // Check if last repayment date is more than 30 days ago
        // This is simplified - would need actual repayment schedule
        return false;
      }).length;
      
      const recentLoans = loansArray
        .sort((a, b) => new Date(b.requestedAtUtc || 0) - new Date(a.requestedAtUtc || 0))
        .slice(0, 5)
        .map(l => ({
          ...l,
          memberName: 'You',
        }));
      
      return {
        total: loansArray.length,
        active: activeLoans,
        pending: pendingLoans,
        totalAmount,
        outstandingAmount,
        overdue: overdueLoans,
        recent: recentLoans,
        all: loansArray,
      };
      
    } catch (err) {
      console.error('❌ Error fetching loans:', err);
      return {
        total: 0,
        active: 0,
        pending: 0,
        totalAmount: 0,
        outstandingAmount: 0,
        overdue: 0,
        recent: [],
        all: [],
      };
    }
  };

  // Fetch all loans (for admins)
  const fetchAllLoans = async () => {
    try {
      console.log('🏦 Fetching all loans...');
      
      const response = await loansService.getAllLoans();
      
      let loansArray = [];
      
      if (Array.isArray(response)) {
        loansArray = response;
      }
      
      console.log('✅ Loaded all loans:', loansArray.length);
      
      const activeLoans = loansArray.filter(loan => 
        ['Disbursed', 'Approved'].includes(loan.status)
      ).length;
      
      const pendingLoans = loansArray.filter(loan => 
        loan.status === 'Requested'
      ).length;
      
      const totalAmount = loansArray.reduce((sum, loan) => sum + (loan.principal || 0), 0);
      const outstandingAmount = loansArray.reduce((sum, loan) => sum + (loan.outstandingBalance || 0), 0);
      
      const recentLoans = loansArray
        .sort((a, b) => new Date(b.requestedAtUtc || 0) - new Date(a.requestedAtUtc || 0))
        .slice(0, 5);
      
      return {
        total: loansArray.length,
        active: activeLoans,
        pending: pendingLoans,
        totalAmount,
        outstandingAmount,
        overdue: 0,
        recent: recentLoans,
        all: loansArray,
      };
      
    } catch (err) {
      console.error('❌ Error fetching all loans:', err);
      return {
        total: 0,
        active: 0,
        pending: 0,
        totalAmount: 0,
        outstandingAmount: 0,
        overdue: 0,
        recent: [],
        all: [],
      };
    }
  };

  // Generate recent activity from data
  const generateRecentActivity = (data) => {
    const activities = [];
    const now = new Date();
    
    // Add recent contributions
    (data.contributions?.recent || []).forEach((item, index) => {
      activities.push({
        id: `contribution-${item.id || index}`,
        title: 'New Contribution',
        description: `${formatCurrency(item.amount || 0)} recorded`,
        time: item.paidAtUtc ? timeAgo(item.paidAtUtc) : 'Recently',
        icon: <AttachMoney />,
        color: 'success',
      });
    });
    
    // Add recent members (admin only)
    if (data.members?.recent) {
      data.members.recent.forEach((member, index) => {
        activities.push({
          id: `member-${member.id || index}`,
          title: 'New Member Joined',
          description: member.memberName || `${member.firstName || ''} ${member.lastName || ''}`,
          time: member.joinedAtUtc ? timeAgo(member.joinedAtUtc) : 'Recently',
          icon: <PersonAdd />,
          color: 'primary',
        });
      });
    }
    
    // Add pending loans
    (data.loans?.all || [])
      .filter(loan => loan.status?.toLowerCase() === 'requested')
      .slice(0, 3)
      .forEach((loan, index) => {
        activities.push({
          id: `loan-${loan.id || index}`,
          title: 'Loan Request',
          description: `${formatCurrency(loan.principal || 0)} requested`,
          time: loan.requestedAtUtc ? timeAgo(loan.requestedAtUtc) : 'Recently',
          icon: <MonetizationOn />,
          color: 'warning',
        });
      });
    
    // Sort by time (newest first) and remove duplicates
    return activities
      .filter((activity, index, self) => 
        index === self.findIndex(a => a.id === activity.id)
      )
      .sort((a, b) => {
        const timeA = new Date(a.time).getTime() || 0;
        const timeB = new Date(b.time).getTime() || 0;
        return timeB - timeA;
      })
      .slice(0, 8);
  };

  // Calculate trends based on actual data
  const calculateTrends = useMemo(() => {
    const monthlyGrowth = dashboardData.contributions.monthly > 0 
      ? ((dashboardData.contributions.monthly / Math.max(dashboardData.contributions.total, 1)) * 100).toFixed(1)
      : 0;
    
    const memberGrowth = dashboardData.members.newThisMonth > 0
      ? ((dashboardData.members.newThisMonth / Math.max(dashboardData.members.total, 1)) * 100).toFixed(1)
      : 0;
    
    const loanPerformance = dashboardData.loans.active > 0 && dashboardData.loans.overdue > 0
      ? (100 - (dashboardData.loans.overdue / dashboardData.loans.active * 100)).toFixed(1)
      : '100';
    
    const collectionRate = dashboardData.members.total > 0 && dashboardData.contributions.monthly > 0
      ? ((dashboardData.contributions.monthly / (dashboardData.members.total * 1000)) * 100).toFixed(1)
      : '0';
    
    return {
      monthlyGrowth,
      memberGrowth,
      loanPerformance,
      collectionRate: Math.min(parseFloat(collectionRate), 100),
    };
  }, [dashboardData]);

  // Determine KPI data based on user role
  const getKpiData = () => {
    if (permissions.isPlatformAdmin || permissions.isTenantAdmin) {
      return [
        {
          title: 'Total Members',
          value: dashboardData.members.total.toLocaleString(),
          change: `+${dashboardData.members.newThisMonth} this month`,
          trend: dashboardData.members.newThisMonth > 0 ? 'up' : 'flat',
          icon: <People />,
          color: 'primary',
          loading: loading || refreshing,
          onClick: () => navigate('/members'),
          tooltip: `${dashboardData.members.active} active members`,
          subtitle: `${dashboardData.members.active} active`,
        },
        {
          title: 'Total Contributions',
          value: formatCurrency(dashboardData.contributions.total),
          change: `${formatCurrency(dashboardData.contributions.monthly)} this month`,
          trend: dashboardData.contributions.monthly > 0 ? 'up' : 'flat',
          icon: <AccountBalance />,
          color: 'success',
          loading: loading || refreshing,
          onClick: () => navigate('/contributions'),
          tooltip: `Monthly: ${formatCurrency(dashboardData.contributions.monthly)}`,
          subtitle: `${dashboardData.contributions.all?.length || 0} payments`,
        },
        {
          title: 'Active Loans',
          value: dashboardData.loans.active.toLocaleString(),
          change: `${dashboardData.loans.pending} pending`,
          trend: dashboardData.loans.overdue > 0 ? 'down' : dashboardData.loans.active > 0 ? 'up' : 'flat',
          icon: <MonetizationOn />,
          color: 'warning',
          loading: loading || refreshing,
          onClick: () => navigate('/loans'),
          tooltip: `${dashboardData.loans.overdue} overdue`,
          subtitle: `${formatCurrency(dashboardData.loans.outstandingAmount)} outstanding`,
        },
        {
          title: 'Loan Portfolio',
          value: formatCurrency(dashboardData.loans.totalAmount),
          change: `${calculateTrends.loanPerformance}% performing`,
          trend: calculateTrends.loanPerformance >= 90 ? 'up' : calculateTrends.loanPerformance >= 70 ? 'flat' : 'down',
          icon: <TrendingUp />,
          color: 'info',
          loading: loading || refreshing,
          onClick: () => navigate('/loans'),
          tooltip: `Collection rate: ${calculateTrends.collectionRate}%`,
          subtitle: `${dashboardData.loans.total} total loans`,
        },
      ];
    } else {
      // Member view
      return [
        {
          title: 'My Contributions',
          value: formatCurrency(dashboardData.contributions.total),
          change: `${formatCurrency(dashboardData.contributions.monthly)} this month`,
          trend: dashboardData.contributions.monthly > 0 ? 'up' : 'flat',
          icon: <AccountBalance />,
          color: 'success',
          loading: loading || refreshing,
          onClick: () => navigate('/contributions'),
          tooltip: 'Your total contributions',
          subtitle: `${dashboardData.contributions.all?.length || 0} payments`,
        },
        {
          title: 'My Loans',
          value: dashboardData.loans.active.toLocaleString(),
          change: `${formatCurrency(dashboardData.loans.outstandingAmount)} outstanding`,
          trend: dashboardData.loans.active > 0 ? 'up' : 'flat',
          icon: <MonetizationOn />,
          color: 'warning',
          loading: loading || refreshing,
          onClick: () => navigate('/loans'),
          tooltip: 'Your active loans',
          subtitle: `${dashboardData.loans.pending} pending`,
        },
        {
          title: 'Due This Month',
          value: formatCurrency(dashboardData.summary?.contributionDue || 0),
          change: dashboardData.summary?.contributionDue > 0 ? 'Pay now' : 'All paid',
          trend: dashboardData.summary?.contributionDue > 0 ? 'down' : 'up',
          icon: <Payment />,
          color: 'error',
          loading: loading || refreshing,
          onClick: () => navigate('/contributions/new'),
          tooltip: 'Your contribution due',
          subtitle: `Due: ${dashboardData.summary?.adminFeeDue > 0 ? `Fees: ${formatCurrency(dashboardData.summary.adminFeeDue)}` : ''}`,
        },
        {
          title: 'Benefits Due',
          value: formatCurrency(dashboardData.summary?.benefitsAllocated || 0),
          change: dashboardData.summary?.benefitsCollected ? 'Collected' : 'Available',
          trend: dashboardData.summary?.benefitsAllocated > 0 ? 'up' : 'flat',
          icon: <AccountBalanceWallet />,
          color: 'info',
          loading: loading || refreshing,
          onClick: () => navigate('/benefits'),
          tooltip: 'Your allocated benefits',
          subtitle: `Collected: ${formatCurrency(dashboardData.summary?.benefitsCollected || 0)}`,
        },
      ];
    }
  };

  // Quick Actions based on user role
  const quickActions = useMemo(() => {
    if (permissions.isPlatformAdmin || permissions.isTenantAdmin) {
      return [
        {
          title: 'Add Member',
          icon: <PersonAdd />,
          onClick: () => navigate('/members/add'),
          color: 'primary',
        },
        {
          title: 'Record Payment',
          icon: <Payment />,
          onClick: () => navigate('/contributions/new'),
          color: 'success',
        },
        {
          title: 'Approve Loans',
          icon: <VerifiedUser />,
          onClick: () => navigate('/loans?pending=true'),
          color: 'warning',
          badge: dashboardData.loans.pending,
        },
        {
          title: 'Run Penalties',
          icon: <WarningAmber />,
          onClick: () => handleRunPenalties(),
          color: 'error',
        },
        {
          title: 'Generate Report',
          icon: <Description />,
          onClick: () => handleExportReport(),
          color: 'info',
        },
        {
          title: 'Post Interest',
          icon: <TrendingUp />,
          onClick: () => handlePostInterest(),
          color: 'secondary',
        },
      ];
    } else {
      return [
        {
          title: 'Make Payment',
          icon: <Payment />,
          onClick: () => navigate('/contributions/new'),
          color: 'success',
        },
        {
          title: 'Request Loan',
          icon: <MonetizationOn />,
          onClick: () => navigate('/loans/request'),
          color: 'warning',
        },
        {
          title: 'View Benefits',
          icon: <AccountBalanceWallet />,
          onClick: () => navigate('/benefits'),
          color: 'info',
        },
        {
          title: 'My Statement',
          icon: <Description />,
          onClick: () => navigate('/statements'),
          color: 'primary',
        },
      ];
    }
  }, [permissions, dashboardData.loans.pending]);

  // Handle run penalties (admin only)
  const handleRunPenalties = async () => {
    try {
      // This would call the penalties service
      // const response = await penaltiesService.runPenalties();
      alert('Penalties would be run here');
    } catch (error) {
      console.error('Error running penalties:', error);
    }
  };

  // Handle post interest (admin only)
  const handlePostInterest = async () => {
    try {
      const now = new Date();
      // await loansService.postInterest(now.getFullYear(), now.getMonth() + 1);
      alert('Interest would be posted here');
    } catch (error) {
      console.error('Error posting interest:', error);
    }
  };

  // Export report function
  const handleExportReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      generatedBy: userInfo?.username,
      role: permissions.isPlatformAdmin ? 'Platform Admin' : 
            permissions.isTenantAdmin ? 'Tenant Admin' : 'Member',
      dashboardSummary: {
        members: dashboardData.members,
        contributions: dashboardData.contributions,
        loans: dashboardData.loans,
      },
      trends: calculateTrends,
      metadata: {
        user: userInfo?.username,
        tenant: userInfo?.tenantId,
        exportDate: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
      }
    };
    
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `stockcoop-report-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`);
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
  };

  // Handle time range change
  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
    // Refresh contributions data with new time range
    if (permissions.isPlatformAdmin || permissions.isTenantAdmin) {
      fetchAllContributions().then(contributionsData => {
        setDashboardData(prev => ({
          ...prev,
          contributions: contributionsData,
        }));
      });
    } else {
      fetchMyContributions().then(contributionsData => {
        setDashboardData(prev => ({
          ...prev,
          contributions: contributionsData,
        }));
      });
    }
  };

  // Handle view member
  const handleViewMember = (member) => {
    navigate(`/members/${member.id}`);
  };

  // Handle logout
  const handleLogout = async () => {
    // eslint-disable-next-line no-undef
    await authService.logout();
    navigate('/login');
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchDashboardData(true);
  };

  // Loading state
  if (loading && !refreshing) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ minHeight: '100vh' }}>
          {/* Header Skeleton */}
          <Paper sx={{ mb: 3, p: 3, borderRadius: 3, bgcolor: 'background.paper' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ flex: 1 }}>
                <Skeleton height={40} width="60%" sx={{ mb: 1 }} />
                <Skeleton height={20} width="40%" />
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Skeleton variant="circular" width={40} height={40} />
                <Skeleton variant="circular" width={40} height={40} />
              </Box>
            </Box>
          </Paper>

          {/* KPI Cards Skeleton */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {[...Array(4)].map((_, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Skeleton height={180} sx={{ borderRadius: 2 }} />
              </Grid>
            ))}
          </Grid>

          {/* Content Skeleton */}
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <Skeleton height={400} sx={{ borderRadius: 2, mb: 3 }} />
              <Skeleton height={200} sx={{ borderRadius: 2 }} />
            </Grid>
            <Grid item xs={12} lg={4}>
              <Skeleton height={300} sx={{ borderRadius: 2, mb: 3 }} />
              <Skeleton height={300} sx={{ borderRadius: 2 }} />
            </Grid>
          </Grid>
        </Box>
      </Container>
    );
  }

  const kpiData = getKpiData();

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      bgcolor: 'background.default',
      background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.03)} 0%, ${alpha(theme.palette.background.default, 1)} 100%)`,
    }}>
      <Container maxWidth="xl" sx={{ py: { xs: 1, sm: 2, md: 3 } }}>
        {/* Header */}
        <Paper
          component={motion.div}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          sx={{
            mb: 3,
            p: 3,
            borderRadius: 3,
            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.primary.light} 100%)`,
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
            '&:before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)',
            }
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' }, 
              justifyContent: 'space-between', 
              alignItems: { xs: 'flex-start', sm: 'center' }, 
              gap: 2,
              mb: 3 
            }}>
              <Box>
                <Typography variant="h4" fontWeight={900} gutterBottom>
                  Welcome back, {userInfo?.firstName || userInfo?.username || 'User'}! 👋
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: 600 }}>
                  {permissions.isPlatformAdmin && 'Platform Administrator • You have full system access'}
                  {permissions.isTenantAdmin && !permissions.isPlatformAdmin && 
                    `Managing ${dashboardData.members.total} members • ${formatCurrency(dashboardData.contributions.total)} in contributions • ${dashboardData.loans.active} active loans`
                  }
                  {!permissions.isPlatformAdmin && !permissions.isTenantAdmin && 
                    `Your account • ${dashboardData.contributions.all?.length || 0} contributions • ${dashboardData.loans.active} active loans`
                  }
                </Typography>
              </Box>
              
              <Stack direction="row" spacing={1}>
                <Tooltip title={refreshing ? "Refreshing..." : "Refresh data"}>
                  <IconButton
                    onClick={handleRefresh}
                    disabled={refreshing}
                    sx={{ 
                      color: 'white',
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                    }}
                  >
                    <Refresh sx={{ 
                      animation: refreshing ? 'spin 1s linear infinite' : 'none',
                      '@keyframes spin': {
                        '0%': { transform: 'rotate(0deg)' },
                        '100%': { transform: 'rotate(360deg)' },
                      }
                    }} />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Dashboard options">
                  <IconButton
                    onClick={(e) => setStatsMenuAnchor(e.currentTarget)}
                    sx={{ 
                      color: 'white',
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                    }}
                  >
                    <MoreVert />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>
            
            <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 1 }}>
              <Chip 
                icon={<Group sx={{ color: 'white !important' }} />} 
                label={`Group: ${userInfo?.tenantId || 'Default'}`}
                variant="filled"
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  '& .MuiChip-icon': { color: 'white' }
                }}
              />
              <Chip 
                icon={<VerifiedUser sx={{ color: 'white !important' }} />} 
                label={`Role: ${userInfo?.roles?.[0] || 'Member'}`}
                variant="filled"
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  '& .MuiChip-icon': { color: 'white' }
                }}
              />
              <Chip 
                icon={<CalendarToday sx={{ color: 'white !important' }} />} 
                label={format(new Date(), 'EEEE, MMMM d, yyyy')}
                variant="filled"
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  '& .MuiChip-icon': { color: 'white' }
                }}
              />
              {dashboardData.contributions.total > 0 && (
                <Chip 
                  icon={<AccountBalance sx={{ color: 'white !important' }} />} 
                  label={`Collected: ${formatCurrency(dashboardData.contributions.total)}`}
                  variant="filled"
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.2)', 
                    color: 'white',
                    '& .MuiChip-icon': { color: 'white' }
                  }}
                />
              )}
            </Stack>
          </Box>
        </Paper>

        {/* View Mode Tabs */}
        <Box sx={{ mb: 3 }}>
          <Tabs
            value={viewMode}
            onChange={(e, newValue) => setViewMode(newValue)}
            variant={isMobile ? 'fullWidth' : 'standard'}
            sx={{
              '& .MuiTab-root': {
                minHeight: 48,
                fontWeight: 600,
              },
            }}
          >
            <Tab value="overview" label="Overview" icon={<DashboardIcon />} iconPosition="start" />
            <Tab value="analytics" label="Analytics" icon={<Analytics />} iconPosition="start" />
            <Tab value="detailed" label="Detailed" icon={<Insights />} iconPosition="start" />
          </Tabs>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3, 
              borderRadius: 2,
              animation: 'slideIn 0.3s ease',
              '@keyframes slideIn': {
                '0%': { transform: 'translateY(-20px)', opacity: 0 },
                '100%': { transform: 'translateY(0)', opacity: 1 },
              }
            }}
            action={
              <Button color="inherit" size="small" onClick={handleRefresh}>
                RETRY
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* KPI Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {kpiData.map((kpi, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <EnhancedKPICard {...kpi} theme={theme} />
            </Grid>
          ))}
        </Grid>

        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Left Column */}
          <Grid item xs={12} lg={8}>
            <Stack spacing={3}>
              {/* Chart Section */}
              <Card sx={{ 
                borderRadius: 2,
                overflow: 'hidden',
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ 
                    display: 'flex', 
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'space-between', 
                    alignItems: { xs: 'flex-start', sm: 'center' }, 
                    mb: 3,
                    gap: 2 
                  }}>
                    <Box>
                      <Typography variant="h5" fontWeight={800} gutterBottom>
                        Contribution Analytics
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Track contributions over time
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <ToggleButtonGroup
                        value={timeRange}
                        exclusive
                        onChange={(e, newRange) => newRange && handleTimeRangeChange(newRange)}
                        size="small"
                      >
                        <ToggleButton value="week">Week</ToggleButton>
                        <ToggleButton value="month">Month</ToggleButton>
                        <ToggleButton value="quarter">Quarter</ToggleButton>
                      </ToggleButtonGroup>
                      <ToggleButtonGroup
                        value={chartType}
                        exclusive
                        onChange={(e, newType) => newType && setChartType(newType)}
                        size="small"
                      >
                        <ToggleButton value="bar">
                          <BarChart fontSize="small" />
                        </ToggleButton>
                        <ToggleButton value="line">
                          <Timeline fontSize="small" />
                        </ToggleButton>
                      </ToggleButtonGroup>
                    </Stack>
                  </Box>
                  
                  <EnhancedChart 
                    data={dashboardData.contributions.chartData}
                    loading={loading || refreshing}
                    theme={theme}
                    type={chartType}
                    title="Contribution Trends"
                    timeRange={timeRange}
                    onTimeRangeChange={handleTimeRangeChange}
                  />
                </CardContent>
              </Card>

              {/* Performance Metrics - Show for admins, hide for members */}
              {(permissions.isPlatformAdmin || permissions.isTenantAdmin) && viewMode !== 'overview' && (
                <Card sx={{ 
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h5" fontWeight={800} gutterBottom>
                      Performance Metrics
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Key performance indicators for your cooperative
                    </Typography>
                    
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Card sx={{ p: 3, borderRadius: 2 }}>
                          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                            Collection Performance
                          </Typography>
                          <Box sx={{ mt: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="body2" fontWeight={600}>
                                Monthly Collection Rate
                              </Typography>
                              <Typography variant="body2" fontWeight={700}>
                                {calculateTrends.collectionRate}%
                              </Typography>
                            </Box>
                            <LinearProgress 
                              variant="determinate" 
                              value={calculateTrends.collectionRate} 
                              sx={{ 
                                height: 8,
                                borderRadius: 4,
                                bgcolor: alpha(theme.palette.grey[500], 0.1),
                                '& .MuiLinearProgress-bar': {
                                  bgcolor: theme.palette.success.main,
                                  borderRadius: 4,
                                }
                              }}
                            />
                          </Box>
                          <Box sx={{ mt: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="body2" fontWeight={600}>
                                Member Participation
                              </Typography>
                              <Typography variant="body2" fontWeight={700}>
                                {dashboardData.members.total > 0 
                                  ? Math.round((dashboardData.members.active / dashboardData.members.total) * 100) 
                                  : 0}%
                              </Typography>
                            </Box>
                            <LinearProgress 
                              variant="determinate" 
                              value={dashboardData.members.total > 0 
                                ? (dashboardData.members.active / dashboardData.members.total) * 100 
                                : 0} 
                              sx={{ 
                                height: 8,
                                borderRadius: 4,
                                bgcolor: alpha(theme.palette.grey[500], 0.1),
                                '& .MuiLinearProgress-bar': {
                                  bgcolor: theme.palette.primary.main,
                                  borderRadius: 4,
                                }
                              }}
                            />
                          </Box>
                        </Card>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Card sx={{ p: 3, borderRadius: 2 }}>
                          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                            Financial Health
                          </Typography>
                          <Stack spacing={3} sx={{ mt: 2 }}>
                            <Box>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                Loans to Contributions Ratio
                              </Typography>
                              <LinearProgress 
                                variant="determinate" 
                                value={dashboardData.contributions.total > 0 
                                  ? Math.min((dashboardData.loans.totalAmount / dashboardData.contributions.total) * 100, 100) 
                                  : 0} 
                                sx={{ 
                                  height: 8,
                                  borderRadius: 4,
                                  bgcolor: alpha(theme.palette.grey[500], 0.1),
                                  '& .MuiLinearProgress-bar': {
                                    bgcolor: dashboardData.loans.totalAmount > dashboardData.contributions.total * 0.5 
                                      ? theme.palette.error.main 
                                      : theme.palette.warning.main,
                                    borderRadius: 4,
                                  }
                                }}
                              />
                            </Box>
                            <Box>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                Monthly Growth
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Typography variant="h5" fontWeight={800} color="success.main">
                                  +{calculateTrends.monthlyGrowth}%
                                </Typography>
                                <TrendingUpIcon color="success" />
                              </Box>
                            </Box>
                          </Stack>
                        </Card>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              )}

              {/* Recent Activity Timeline - Show for members */}
              {!permissions.isPlatformAdmin && !permissions.isTenantAdmin && (
                <Card sx={{ 
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                      <Typography variant="h5" fontWeight={800}>
                        Recent Activity
                      </Typography>
                      <Notifications color="primary" />
                    </Box>
                    
                    <ActivityTimeline 
                      activities={dashboardData.recentActivity}
                      loading={loading || refreshing}
                    />
                  </CardContent>
                </Card>
              )}
            </Stack>
          </Grid>

          {/* Right Column */}
          <Grid item xs={12} lg={4}>
            <Stack spacing={3}>
              {/* Quick Actions */}
              <Card sx={{ 
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" fontWeight={800}>
                      Quick Actions
                    </Typography>
                    <Speed color="primary" />
                  </Box>
                  
                  <Grid container spacing={2}>
                    {quickActions.map((action, index) => (
                      <Grid item xs={6} key={index}>
                        <Badge
                          badgeContent={action.badge}
                          color="error"
                          overlap="circular"
                          invisible={!action.badge}
                        >
                          <Card
                            component={motion.div}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            sx={{
                              width: '100%',
                              borderRadius: 2,
                              cursor: 'pointer',
                              background: `linear-gradient(135deg, ${theme.palette[action.color].main} 0%, ${theme.palette[action.color].dark} 100%)`,
                              color: 'white',
                              transition: 'all 0.3s',
                              '&:hover': {
                                boxShadow: `0 8px 32px ${alpha(theme.palette[action.color].main, 0.3)}`,
                              }
                            }}
                            onClick={action.onClick}
                          >
                            <CardContent sx={{ p: 2.5, textAlign: 'center' }}>
                              <Avatar sx={{ 
                                bgcolor: 'rgba(255,255,255,0.2)', 
                                color: 'white',
                                width: 48,
                                height: 48,
                                mx: 'auto',
                                mb: 2,
                              }}>
                                {action.icon}
                              </Avatar>
                              <Typography variant="body2" fontWeight={600}>
                                {action.title}
                              </Typography>
                            </CardContent>
                          </Card>
                        </Badge>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>

              {/* Recent Members - Show for admins */}
              {(permissions.isPlatformAdmin || permissions.isTenantAdmin) && (
                <Card sx={{ 
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                      <Typography variant="h5" fontWeight={800}>
                        Recent Members
                      </Typography>
                      <Badge 
                        badgeContent={dashboardData.members.recent.length} 
                        color="primary"
                        max={99}
                      >
                        <People color="primary" />
                      </Badge>
                    </Box>
                    
                    <RecentMembersList 
                      members={dashboardData.members.recent}
                      loading={loading || refreshing}
                      onViewMember={handleViewMember}
                    />
                    
                    {dashboardData.members.recent.length > 0 && (
                      <Button
                        fullWidth
                        variant="text"
                        endIcon={<ArrowForward />}
                        onClick={() => navigate('/members')}
                        sx={{ mt: 2 }}
                      >
                        View All Members
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Recent Contributions */}
              <Card sx={{ 
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" fontWeight={800}>
                      Recent Contributions
                    </Typography>
                    <Badge 
                      badgeContent={dashboardData.contributions.recent.length} 
                      color="success"
                      max={99}
                    >
                      <AttachMoney color="success" />
                    </Badge>
                  </Box>
                  
                  <RecentContributions 
                    contributions={dashboardData.contributions.recent}
                    loading={loading || refreshing}
                    onViewAll={() => navigate('/contributions')}
                  />
                </CardContent>
              </Card>

              {/* Recent Loans */}
              <Card sx={{ 
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" fontWeight={800}>
                      Recent Loans
                    </Typography>
                    <Badge 
                      badgeContent={dashboardData.loans.recent.length} 
                      color="warning"
                      max={99}
                    >
                      <MonetizationOn color="warning" />
                    </Badge>
                  </Box>
                  
                  <RecentLoans 
                    loans={dashboardData.loans.recent}
                    loading={loading || refreshing}
                    onViewAll={() => navigate('/loans')}
                  />
                </CardContent>
              </Card>

              {/* Activity Timeline - Show for admins */}
              {(permissions.isPlatformAdmin || permissions.isTenantAdmin) && (
                <Card sx={{ 
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                      <Typography variant="h5" fontWeight={800}>
                        Recent Activity
                      </Typography>
                      <Notifications color="primary" />
                    </Box>
                    
                    <ActivityTimeline 
                      activities={dashboardData.recentActivity}
                      loading={loading || refreshing}
                    />
                  </CardContent>
                </Card>
              )}
            </Stack>
          </Grid>
        </Grid>

        {/* Footer */}
        <Box sx={{ 
          mt: 4, 
          pt: 3, 
          borderTop: '1px solid', 
          borderColor: alpha(theme.palette.grey[500], 0.1),
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          color: 'text.secondary',
        }}>
          <Box>
            <Typography variant="caption" display="block" gutterBottom>
              StockCoop Dashboard • Last updated: {format(new Date(), 'HH:mm:ss')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {dashboardData.members.total} members • {dashboardData.contributions.all?.length || 0} contributions • {dashboardData.loans.total} loans
            </Typography>
          </Box>
          
          <Stack direction="row" spacing={2}>
            <Button
              variant="text"
              size="small"
              startIcon={<Download />}
              onClick={handleExportReport}
            >
              Export Data
            </Button>
            <Button
              variant="text"
              size="small"
              startIcon={<Help />}
              onClick={() => navigate('/help')}
            >
              Help
            </Button>
            <Button
              variant="text"
              size="small"
              color="error"
              startIcon={<ExitToApp />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Stack>
        </Box>

        {/* Floating Action Button */}
        {isMobile && (
          <Fab
            color="primary"
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
            }}
            onClick={() => navigate('/contributions/new')}
          >
            <AddCircle />
          </Fab>
        )}

        {/* Dashboard Options Menu */}
        <Menu
          anchorEl={statsMenuAnchor}
          open={Boolean(statsMenuAnchor)}
          onClose={() => setStatsMenuAnchor(null)}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          PaperProps={{
            sx: {
              mt: 1,
              minWidth: 220,
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            }
          }}
        >
          <MenuItem onClick={() => {
            handleRefresh();
            setStatsMenuAnchor(null);
          }}>
            <ListItemIcon>
              <Refresh fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Refresh Data" secondary="Update all dashboard data" />
          </MenuItem>
          <MenuItem onClick={() => {
            handleExportReport();
            setStatsMenuAnchor(null);
          }}>
            <ListItemIcon>
              <Download fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Export Report" secondary="Download detailed report" />
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => {
            navigate('/settings');
            setStatsMenuAnchor(null);
          }}>
            <ListItemIcon>
              <Settings fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Settings" />
          </MenuItem>
          <MenuItem onClick={() => {
            navigate('/help');
            setStatsMenuAnchor(null);
          }}>
            <ListItemIcon>
              <Help fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Help & Support" />
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <ExitToApp fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </MenuItem>
        </Menu>
      </Container>
    </Box>
  );
};

export default Dashboard;