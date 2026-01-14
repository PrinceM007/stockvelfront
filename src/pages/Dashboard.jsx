/* eslint-disable react-hooks/rules-of-hooks */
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
  Typography as MuiTypography,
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
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO, subDays, startOfMonth, endOfMonth, subMonths, isWithinInterval } from 'date-fns';

// Import services (using your real APIs)
import { membersService } from '../services/members.service';
import { contributionsService } from '../services/contributions.service';
import { loansService } from '../services/loans.service';
import authService from '../services/auth.service';

// Enhanced Chart Component
const EnhancedChart = ({ data, loading, theme, type = 'bar', title, timeRange }) => {
  if (loading) {
    return (
      <Box sx={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!data || data.length === 0) {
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

  const maxAmount = Math.max(...data.map(item => item.amount || 0));

  const renderBarChart = () => (
    <Box sx={{ height: 320, position: 'relative', p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', height: 'calc(100% - 60px)', gap: 1.5 }}>
        {data.map((item, index) => {
          const height = ((item.amount || 0) / Math.max(maxAmount, 1)) * 100;
          const date = item.date ? parseISO(item.date) : new Date();
          const isToday = format(new Date(), 'yyyy-MM-dd') === item.date;
          
          return (
            <Tooltip
              key={index}
              title={`${format(date, 'MMM d')}: R${(item.amount || 0).toLocaleString()}`}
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
          {data?.[0]?.date ? format(parseISO(data[0].date), 'MMM d, yyyy') : 'Start'}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {data?.[data.length - 1]?.date ? format(parseISO(data[data.length - 1].date), 'MMM d, yyyy') : 'End'}
        </Typography>
      </Box>
    </Box>
  );

  const renderLineChart = () => (
    <Box sx={{ height: 320, position: 'relative', p: 2 }}>
      <Box sx={{ height: 'calc(100% - 60px)', position: 'relative' }}>
        <svg width="100%" height="100%">
          <path
            d={`M ${data.map((item, i) => {
              const x = (i / (data.length - 1)) * 100;
              const y = 100 - ((item.amount || 0) / Math.max(maxAmount, 1)) * 100;
              return `${i === 0 ? 'M' : 'L'} ${x}% ${y}%`;
            }).join(' ')}`}
            fill="none"
            stroke={theme.palette.primary.main}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {data.map((item, i) => {
            const x = (i / (data.length - 1)) * 100;
            const y = 100 - ((item.amount || 0) / Math.max(maxAmount, 1)) * 100;
            return (
              <circle
                key={i}
                cx={`${x}%`}
                cy={`${y}%`}
                r="4"
                fill={theme.palette.primary.main}
                stroke={theme.palette.background.paper}
                strokeWidth="2"
              />
            );
          })}
        </svg>
      </Box>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 1 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {data?.[0]?.date ? format(parseISO(data[0].date), 'MMM d') : 'Start'}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {data?.[data.length - 1]?.date ? format(parseISO(data[data.length - 1].date), 'MMM d') : 'End'}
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
        <Chip
          icon={type === 'bar' ? <BarChart /> : <Timeline />}
          label={type === 'bar' ? 'Bar Chart' : 'Line Chart'}
          size="small"
          variant="outlined"
        />
      </Box>
      {type === 'bar' ? renderBarChart() : renderLineChart()}
    </Box>
  );
};

// Enhanced KPI Card
const EnhancedKPICard = ({ title, value, change, icon, color, loading, onClick, trend, tooltip }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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
            
            <Typography variant="h6" color="text.secondary" fontWeight={500}>
              {title}
            </Typography>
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
                  {member.firstName?.[0]?.toUpperCase() || '?'}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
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
const RecentContributions = ({ contributions, loading }) => {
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
      </Box>
    );
  }

  return (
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
              <ListItemText
                primary={
                  <Typography variant="body1" fontWeight={600}>
                    {contribution.memberName || 'Anonymous Member'}
                  </Typography>
                }
                secondary={
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarToday fontSize="small" sx={{ fontSize: 12 }} />
                      <Typography variant="caption" color="text.secondary">
                        {contribution.date ? format(parseISO(contribution.date), 'MMM d, yyyy') : 'No date'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <AccessTime fontSize="small" sx={{ fontSize: 12 }} />
                      <Typography variant="caption" color="text.secondary">
                        {contribution.createdAt ? format(parseISO(contribution.createdAt), 'h:mm a') : ''}
                      </Typography>
                    </Box>
                  </Stack>
                }
              />
              <Typography variant="h6" fontWeight={700} color="success.main">
                R{(contribution.amount || 0).toLocaleString()}
              </Typography>
            </ListItem>
          </motion.div>
        ))}
      </AnimatePresence>
    </List>
  );
};

const Dashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  // State Management
  const [dashboardData, setDashboardData] = useState({
    members: { total: 0, active: 0, newThisMonth: 0, recent: [] },
    contributions: { 
      total: 0, 
      monthly: 0, 
      weekly: 0,
      average: 0,
      chartData: [],
      recent: []
    },
    loans: { 
      total: 0, 
      active: 0, 
      pending: 0, 
      totalAmount: 0,
      overdue: 0 
    },
    recentActivity: [],
  });
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [timeRange, setTimeRange] = useState('week');
  const [statsMenuAnchor, setStatsMenuAnchor] = useState(null);
  const [viewMode, setViewMode] = useState('overview');
  const [chartType, setChartType] = useState('bar');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd'),
  });

  // Initialize user info
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || !user.token) {
      navigate('/login');
      return;
    }
    
    setUserInfo(user);
    fetchDashboardData();
  }, [navigate]);

  // Fetch all dashboard data
  const fetchDashboardData = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      
      setError(null);
      
      const [membersData, contributionsData, loansData, activityData] = await Promise.all([
        fetchMembers(),
        fetchContributions(),
        fetchLoans(),
        fetchRecentActivity(),
      ]);
      
      setDashboardData({
        members: membersData,
        contributions: contributionsData,
        loans: loansData,
        recentActivity: activityData,
      });
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch members data using your real API
  const fetchMembers = async () => {
    try {
      console.log('📋 Fetching members for dashboard...');
      
      const params = {
        page: 1,
        pageSize: 1000,
        search: '',
        status: 'all',
        sortBy: 'name_asc'
      };
      
      const response = await membersService.getMembers(params);
      
      let membersArray = [];
      let totalMembers = 0;
      
      // Handle different response formats (as per your API structure)
      if (Array.isArray(response)) {
        membersArray = response;
        totalMembers = response.length;
      } else if (response && typeof response === 'object') {
        if (Array.isArray(response.items)) {
          membersArray = response.items;
          totalMembers = response.totalCount || response.items.length;
        } else if (Array.isArray(response.members)) {
          membersArray = response.members;
          totalMembers = response.total || response.members.length;
        } else if (Array.isArray(response.data)) {
          membersArray = response.data;
          totalMembers = response.total || response.data.length;
        }
      }
      
      console.log('✅ Loaded members:', membersArray.length);
      
      // Check localStorage for recent registrations
      try {
        const saved = localStorage.getItem('stokvels_recent_member_registrations_v2');
        if (saved) {
          const recentRegistrations = JSON.parse(saved);
          if (Array.isArray(recentRegistrations) && recentRegistrations.length > 0) {
            recentRegistrations.forEach(localMember => {
              const exists = membersArray.some(apiMember => 
                apiMember.email === localMember.email || 
                apiMember.username === localMember.username
              );
              
              if (!exists) {
                membersArray.push({
                  ...localMember,
                  isLocalRecord: true
                });
              }
            });
          }
        }
      } catch (localError) {
        console.warn('Could not load recent registrations:', localError);
      }
      
      const activeMembers = membersArray.filter(m => m.isActive || m.status === 'active').length;
      
      // Calculate new members this month
      const startOfCurrentMonth = startOfMonth(new Date());
      const newThisMonth = membersArray.filter(m => 
        new Date(m.joinedDate || m.createdAt || m.registeredAt) >= startOfCurrentMonth
      ).length;
      
      // Get recent members
      const recentMembers = membersArray
        .sort((a, b) => new Date(b.registeredAt || b.createdAt) - new Date(a.registeredAt || a.createdAt))
        .slice(0, 5);
      
      return {
        total: membersArray.length,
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

  // Fetch contributions data using your real API
  const fetchContributions = async () => {
    try {
      console.log('💰 Fetching contributions for dashboard...');
      
      const response = await contributionsService.getContributions({
        take: 1000,
      });
      
      let contributionsArray = [];
      
      // Handle different response formats (as per your API structure)
      if (Array.isArray(response)) {
        contributionsArray = response;
      } else if (response && typeof response === 'object') {
        if (Array.isArray(response.items)) {
          contributionsArray = response.items;
        } else if (Array.isArray(response.contributions)) {
          contributionsArray = response.contributions;
        } else if (Array.isArray(response.data)) {
          contributionsArray = response.data;
        }
      }
      
      console.log('✅ Loaded contributions:', contributionsArray.length);
      
      const total = contributionsArray.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
      
      // Calculate time-based totals
      const now = new Date();
      const oneWeekAgo = subDays(now, 7);
      const oneMonthAgo = subDays(now, 30);
      const startOfCurrentMonth = startOfMonth(now);
      
      const weekly = contributionsArray
        .filter(c => new Date(c.date || c.createdAt) >= oneWeekAgo)
        .reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
      
      const monthly = contributionsArray
        .filter(c => new Date(c.date || c.createdAt) >= startOfCurrentMonth)
        .reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
      
      // Calculate average contribution
      const average = contributionsArray.length > 0 ? total / contributionsArray.length : 0;
      
      // Prepare chart data
      let chartData = [];
      const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90;
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = format(date, 'yyyy-MM-dd');
        
        const dayTotal = contributionsArray
          .filter(c => {
            const contributionDate = new Date(c.date || c.createdAt);
            return format(contributionDate, 'yyyy-MM-dd') === dateStr;
          })
          .reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
        
        chartData.push({
          date: dateStr,
          amount: dayTotal,
        });
      }
      
      // Get recent contributions
      const recentContributions = contributionsArray
        .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt))
        .slice(0, 5);
      
      return {
        total,
        monthly,
        weekly,
        average,
        chartData,
        recent: recentContributions,
        all: contributionsArray,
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
      };
    }
  };

  // Fetch loans data using your real API and localStorage
  const fetchLoans = async () => {
    try {
      console.log('🏦 Fetching loans for dashboard...');
      
      let loansArray = [];
      
      // Try to load from localStorage first
      try {
        const savedLoans = localStorage.getItem('stokvels_loans');
        if (savedLoans) {
          loansArray = JSON.parse(savedLoans);
          if (!Array.isArray(loansArray)) {
            loansArray = [];
          }
        }
      } catch (localError) {
        console.warn('Could not load loans from localStorage:', localError);
      }
      
      // Try API as well
      try {
        const apiLoans = await loansService.getLoans({
          status: 'all',
        });
        
        if (Array.isArray(apiLoans)) {
          // Merge API loans with local loans
          const apiLoanIds = new Set(apiLoans.map(loan => loan.id));
          const uniqueLocalLoans = loansArray.filter(loan => !apiLoanIds.has(loan.id));
          loansArray = [...apiLoans, ...uniqueLocalLoans];
        }
      } catch (apiError) {
        console.log('Using local loans data only');
      }
      
      console.log('✅ Loaded loans:', loansArray.length);
      
      const activeLoans = loansArray.filter(loan => 
        loan.status?.toLowerCase() === 'active' || 
        loan.status?.toLowerCase() === 'approved'
      ).length;
      
      const pendingLoans = loansArray.filter(loan => 
        loan.status?.toLowerCase() === 'pending'
      ).length;
      
      // Calculate overdue loans
      const overdueLoans = loansArray.filter(loan => {
        if (!loan.dueDate) return false;
        const dueDate = new Date(loan.dueDate);
        const now = new Date();
        return dueDate < now && (loan.status?.toLowerCase() === 'active' || loan.status?.toLowerCase() === 'approved');
      }).length;
      
      const totalAmount = loansArray.reduce((sum, loan) => sum + (parseFloat(loan.principal) || 0), 0);
      
      return {
        total: loansArray.length,
        active: activeLoans,
        pending: pendingLoans,
        totalAmount,
        overdue: overdueLoans,
        all: loansArray,
      };
      
    } catch (err) {
      console.error('❌ Error fetching loans:', err);
      return {
        total: 0,
        active: 0,
        pending: 0,
        totalAmount: 0,
        overdue: 0,
        all: [],
      };
    }
  };

  // Fetch recent activity from all sources
  const fetchRecentActivity = async () => {
    try {
      const [members, contributions, loans] = await Promise.all([
        fetchMembers(),
        fetchContributions(),
        fetchLoans(),
      ]);
      
      const activities = [];
      const now = new Date();
      
      // Add recent contributions
      contributions.recent.forEach((contribution, index) => {
        activities.push({
          id: `contribution-${contribution.id || index}`,
          title: 'New Contribution',
          description: `R${(contribution.amount || 0).toLocaleString()} recorded`,
          time: format(new Date(contribution.date || contribution.createdAt || now), 'MMM d, h:mm a'),
          icon: <AttachMoney />,
          color: 'success',
        });
      });
      
      // Add recent members
      members.recent.forEach((member, index) => {
        activities.push({
          id: `member-${member.id || index}`,
          title: 'New Member',
          description: `${member.firstName || ''} ${member.lastName || ''} joined`,
          time: format(new Date(member.registeredAt || member.createdAt || now), 'MMM d, h:mm a'),
          icon: <PersonAdd />,
          color: 'primary',
        });
      });
      
      // Add pending loans
      loans.all
        .filter(loan => loan.status?.toLowerCase() === 'pending')
        .slice(0, 3)
        .forEach((loan, index) => {
          activities.push({
            id: `loan-${loan.id || index}`,
            title: 'Loan Request',
            description: `R${(loan.principal || 0).toLocaleString()} requested`,
            time: format(new Date(loan.createdAt || now), 'MMM d, h:mm a'),
            icon: <MonetizationOn />,
            color: 'warning',
          });
        });
      
      // Sort by time (newest first) and limit to 10
      return activities
        .sort((a, b) => new Date(b.time) - new Date(a.time))
        .slice(0, 10);
      
    } catch (err) {
      console.error('Error fetching recent activity:', err);
      return [];
    }
  };

  // Format currency (ZAR)
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // Handle logout
  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  // Calculate trends based on actual data
  const calculateTrends = useMemo(() => {
    const monthlyGrowth = dashboardData.contributions.monthly > 0 
      ? ((dashboardData.contributions.monthly / Math.max(dashboardData.contributions.total, 1)) * 100).toFixed(1)
      : 0;
    
    const memberGrowth = dashboardData.members.newThisMonth > 0
      ? ((dashboardData.members.newThisMonth / Math.max(dashboardData.members.total, 1)) * 100).toFixed(1)
      : 0;
    
    const loanPerformance = dashboardData.loans.overdue > 0 
      ? (100 - (dashboardData.loans.overdue / Math.max(dashboardData.loans.active, 1) * 100)).toFixed(1)
      : 100;
    
    const collectionRate = dashboardData.contributions.total > 0
      ? ((dashboardData.contributions.monthly / (dashboardData.members.total * 1000)) * 100).toFixed(1) // Assuming 1000 target per member
      : 0;
    
    return {
      monthlyGrowth,
      memberGrowth,
      loanPerformance,
      collectionRate: Math.min(collectionRate, 100),
    };
  }, [dashboardData]);

  // KPI Data with real data
  const kpiData = [
    {
      title: 'Total Members',
      value: dashboardData.members.total.toLocaleString(),
      change: `${dashboardData.members.newThisMonth} new this month`,
      trend: dashboardData.members.newThisMonth > 0 ? 'up' : 'flat',
      icon: <People />,
      color: 'primary',
      loading: loading || refreshing,
      onClick: () => navigate('/members'),
      tooltip: `${dashboardData.members.active} active members`,
    },
    {
      title: 'Total Contributions',
      value: formatCurrency(dashboardData.contributions.total),
      change: `${formatCurrency(dashboardData.contributions.weekly)} this week`,
      trend: dashboardData.contributions.weekly > 0 ? 'up' : 'flat',
      icon: <AccountBalance />,
      color: 'success',
      loading: loading || refreshing,
      onClick: () => navigate('/contributions'),
      tooltip: `Monthly: ${formatCurrency(dashboardData.contributions.monthly)}`,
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
      tooltip: `${dashboardData.loans.overdue} overdue loans`,
    },
    {
      title: 'Loan Portfolio',
      value: formatCurrency(dashboardData.loans.totalAmount),
      change: `${calculateTrends.loanPerformance}% performance`,
      trend: calculateTrends.loanPerformance >= 80 ? 'up' : calculateTrends.loanPerformance >= 60 ? 'flat' : 'down',
      icon: <TrendingUp />,
      color: 'info',
      loading: loading || refreshing,
      onClick: () => navigate('/loans'),
      tooltip: `Collection rate: ${calculateTrends.collectionRate}%`,
    },
  ];

  // Quick Actions
  const quickActions = [
    {
      title: 'Add Member',
      icon: <PersonAdd />,
      onClick: () => navigate('/members?add=true'),
      color: 'primary',
    },
    {
      title: 'Record Contribution',
      icon: <Payment />,
      onClick: () => navigate('/contributions/new'),
      color: 'success',
    },
    {
      title: 'Request Loan',
      icon: <AccountBalanceWallet />,
      onClick: () => navigate('/loans?request=true'),
      color: 'warning',
    },
    {
      title: 'Generate Report',
      icon: <Description />,
      onClick: () => handleExportReport(),
      color: 'info',
    },
  ];

  // Export report function
  const handleExportReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      dashboardSummary: {
        members: dashboardData.members,
        contributions: dashboardData.contributions,
        loans: dashboardData.loans,
      },
      trends: calculateTrends,
      metadata: {
        user: userInfo?.username,
        group: userInfo?.groupId,
        exportDate: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
      }
    };
    
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `stockcoop-dashboard-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`);
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
  };

  // Handle time range change
  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
    // Refetch contributions data with new time range
    fetchContributions().then(contributionsData => {
      setDashboardData(prev => ({
        ...prev,
        contributions: contributionsData,
      }));
    });
  };

  // Handle view member
  const handleViewMember = (member) => {
    navigate(`/members/${member.id || member.username}`);
  };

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
                  Welcome back, {userInfo?.username || 'User'}! 👋
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: 600 }}>
                  {dashboardData.members.total > 0 
                    ? `Managing ${dashboardData.members.total} members • ${formatCurrency(dashboardData.contributions.total)} in contributions • ${dashboardData.loans.active} active loans`
                    : 'Welcome to StockCoop Dashboard - Start managing your cooperative'
                  }
                </Typography>
              </Box>
              
              <Stack direction="row" spacing={1}>
                <Tooltip title={refreshing ? "Refreshing..." : "Refresh data"}>
                  <IconButton
                    onClick={() => fetchDashboardData()}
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
                label={`Group: ${userInfo?.groupId || 'Default'}`}
                variant="filled"
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  '& .MuiChip-icon': { color: 'white' }
                }}
              />
              <Chip 
                icon={<VerifiedUser sx={{ color: 'white !important' }} />} 
                label={`Role: ${userInfo?.role || 'User'}`}
                variant="filled"
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  '& .MuiChip-icon': { color: 'white' }
                }}
              />
              <Chip 
                icon={<CalendarToday sx={{ color: 'white !important' }} />} 
                label={format(new Date(), 'MMM d, yyyy')}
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

        {/* View Mode Toggle */}
        <Box sx={{ 
          mb: 3, 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2 
        }}>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newMode) => newMode && setViewMode(newMode)}
            sx={{ 
              bgcolor: 'background.paper', 
              borderRadius: 2,
              p: 0.5,
              border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
            }}
            size={isMobile ? 'small' : 'medium'}
          >
            <ToggleButton value="overview" sx={{ borderRadius: 1, px: 3 }}>
              <DashboardIcon sx={{ mr: 1, fontSize: { xs: 16, sm: 20 } }} />
              <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
                Overview
              </Typography>
            </ToggleButton>
            <ToggleButton value="analytics" sx={{ borderRadius: 1, px: 3 }}>
              <Analytics sx={{ mr: 1, fontSize: { xs: 16, sm: 20 } }} />
              <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
                Analytics
              </Typography>
            </ToggleButton>
            <ToggleButton value="detailed" sx={{ borderRadius: 1, px: 3 }}>
              <Insights sx={{ mr: 1, fontSize: { xs: 16, sm: 20 } }} />
              <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
                Detailed
              </Typography>
            </ToggleButton>
          </ToggleButtonGroup>

          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<FilterList />}
              onClick={() => setFilterOpen(true)}
              size={isMobile ? 'small' : 'medium'}
            >
              Filters
            </Button>
            <TextField
              size="small"
              placeholder="Search members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{ width: { xs: '100%', sm: 200 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>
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
              <Button color="inherit" size="small" onClick={() => fetchDashboardData()}>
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
                  />
                </CardContent>
              </Card>

              {/* Performance Metrics */}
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
                              {Math.round((dashboardData.members.active / dashboardData.members.total) * 100)}%
                            </Typography>
                          </Box>
                          <LinearProgress 
                            variant="determinate" 
                            value={(dashboardData.members.active / dashboardData.members.total) * 100} 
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
                        <Card
                          component={motion.div}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          sx={{
                            height: '100%',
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
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>

              {/* Recent Members */}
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
                      sx={{ mt: 2 }}
                      onClick={() => navigate('/members')}
                    >
                      View All Members
                    </Button>
                  )}
                </CardContent>
              </Card>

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
                  />
                  
                  {dashboardData.contributions.recent.length > 0 && (
                    <Button
                      fullWidth
                      variant="text"
                      endIcon={<ArrowForward />}
                      sx={{ mt: 2 }}
                      onClick={() => navigate('/contributions')}
                    >
                      View All Contributions
                    </Button>
                  )}
                </CardContent>
              </Card>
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
              {dashboardData.members.total} members • {dashboardData.contributions.all.length} contributions • {dashboardData.loans.total} loans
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
          <MenuItem 
            onClick={() => {
              fetchDashboardData();
              setStatsMenuAnchor(null);
            }}
          >
            <ListItemIcon>
              <Refresh fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Refresh Data" 
              secondary="Update all dashboard data"
            />
          </MenuItem>
          <MenuItem 
            onClick={() => {
              handleExportReport();
              setStatsMenuAnchor(null);
            }}
          >
            <ListItemIcon>
              <Download fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Export Report" 
              secondary="Download detailed report"
            />
          </MenuItem>
          <Divider />
          <MenuItem 
            onClick={() => {
              navigate('/settings');
              setStatsMenuAnchor(null);
            }}
          >
            <ListItemIcon>
              <Settings fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Settings" />
          </MenuItem>
          <MenuItem 
            onClick={() => {
              navigate('/help');
              setStatsMenuAnchor(null);
            }}
          >
            <ListItemIcon>
              <Help fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Help & Support" />
          </MenuItem>
          <Divider />
          <MenuItem 
            onClick={handleLogout}
            sx={{ color: 'error.main' }}
          >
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