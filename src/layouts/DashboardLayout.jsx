import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Badge,
  Tooltip,
  alpha,
  CircularProgress,
  LinearProgress,
  Chip,
  Button,
  Stack,
  Paper,
    ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  Fade,
  Grow,
} from '@mui/material';
import {
  Dashboard,
  People,
  AccountBalance,
  AttachMoney,
  BarChart,
  Settings,
  Notifications,
  Logout,
  ChevronLeft,
  ChevronRight,
  Home,
  PersonAdd,
  Payment,
  AccountBalanceWallet,
  ArrowForward,
  MoreVert,
  Refresh,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  Email,
  Close,
  Chat as ChatIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { contributionsService } from '../services/contributions.service';
import { membersService } from '../services/members.service';
import { loansService } from '../services/loans.service';
import { chatService } from '../services/chat.service';
import ChatButton from '../components/chat/ChatButton';

import ChatWindow from '../components/chat/ChatWindow';

const drawerWidth = 300;
const collapsedWidth = 80;

const menuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { text: 'Members', icon: <People />, path: '/members' },
  { text: 'Contributions', icon: <AccountBalance />, path: '/contributions' },
  { text: 'Loans', icon: <AttachMoney />, path: '/loans' },
  { text: 'Chat', icon: <ChatIcon />, path: '/chat' },
  { text: 'Reports', icon: <BarChart />, path: '/reports' },
  { text: 'Admin', icon: <Settings />, path: '/admin/roles' },
];

const quickActions = [
  { icon: <PersonAdd />, label: 'Add Member', path: '/members?add=true', color: 'primary' },
  { icon: <Payment />, label: 'Record Contribution', path: '/contributions/new', color: 'success' },
  { icon: <AccountBalanceWallet />, label: 'Request Loan', path: '/loans?request=true', color: 'warning' },
  { icon: <Email />, label: 'Send Email', path: '/communications', color: 'info' },
];

const DashboardLayout = () => {
  const [open, setOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [stats, setStats] = useState({ members: 0, contributions: 0, loans: 0 });
  const [quickActionsMenu, setQuickActionsMenu] = useState(null);
  const [expandedNotification, setExpandedNotification] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [apiStatus, setApiStatus] = useState({
    members: 'success',
    contributions: 'success',
    loans: 'success',
  });
  
  // Chat states
  const [chatOpen, setChatOpen] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [showChatNotification, setShowChatNotification] = useState(false);
  const pollingIntervalRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const theme = useTheme();

  const fetchDashboardStats = useCallback(async () => {
    try {
      // Fetch members count
      try {
        const membersResponse = await membersService.getMembers({ page: 1, pageSize: 1 });
        setStats(prev => ({ ...prev, members: membersResponse?.totalCount || 0 }));
        setApiStatus(prev => ({ ...prev, members: 'success' }));
      } catch (err) {
        console.warn('Members API error:', err);
        setApiStatus(prev => ({ ...prev, members: 'error' }));
      }

      // Fetch contributions total
      try {
        const contributionsResponse = await contributionsService.getContributions({ take: 1 });
        if (Array.isArray(contributionsResponse)) {
          const total = contributionsResponse.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
          setStats(prev => ({ ...prev, contributions: total }));
        }
        setApiStatus(prev => ({ ...prev, contributions: 'success' }));
      } catch (err) {
        console.warn('Contributions API error:', err);
        setApiStatus(prev => ({ ...prev, contributions: 'error' }));
      }

      // Fetch loans count
      try {
        const loansResponse = await loansService.getLoans({ status: 'all' });
        if (Array.isArray(loansResponse)) {
          setStats(prev => ({ ...prev, loans: loansResponse.length }));
        }
        setApiStatus(prev => ({ ...prev, loans: 'success' }));
      } catch (err) {
        console.warn('Loans API error:', err);
        setApiStatus(prev => ({ ...prev, loans: 'error' }));
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    }
  }, []);

  const fetchNotifications = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoadingNotifications(true);
      }

      const notificationPromises = [
        // Recent members
        membersService.getMembers({ page: 1, pageSize: 5 }).catch(() => ({ items: [] })),
        // Recent contributions
        contributionsService.getContributions({ take: 10 }).catch(() => []),
        // Pending loans
        loansService.getLoans({ status: 'pending' }).catch(() => []),
      ];

      const [membersData, contributionsData, loansData] = await Promise.all(notificationPromises);

      const formattedNotifications = [];

      // Process members
      const members = membersData?.items || membersData || [];
      if (Array.isArray(members)) {
        members.slice(0, 3).forEach(member => {
          const isNew = new Date(member.createdAt || member.registeredAt) > new Date(Date.now() - 86400000 * 7);
          formattedNotifications.push({
            id: `member-${member.id || Date.now()}`,
            type: 'member',
            title: isNew ? 'New Member Registered' : 'Member Update',
            description: `${member.firstName || ''} ${member.lastName || ''}`,
            details: member.email || member.phone || 'No contact info',
            timestamp: member.createdAt || member.registeredAt || new Date().toISOString(),
            icon: <PersonAdd />,
            color: isNew ? 'success' : 'info',
            priority: isNew ? 'high' : 'medium',
            unread: isNew,
          });
        });
      }

      // Process contributions
      const contributions = Array.isArray(contributionsData) ? contributionsData : [];
      if (contributions.length > 0) {
        contributions.slice(0, 3).forEach(contribution => {
          formattedNotifications.push({
            id: `contribution-${contribution.id || Date.now()}`,
            type: 'contribution',
            title: 'Contribution Received',
            description: `R${(contribution.amount || 0).toLocaleString()}`,
            details: contribution.reference || 'No reference',
            timestamp: contribution.date || contribution.createdAt || new Date().toISOString(),
            icon: <Payment />,
            color: 'success',
            priority: 'high',
            unread: true,
          });
        });
      }

      // Process loans
      const loans = Array.isArray(loansData) ? loansData : [];
      if (loans.length > 0) {
        loans.slice(0, 3).forEach(loan => {
          formattedNotifications.push({
            id: `loan-${loan.id || Date.now()}`,
            type: 'loan',
            title: 'Loan Pending Review',
            description: `R${(loan.principal || 0).toLocaleString()} requested`,
            details: loan.status || 'Pending',
            timestamp: loan.createdAt || new Date().toISOString(),
            icon: <AccountBalanceWallet />,
            color: 'warning',
            priority: 'high',
            unread: true,
          });
        });
      }

      // Chat notifications
      if (unreadChatCount > 0) {
        formattedNotifications.push({
          id: 'chat-notification',
          type: 'chat',
          title: 'New Messages',
          description: `${unreadChatCount} unread message${unreadChatCount > 1 ? 's' : ''}`,
          details: 'Click to open chat',
          timestamp: new Date().toISOString(),
          icon: <ChatIcon />,
          color: 'info',
          priority: 'medium',
          unread: true,
        });
      }

      // System notifications
      if (formattedNotifications.length < 3) {
        formattedNotifications.push({
          id: 'system-welcome',
          type: 'system',
          title: 'Welcome to StockCoop',
          description: 'Your cooperative management system',
          details: 'Start by adding members and recording contributions',
          timestamp: new Date().toISOString(),
          icon: <Home />,
          color: 'primary',
          priority: 'low',
          unread: false,
        });
      }

      // Sort by priority and timestamp
      formattedNotifications.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(b.timestamp) - new Date(a.timestamp);
      });

      setNotifications(formattedNotifications);

    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      // Fallback notifications
      setNotifications([
        {
          id: 'system-default',
          type: 'system',
          title: 'System Ready',
          description: 'StockCoop is running',
          details: 'All systems operational',
          timestamp: new Date().toISOString(),
          icon: <CheckCircle />,
          color: 'success',
          priority: 'low',
          unread: false,
        },
      ]);
    } finally {
      if (!silent) {
        setLoadingNotifications(false);
      }
    }
  }, [unreadChatCount]);

  useEffect(() => {
    fetchNotifications();
    fetchDashboardStats();
    
    const interval = setInterval(() => {
      fetchNotifications(true);
    }, 300000); // 5 minutes
    
    return () => clearInterval(interval);
  }, [fetchNotifications, fetchDashboardStats]);

  useEffect(() => {
    // Start polling for chat messages when component mounts
    
    const pollChatMessages = async () => {
      try {
        const data = await chatService.getUnreadCount();
        const newCount = data.count || 0;
        
        if (newCount > unreadChatCount && !chatOpen) {
          // Show notification for new messages when chat is closed
          setShowChatNotification(true);
          setTimeout(() => setShowChatNotification(false), 5000);
        }
        
        setUnreadChatCount(newCount);
      } catch (error) {
        console.error('Error polling chat messages:', error);
      }
    };

    // Poll immediately
    pollChatMessages();
    
    // Set up polling interval
    pollingIntervalRef.current = setInterval(pollChatMessages, 30000); // Poll every 30 seconds

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [unreadChatCount, chatOpen]);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      setAnchorEl(null);
      setNotificationAnchorEl(null);
      setQuickActionsMenu(null);
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationMenuOpen = (event) => {
    setNotificationAnchorEl(event.currentTarget);
  };

  const handleNotificationMenuClose = () => {
    setNotificationAnchorEl(null);
    setExpandedNotification(null);
  };

  const handleChatOpen = () => {
    setChatOpen(true);
    setShowChatNotification(false);
    // Reset unread count when opening chat
    setUnreadChatCount(0);
  };

  const handleChatClose = () => {
    setChatOpen(false);
    // Refresh unread count after closing chat
    setTimeout(() => {
      chatService.getUnreadCount()
        .then(data => setUnreadChatCount(data.count || 0))
        .catch(console.error);
    }, 1000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    handleProfileMenuClose();
  };

  const getPageTitle = () => {
    const currentItem = menuItems.find(item => item.path === location.pathname);
    if (currentItem) return currentItem.text;

    if (location.pathname.includes('/members/')) return 'Member Details';
    if (location.pathname.includes('/loans/')) return 'Loan Management';
    if (location.pathname.includes('/contributions/')) return 'Contribution Details';
    if (location.pathname.includes('/reports/')) return 'Reports & Analytics';
    if (location.pathname.includes('/admin/')) return 'Administration';
    if (location.pathname.includes('/chat/')) return 'Chat';

    return 'Dashboard';
  };

  const getTimeAgo = (timestamp) => {
    try {
      const now = new Date();
      const past = new Date(timestamp);
      if (isNaN(past.getTime())) return 'Recently';
      
      const diffInMinutes = Math.floor((now - past) / (1000 * 60));
      
      if (diffInMinutes < 1) return 'Just now';
      if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    } catch (error) {
      return 'Recently';
    }
  };

  const handleNotificationClick = (notification) => {
    handleNotificationMenuClose();
    
    switch (notification.type) {
      case 'member':
        navigate('/members');
        break;
      case 'contribution':
        navigate('/contributions');
        break;
      case 'loan':
        navigate('/loans');
        break;
      case 'chat':
        setChatOpen(true);
        setUnreadChatCount(0);
        break;
      default:
        break;
    }
  };

  const handleRefreshNotifications = async (e) => {
    e?.stopPropagation();
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleClearAll = () => {
    setNotifications([]);
    handleNotificationMenuClose();
  };

  const toggleNotificationExpand = (id, e) => {
    e.stopPropagation();
    setExpandedNotification(expandedNotification === id ? null : id);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle sx={{ fontSize: 16, color: 'success.main' }} />;
      case 'error':
        return <ErrorIcon sx={{ fontSize: 16, color: 'error.main' }} />;
      case 'loading':
        return <CircularProgress size={16} />;
      default:
        return <Warning sx={{ fontSize: 16, color: 'warning.main' }} />;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      bgcolor: '#f9fafb', 
      minHeight: '100vh',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <CssBaseline />

      {/* Animated Background Elements */}
      <Box sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 0,
      }}>
        {[...Array(15)].map((_, i) => (
          <Box
            key={i}
            component={motion.div}
            animate={{
              y: [0, -30, 0],
              x: [0, Math.sin(i) * 20, 0],
            }}
            transition={{
              duration: 4 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.2,
            }}
            sx={{
              position: 'absolute',
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: 1,
              height: 1,
              borderRadius: '50%',
              bgcolor: alpha(theme.palette.primary.main, 0.05),
            }}
          />
        ))}
      </Box>

      {/* App Bar */}
      <AppBar
        position="fixed"
        component={motion.div}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          backdropFilter: 'blur(10px)',
          borderBottom: `1px solid ${alpha('#fff', 0.1)}`,
        }}
      >
        <Toolbar sx={{ minHeight: '72px', px: { xs: 1, sm: 2, md: 3 } }}>
          {/* Left Section */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Tooltip title={open ? "Collapse sidebar" : "Expand sidebar"}>
              <IconButton
                color="inherit"
                onClick={handleDrawerToggle}
                sx={{ 
                  mr: 1,
                  '&:hover': { 
                    bgcolor: alpha('#fff', 0.15),
                    transform: 'rotate(180deg)',
                  },
                  transition: 'all 0.3s',
                }}
              >
                {open ? <ChevronLeft /> : <ChevronRight />}
              </IconButton>
            </Tooltip>

            {/* Logo/Brand */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1.5,
              cursor: 'pointer',
              '&:hover': { opacity: 0.9 },
            }} onClick={() => navigate('/dashboard')}>
              <Avatar 
                sx={{ 
                  bgcolor: 'white', 
                  width: 36, 
                  height: 36,
                  color: theme.palette.primary.main,
                  fontWeight: 'bold',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }}
              >
                SC
              </Avatar>
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                  StockCoop
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.9, fontSize: '0.7rem' }}>
                  Cooperative Management
                </Typography>
              </Box>
            </Box>

            {/* Page Title */}
            <Divider orientation="vertical" flexItem sx={{ bgcolor: alpha('#fff', 0.2), mx: 2 }} />
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 700,
                fontSize: { xs: '1rem', sm: '1.25rem' },
                display: { xs: 'none', sm: 'block' },
              }}
            >
              {getPageTitle()}
            </Typography>
          </Box>

          {/* Center Section - Search and Stats */}
          <Box sx={{ 
            flexGrow: 1, 
            display: 'flex', 
            justifyContent: 'center',
            px: { xs: 1, sm: 2 },
          }}>
            <Box sx={{ 
              display: { xs: 'none', md: 'flex' }, 
              alignItems: 'center',
              gap: 3,
            }}>
              {/* API Status Indicators */}
              <Stack direction="row" spacing={1} sx={{ mr: 2 }}>
                {Object.entries(apiStatus).map(([service, status]) => (
                  <Tooltip key={service} title={`${service.charAt(0).toUpperCase() + service.slice(1)} API`}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      {getStatusIcon(status)}
                      <Typography variant="caption" sx={{ opacity: 0.9 }}>
                        {service.charAt(0).toUpperCase()}
                      </Typography>
                    </Box>
                  </Tooltip>
                ))}
                {/* Chat API Status */}
                <Tooltip title="Chat API">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CheckCircle sx={{ fontSize: 16, color: 'success.main' }} />
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      C
                    </Typography>
                  </Box>
                </Tooltip>
              </Stack>

              {/* Mini Stats */}
              <Stack direction="row" spacing={3} divider={<Divider orientation="vertical" flexItem sx={{ bgcolor: alpha('#fff', 0.2) }} />}>
                <Tooltip title="Total Members">
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ display: 'block', opacity: 0.8 }}>
                      Members
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {stats.members}
                    </Typography>
                  </Box>
                </Tooltip>
                <Tooltip title="Total Contributions">
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ display: 'block', opacity: 0.8 }}>
                      Contributions
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {formatCurrency(stats.contributions)}
                    </Typography>
                  </Box>
                </Tooltip>
                <Tooltip title="Active Loans">
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ display: 'block', opacity: 0.8 }}>
                      Loans
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {stats.loans}
                    </Typography>
                  </Box>
                </Tooltip>
              </Stack>
            </Box>
          </Box>

          {/* Right Section - Actions & Profile */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Quick Actions Button */}
            <Tooltip title="Quick Actions">
              <IconButton
                onClick={(e) => setQuickActionsMenu(e.currentTarget)}
                sx={{ 
                  color: 'white',
                  '&:hover': { bgcolor: alpha('#fff', 0.15) },
                }}
              >
                <MoreVert />
              </IconButton>
            </Tooltip>

            {/* Chat Button */}
            <Tooltip title="Chat">
              <Box sx={{ position: 'relative' }}>
                <ChatButton 
                  onClick={handleChatOpen}
                  unreadCount={unreadChatCount}
                  color="inherit"
                />
                {showChatNotification && (
                  <Box
                    component={motion.div}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    sx={{
                      position: 'absolute',
                      top: -4,
                      right: -4,
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: 'error.main',
                      animation: 'pulse 1s infinite',
                      '@keyframes pulse': {
                        '0%, 100%': { opacity: 1 },
                        '50%': { opacity: 0.5 },
                      }
                    }}
                  />
                )}
              </Box>
            </Tooltip>

            {/* Notifications */}
            <Tooltip title="Notifications">
              <IconButton
                size="large"
                onClick={handleNotificationMenuOpen}
                sx={{ 
                  position: 'relative',
                  color: 'white',
                  '&:hover': { bgcolor: alpha('#fff', 0.15) },
                }}
              >
                <Badge 
                  badgeContent={notifications.filter(n => n.unread).length} 
                  color="error"
                  max={99}
                  sx={{
                    '& .MuiBadge-badge': {
                      fontSize: '0.7rem',
                      height: 20,
                      minWidth: 20,
                      animation: notifications.filter(n => n.unread).length > 0 
                        ? 'pulse 2s infinite' 
                        : 'none',
                      '@keyframes pulse': {
                        '0%, 100%': { transform: 'scale(1)' },
                        '50%': { transform: 'scale(1.1)' },
                      }
                    }
                  }}
                >
                  <Notifications />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* User Profile */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ 
                textAlign: 'right', 
                display: { xs: 'none', lg: 'block' },
                maxWidth: 150,
              }}>
                <Typography variant="body2" fontWeight={600} noWrap>
                  {user?.username || user?.name || 'User'}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.9 }} noWrap>
                  {user?.role || 'Administrator'}
                </Typography>
              </Box>
              
              <Tooltip title="Account settings">
                <IconButton
                  onClick={handleProfileMenuOpen}
                  size="small"
                  sx={{ 
                    '&:hover': { 
                      transform: 'scale(1.05)',
                    },
                    transition: 'transform 0.2s',
                  }}
                >
                  <Avatar 
                    component={motion.div}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    sx={{ 
                      width: 42, 
                      height: 42, 
                      bgcolor: 'white',
                      color: theme.palette.primary.main,
                      fontWeight: 'bold',
                      border: `2px solid ${alpha('#fff', 0.3)}`,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    }}
                  >
                    {user?.username?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || 'U'}
                  </Avatar>
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Quick Actions Menu */}
      <Menu
        anchorEl={quickActionsMenu}
        open={Boolean(quickActionsMenu)}
        onClose={() => setQuickActionsMenu(null)}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 2,
              minWidth: 200,
              boxShadow: '0 16px 48px rgba(0,0,0,0.15)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              backdropFilter: 'blur(10px)',
              bgcolor: alpha(theme.palette.background.paper, 0.95),
            }
          }
        }}
        disableScrollLock={true}
      >
        {quickActions.map((action, index) => (
          <MenuItem 
            key={index}
            onClick={() => {
              navigate(action.path);
              setQuickActionsMenu(null);
            }}
            sx={{ py: 1.5 }}
          >
            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar sx={{ 
                width: 32, 
                height: 32,
                bgcolor: alpha(theme.palette[action.color].main, 0.1),
                color: theme.palette[action.color].main,
              }}>
                {action.icon}
              </Avatar>
              <Typography variant="body2">{action.label}</Typography>
            </Stack>
          </MenuItem>
        ))}
        {/* Add New Chat to Quick Actions */}
        <Divider />
        <MenuItem 
          onClick={() => {
            setChatOpen(true);
            setQuickActionsMenu(null);
          }}
          sx={{ py: 1.5 }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ 
              width: 32, 
              height: 32,
              bgcolor: alpha(theme.palette.info.main, 0.1),
              color: theme.palette.info.main,
            }}>
              <ChatIcon />
            </Avatar>
            <Typography variant="body2">Start New Chat</Typography>
          </Stack>
        </MenuItem>
      </Menu>

      {/* Enhanced Notifications Menu */}
      <Menu
        anchorEl={notificationAnchorEl}
        open={Boolean(notificationAnchorEl)}
        onClose={handleNotificationMenuClose}
        slotProps={{
          paper: {
            sx: {
              mt: 1.5,
              width: 380,
              maxWidth: '90vw',
              borderRadius: 3,
              boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
              maxHeight: 500,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              backdropFilter: 'blur(10px)',
              bgcolor: alpha(theme.palette.background.paper, 0.98),
              overflow: 'hidden',
            }
          }
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        disableScrollLock={true}
      >
        {/* Header */}
        <Box sx={{ 
          p: 2, 
          pb: 1.5,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          bgcolor: alpha(theme.palette.primary.main, 0.02),
        }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="subtitle1" fontWeight={700}>
              Notifications
              <Chip 
                label={notifications.filter(n => n.unread).length}
                size="small"
                color="primary"
                sx={{ ml: 1, height: 20, fontSize: '0.7rem', fontWeight: 600 }}
              />
            </Typography>
            <Stack direction="row" spacing={0.5}>
              <Tooltip title="Refresh">
                <IconButton 
                  size="small" 
                  onClick={handleRefreshNotifications}
                  disabled={refreshing}
                >
                  <Refresh sx={{ 
                    fontSize: 16,
                    animation: refreshing ? 'spin 1s linear infinite' : 'none',
                  }} />
                </IconButton>
              </Tooltip>
              {notifications.filter(n => n.unread).length > 0 && (
                <Tooltip title="Mark all as read">
                  <IconButton size="small" onClick={handleMarkAllAsRead}>
                    <CheckCircle sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              )}
              {notifications.length > 0 && (
                <Tooltip title="Clear all">
                  <IconButton size="small" onClick={handleClearAll}>
                    <Close sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          </Stack>
        </Box>

        {/* Notifications List */}
        <Box sx={{ maxHeight: 350, overflow: 'auto', p: 1 }}>
          {loadingNotifications ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3, gap: 2 }}>
              <CircularProgress size={32} />
              <Typography variant="body2" color="text.secondary">
                Loading notifications...
              </Typography>
            </Box>
          ) : notifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <Notifications sx={{ fontSize: 48, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
              <Typography variant="body2" color="text.secondary">
                No notifications
              </Typography>
              <Button 
                size="small" 
                onClick={handleRefreshNotifications}
                sx={{ mt: 1 }}
              >
                Refresh
              </Button>
            </Box>
          ) : (
            <Box>
              {notifications.map((notification, index) => (
                <Box 
                  key={notification.id}
                  component={motion.div}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <MenuItem 
                    onClick={() => handleNotificationClick(notification)}
                    sx={{ 
                      py: 1.5, 
                      px: 2,
                      borderRadius: 2,
                      mb: 1,
                      bgcolor: notification.unread 
                        ? alpha(theme.palette.primary.main, 0.05) 
                        : 'transparent',
                      borderLeft: `3px solid ${theme.palette[notification.color].main}`,
                      '&:hover': {
                        bgcolor: alpha(theme.palette.action.hover, 0.1),
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
                      <Badge
                        color={notification.color}
                        variant="dot"
                        invisible={!notification.unread}
                        sx={{ 
                          '& .MuiBadge-dot': {
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                          }
                        }}
                      >
                        <Avatar sx={{ 
                          width: 40, 
                          height: 40,
                          bgcolor: alpha(theme.palette[notification.color].main, 0.1),
                          color: theme.palette[notification.color].main,
                        }}>
                          {notification.icon}
                        </Avatar>
                      </Badge>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {notification.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {getTimeAgo(notification.timestamp)}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.primary" sx={{ mb: 0.5 }}>
                          {notification.description}
                        </Typography>
                        
                        {expandedNotification === notification.id && notification.details && (
                          <Fade in={expandedNotification === notification.id}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                              {notification.details}
                            </Typography>
                          </Fade>
                        )}
                        
                        {notification.details && (
                          <Button
                            size="small"
                            endIcon={expandedNotification === notification.i}
                            onClick={(e) => toggleNotificationExpand(notification.id, e)}
                            sx={{ 
                              mt: 0.5,
                              fontSize: '0.75rem',
                              p: 0,
                              minWidth: 'auto',
                              color: 'text.secondary',
                            }}
                          >
                            {expandedNotification === notification.id ? 'Show less' : 'Show more'}
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </MenuItem>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* Footer */}
        {notifications.length > 0 && (
          <Box sx={{ 
            p: 2, 
            pt: 1.5,
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            bgcolor: alpha(theme.palette.background.default, 0.5),
          }}>
            <Button 
              fullWidth 
              variant="text" 
              size="small"
              onClick={() => {
                navigate('/notifications');
                handleNotificationMenuClose();
              }}
              endIcon={<ArrowForward />}
            >
              View all notifications
            </Button>
          </Box>
        )}
      </Menu>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        slotProps={{
          paper: {
            sx: {
              mt: 1.5,
              minWidth: 240,
              borderRadius: 2,
              boxShadow: '0 16px 48px rgba(0,0,0,0.15)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              backdropFilter: 'blur(10px)',
              bgcolor: alpha(theme.palette.background.paper, 0.95),
            }
          }
        }}
        disableScrollLock={true}
      >
        <Box sx={{ p: 2, pb: 1.5 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ 
              width: 48, 
              height: 48, 
              bgcolor: theme.palette.primary.main,
              fontWeight: 'bold',
              fontSize: 20,
            }}>
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                {user?.username || user?.name || 'User'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email || 'user@stockcoop.com'}
              </Typography>
            </Box>
          </Stack>
        </Box>
        <Divider />
        <MenuItem 
          onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}
          sx={{ py: 1.5 }}
        >
          <ListItemIcon>
            <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.light', fontSize: 14 }}>
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </Avatar>
          </ListItemIcon>
          My Profile
        </MenuItem>
        <MenuItem 
          onClick={() => { navigate('/settings'); handleProfileMenuClose(); }}
          sx={{ py: 1.5 }}
        >
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem>
        <MenuItem 
          onClick={handleChatOpen}
          sx={{ py: 1.5 }}
        >
          <ListItemIcon>
            <ChatIcon fontSize="small" />
          </ListItemIcon>
          Messages
          {unreadChatCount > 0 && (
            <Chip 
              label={unreadChatCount}
              size="small"
              color="primary"
              sx={{ ml: 'auto', height: 20, fontSize: '0.7rem', fontWeight: 600 }}
            />
          )}
        </MenuItem>
        <Divider />
        <MenuItem 
          onClick={handleLogout} 
          sx={{ py: 1.5, color: 'error.main' }}
        >
          <ListItemIcon>
            <Logout fontSize="small" color="error" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      {/* Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          width: open ? drawerWidth : collapsedWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: open ? drawerWidth : collapsedWidth,
            boxSizing: 'border-box',
            borderRight: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            backgroundColor: 'white',
            transition: theme.transitions.create(['width', 'margin'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
            overflowX: 'hidden',
            boxShadow: '4px 0 24px rgba(0,0,0,0.05)',
            background: `linear-gradient(180deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.default} 100%)`,
          },
        }}
      >
        <Toolbar sx={{ minHeight: '72px' }} />
        <Box sx={{ 
          overflow: 'auto', 
          mt: 2, 
          px: open ? 2 : 1,
          height: 'calc(100vh - 72px)',
        }}>
          {/* Logo/Brand (expanded) */}
          {open && (
            <Grow in={open} timeout={300}>
              <Box sx={{ 
                mb: 4, 
                px: 1,
                py: 2,
                display: 'flex', 
                justifyContent: 'flex-start',
                alignItems: 'center',
                gap: 2,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.03),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
              }}>
                <Avatar sx={{ 
                  bgcolor: 'primary.main', 
                  width: 48, 
                  height: 48,
                  fontWeight: 'bold',
                  fontSize: 20,
                  boxShadow: '0 4px 12px rgba(25, 118, 210, 0.2)',
                }}>
                  SC
                </Avatar>
                <Box>
                  <Typography variant="h6" fontWeight={800} color="primary">
                    StockCoop
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Cooperative System
                  </Typography>
                </Box>
              </Box>
            </Grow>
          )}

          {/* Navigation Menu */}
          <List>
            {menuItems.map((item, index) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Box 
                  key={item.text}
                  component={motion.div}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ListItem disablePadding sx={{ display: 'block', mb: 0.5 }}>
                    <Tooltip title={!open ? item.text : ''} placement="right">
                      <ListItemButton
                        component={motion.div}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        sx={{
                          minHeight: 52,
                          justifyContent: open ? 'initial' : 'center',
                          px: 2,
                          borderRadius: 2,
                          mb: 0.5,
                          backgroundColor: isActive 
                            ? alpha(theme.palette.primary.main, 0.12) 
                            : 'transparent',
                          color: isActive ? 'primary.main' : 'text.secondary',
                          '&:hover': {
                            backgroundColor: isActive
                              ? alpha(theme.palette.primary.main, 0.18)
                              : alpha(theme.palette.action.hover, 0.08),
                          },
                          position: 'relative',
                          overflow: 'hidden',
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: 4,
                            height: isActive ? '80%' : '0%',
                            backgroundColor: theme.palette.primary.main,
                            borderRadius: '0 2px 2px 0',
                            transition: 'height 0.3s ease',
                          }
                        }}
                        onClick={() => {
                          if (item.text === 'Chat') {
                            handleChatOpen();
                          } else {
                            navigate(item.path);
                          }
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 0,
                            mr: open ? 2.5 : 'auto',
                            justifyContent: 'center',
                            color: isActive ? 'primary.main' : 'inherit',
                          }}
                        >
                          {item.icon}
                          {item.text === 'Chat' && unreadChatCount > 0 && (
                            <Box
                              sx={{
                                position: 'absolute',
                                top: 0,
                                right: 0,
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                bgcolor: 'error.main',
                                animation: 'pulse 1s infinite',
                              }}
                            />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {item.text}
                              {item.text === 'Chat' && unreadChatCount > 0 && (
                                <Chip 
                                  label={unreadChatCount}
                                  size="small"
                                  color="error"
                                  sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                                />
                              )}
                            </Box>
                          }
                          sx={{ 
                            opacity: open ? 1 : 0,
                            transition: 'opacity 0.3s',
                            '& .MuiListItemText-primary': {
                              fontWeight: isActive ? 700 : 500,
                              fontSize: '0.95rem',
                            }
                          }}
                        />
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>
                </Box>
              );
            })}
          </List>

          {/* Quick Stats (expanded only) */}
          {open && (
            <Grow in={open} timeout={500}>
              <Paper
                elevation={0}
                sx={{
                  mt: 4,
                  p: 2,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.03),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                }}
              >
                <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  System Status
                </Typography>
                <Stack spacing={1}>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">
                        Members
                      </Typography>
                      <Typography variant="caption" fontWeight={600}>
                        {stats.members}
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min(stats.members, 100)} 
                      sx={{ 
                        height: 4,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        '& .MuiLinearProgress-bar': {
                          bgcolor: 'primary.main',
                          borderRadius: 2,
                        }
                      }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">
                        Contributions
                      </Typography>
                      <Typography variant="caption" fontWeight={600}>
                        {formatCurrency(stats.contributions)}
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min((stats.contributions / 100000) * 100, 100)} 
                      sx={{ 
                        height: 4,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.success.main, 0.1),
                        '& .MuiLinearProgress-bar': {
                          bgcolor: 'success.main',
                          borderRadius: 2,
                        }
                      }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">
                        Active Chats
                      </Typography>
                      <Typography variant="caption" fontWeight={600}>
                        {unreadChatCount}
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min(unreadChatCount * 10, 100)} 
                      sx={{ 
                        height: 4,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.info.main, 0.1),
                        '& .MuiLinearProgress-bar': {
                          bgcolor: 'info.main',
                          borderRadius: 2,
                        }
                      }}
                    />
                  </Box>
                </Stack>
              </Paper>
            </Grow>
          )}

          <Divider sx={{ my: 3, mx: 1, opacity: 0.5 }} />

          {/* Logout Button */}
          <Box 
            component={motion.div}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <List>
              <ListItem disablePadding sx={{ display: 'block' }}>
                <Tooltip title={!open ? 'Logout' : ''} placement="right">
                  <ListItemButton
                    component={motion.div}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    sx={{
                      minHeight: 52,
                      justifyContent: open ? 'initial' : 'center',
                      px: 2,
                      borderRadius: 2,
                      color: 'error.main',
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.error.main, 0.1),
                        color: 'error.dark',
                      },
                    }}
                    onClick={handleLogout}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: open ? 2.5 : 'auto',
                        justifyContent: 'center',
                        color: 'inherit',
                      }}
                    >
                      <Logout />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Logout" 
                      sx={{ 
                        opacity: open ? 1 : 0,
                        transition: 'opacity 0.3s',
                        '& .MuiListItemText-primary': {
                          fontWeight: 600,
                        }
                      }} 
                    />
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            </List>
          </Box>

          {/* Version Info (expanded only) */}
          {open && (
            <Box sx={{ 
              mt: 'auto', 
              pt: 3, 
              px: 1,
              opacity: 0.7,
              textAlign: 'center',
            }}>
              <Typography variant="caption" color="text.secondary">
                StockCoop v1.0
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                © {new Date().getFullYear()}
              </Typography>
            </Box>
          )}
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 1, sm: 2, md: 3 },
          minHeight: '100vh',
          backgroundColor: '#f9fafb',
          width: { sm: `calc(100% - ${open ? drawerWidth : collapsedWidth}px)` },
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Toolbar sx={{ minHeight: '72px' }} />
        <Box 
          component={motion.div}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          sx={{ 
            borderRadius: 3,
            minHeight: 'calc(100vh - 120px)',
            position: 'relative',
          }}
        >
          <Outlet />
        </Box>
      </Box>

      {/* Chat Window */}
      <ChatWindow
        open={chatOpen}
        onClose={handleChatClose}
      />
    </Box>
  );
};

export default DashboardLayout;