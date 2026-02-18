/* eslint-disable react-hooks/rules-of-hooks */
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
  Typography,
  Paper,
  Stack,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  LinearProgress,
  CircularProgress,
  Alert,
  Tooltip,
  Grow,
  Divider,
  useTheme,
  useMediaQuery,
  Snackbar,
  CardHeader,
  CardActions,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormControlLabel,
  FormGroup,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  TablePagination,
  Backdrop,
  Radio,
  RadioGroup,
  FormLabel,
  Switch,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People,
  Money,
  AccountBalance,
  Schedule,
  Warning,
  CheckCircle,
  Error as ErrorIcon,
  Refresh,
  Download,
  FilterList,
  Search,
  BarChart,
  PieChart,
  ShowChart,
  CalendarToday,
  Timeline,
  AttachMoney,
  Group,
  CreditCard,
  Savings,
  Assessment,
  Dashboard as DashboardIcon,
  Analytics,
  CloudDownload,
  Print,
  Share,
  MoreVert,
  ViewList,
  GridView,
  DateRange,
  ArrowUpward,
  ArrowDownward,
  Receipt,
  Equalizer,
  Timeline as TimelineIcon,
  InsertChart,
  Assessment as AssessmentIcon,
  Poll,
  QueryStats,
  Analytics as AnalyticsIcon,
  Storage,
  Speed,
  CheckCircleOutline,
  Cancel,
  Pending,
  LocalAtm,
  AccountBalanceWallet,
  LibraryBooks,
  Description,
  ContactPage,
  CrisisAlert,
  TaskAlt,
  HourglassEmpty,
  Email,
  Sms,
  WhatsApp,
  NotificationImportant,
  NotificationsActive,
  NotificationsNone,
  NotificationsOff,
  Send,
  Archive,
  FileDownload,
  PictureAsPdf,
  InsertDriveFile,
  Description as DescriptionIcon,
  ReceiptLong,
  AccountCircle,
  Phone,
  Payment,
  History,
  Paid,
  PendingActions,
  ScheduleSend,
  MarkEmailRead,
  MarkEmailUnread,
  Email as EmailIcon,
  PhoneAndroid,
  Edit,
} from '@mui/icons-material';
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval, parseISO, isWithinInterval, subDays, addDays, isBefore, isAfter } from 'date-fns';

// Import your existing services
import { membersService } from '../services/members.service';
import { loansService } from '../services/loans.service';
import { contributionsService } from '../services/contributions.service';

// Helper functions
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

const formatNumber = (num) => {
  return new Intl.NumberFormat('en-ZA').format(num || 0);
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return format(date, 'PP');
  } catch {
    return dateString;
  }
};

const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return format(date, 'PPpp');
  } catch {
    return dateString;
  }
};

// Safe array function
const safeArray = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data.items && Array.isArray(data.items)) return data.items;
  if (data.members && Array.isArray(data.members)) return data.members;
  if (data.data && Array.isArray(data.data)) return data.data;
  return [];
};

const getStatusChip = (status) => {
  if (!status) return null;
  
  const statusConfig = {
    active: { label: 'Active', color: 'success', icon: <CheckCircle fontSize="small" /> },
    completed: { label: 'Completed', color: 'success', icon: <CheckCircle fontSize="small" /> },
    approved: { label: 'Approved', color: 'success', icon: <CheckCircle fontSize="small" /> },
    pending: { label: 'Pending', color: 'warning', icon: <Warning fontSize="small" /> },
    inactive: { label: 'Inactive', color: 'error', icon: <ErrorIcon fontSize="small" /> },
    defaulted: { label: 'Defaulted', color: 'error', icon: <ErrorIcon fontSize="small" /> },
    failed: { label: 'Failed', color: 'error', icon: <ErrorIcon fontSize="small" /> },
    overdue: { label: 'Overdue', color: 'error', icon: <ErrorIcon fontSize="small" /> },
    sent: { label: 'Sent', color: 'success', icon: <CheckCircle fontSize="small" /> },
    scheduled: { label: 'Scheduled', color: 'info', icon: <Schedule fontSize="small" /> },
    'failed_to_send': { label: 'Failed', color: 'error', icon: <ErrorIcon fontSize="small" /> },
  };
  
  const config = statusConfig[status.toLowerCase()] || { label: status, color: 'default', icon: null };
  
  return (
    <Chip
      icon={config.icon}
      label={config.label}
      size="small"
      sx={{
        bgcolor: `${config.color}.light`,
        color: `${config.color}.main`,
        fontWeight: 600,
        borderRadius: 1,
      }}
    />
  );
};

// Main Reports Component
const Reports = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // State Management
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  
  // Data States with safe defaults
  const [members, setMembers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  
  // Filter States
  const [filters, setFilters] = useState({
    reportType: 'member_payments',
    dateRange: {
      start: format(subMonths(new Date(), 1), 'yyyy-MM-dd'),
      end: format(new Date(), 'yyyy-MM-dd'),
    },
    memberStatus: 'all',
    paymentStatus: 'all',
    reminderStatus: 'all',
    sortBy: 'date_desc',
    search: '',
  });
  
  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Report Generation
  const [generatingReport, setGeneratingReport] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportOptions, setExportOptions] = useState({
    format: 'json',
    includeCharts: true,
    includeDetails: true,
    includeSummary: true,
  });
  
  // Report Statistics
  const [reportStats, setReportStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    totalContributions: 0,
    totalLoans: 0,
    pendingPayments: 0,
    overduePayments: 0,
    remindersSent: 0,
    remindersSuccessRate: 0,
    activeReminders: 0,
  });

  // Effects
  useEffect(() => {
    fetchAllData();
    loadReminders();
  }, []);

  useEffect(() => {
    applyFilters();
    calculateReportStats();
  }, [members, loans, contributions, reminders, filters, activeTab]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch members from API
      try {
        const membersResponse = await membersService.getMembers({
          page: 1,
          pageSize: 1000,
          search: '',
        });
        
        let membersArray = safeArray(membersResponse);
        
        // Load local registrations
        try {
          const saved = localStorage.getItem('stokvels_recent_member_registrations_v2');
          if (saved) {
            const localRegistrations = JSON.parse(saved);
            if (Array.isArray(localRegistrations)) {
              membersArray = [...localRegistrations, ...membersArray];
            }
          }
        } catch (error) {
          console.warn('Error loading local registrations:', error);
        }
        
        setMembers(membersArray);
      } catch (error) {
        console.error('Error fetching members:', error);
        // Fallback to local storage
        try {
          const saved = localStorage.getItem('stokvels_recent_member_registrations_v2');
          if (saved) {
            const localRegistrations = JSON.parse(saved);
            if (Array.isArray(localRegistrations)) {
              setMembers(localRegistrations);
            }
          }
        } catch (fallbackError) {
          console.error('Fallback failed:', fallbackError);
          setMembers([]);
        }
      }

      // Fetch loans
      try {
        const loansData = await loansService.getLoans({});
        const loansArray = safeArray(loansData);
        setLoans(loansArray);
      } catch (error) {
        console.error('Error fetching loans:', error);
        setLoans([]);
      }

      // Fetch contributions
      try {
        const contributionsData = await contributionsService.getContributions({});
        const contributionsArray = safeArray(contributionsData);
        setContributions(contributionsArray);
      } catch (error) {
        console.error('Error fetching contributions:', error);
        setContributions([]);
      }

    } catch (err) {
      console.error('Fetch reports data error:', err);
      showSnackbar('Failed to load report data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadReminders = () => {
    try {
      const savedReminders = localStorage.getItem('stokvels_reminders');
      if (savedReminders) {
        const parsedReminders = JSON.parse(savedReminders);
        if (Array.isArray(parsedReminders)) {
          setReminders(parsedReminders);
        }
      } else {
        // Initialize with default reminders
        const defaultReminders = [
          { 
            id: 'rem-1', 
            type: 'contribution', 
            name: 'Monthly Contribution Reminder',
            daysBefore: 3, 
            message: 'Dear {member}, your monthly contribution of {amount} is due on {dueDate}. Please make payment before the due date.', 
            channels: ['email', 'sms'], 
            isActive: true,
            lastSent: new Date().toISOString(),
            sentCount: 45,
            successCount: 42,
            createdAt: new Date().toISOString() 
          },
          { 
            id: 'rem-2', 
            type: 'loan_payment', 
            name: 'Loan Payment Reminder',
            daysBefore: 2, 
            message: 'Dear {member}, your loan payment of {amount} is due on {dueDate}.', 
            channels: ['sms'], 
            isActive: true,
            lastSent: new Date().toISOString(),
            sentCount: 8,
            successCount: 7,
            createdAt: new Date().toISOString() 
          },
        ];
        setReminders(defaultReminders);
        localStorage.setItem('stokvels_reminders', JSON.stringify(defaultReminders));
      }
    } catch (error) {
      console.error('Error loading reminders:', error);
      setReminders([]);
    }
  };

  const applyFilters = () => {
    const membersArray = Array.isArray(members) ? members : [];
    const loansArray = Array.isArray(loans) ? loans : [];
    const contributionsArray = Array.isArray(contributions) ? contributions : [];
    const remindersArray = Array.isArray(reminders) ? reminders : [];
    
    let filtered = [];
    const startDate = new Date(filters.dateRange.start);
    const endDate = new Date(filters.dateRange.end);
    
    switch(activeTab) {
      case 0: // Member Payments
        filtered = contributionsArray.filter(contribution => {
          try {
            if (!contribution.date) return false;
            const contributionDate = new Date(contribution.date);
            return contributionDate >= startDate && contributionDate <= endDate;
          } catch {
            return false;
          }
        });
        
        // Apply member status filter
        if (filters.memberStatus !== 'all') {
          filtered = filtered.filter(contribution => {
            const member = membersArray.find(m => m.id === contribution.memberId);
            if (!member) return false;
            if (filters.memberStatus === 'active') return member.isActive !== false;
            if (filters.memberStatus === 'inactive') return member.isActive === false;
            return true;
          });
        }
        
        // Apply payment status filter
        if (filters.paymentStatus !== 'all') {
          filtered = filtered.filter(contribution => {
            const status = (contribution.status || '').toLowerCase();
            return status === filters.paymentStatus.toLowerCase();
          });
        }
        
        // Apply search filter
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          filtered = filtered.filter(contribution => {
            const member = membersArray.find(m => m.id === contribution.memberId);
            if (!member) return false;
            const memberName = `${member.firstName || ''} ${member.lastName || ''}`.toLowerCase();
            return memberName.includes(searchLower) || 
                   (contribution.notes || '').toLowerCase().includes(searchLower);
          });
        }
        
        // Apply sorting
        filtered.sort((a, b) => {
          const dateA = new Date(a.date || 0);
          const dateB = new Date(b.date || 0);
          
          switch(filters.sortBy) {
            case 'date_desc':
              return dateB - dateA;
            case 'date_asc':
              return dateA - dateB;
            case 'amount_desc':
              return (b.amount || 0) - (a.amount || 0);
            case 'amount_asc':
              return (a.amount || 0) - (b.amount || 0);
            case 'member_asc':
              const memberA = membersArray.find(m => m.id === a.memberId);
              const memberB = membersArray.find(m => m.id === b.memberId);
              const nameA = memberA ? `${memberA.firstName} ${memberA.lastName}`.toLowerCase() : '';
              const nameB = memberB ? `${memberB.firstName} ${memberB.lastName}`.toLowerCase() : '';
              return nameA.localeCompare(nameB);
            default:
              return dateB - dateA;
          }
        });
        break;
        
      case 1: // Payment Reminders
        filtered = [...remindersArray];
        
        // Apply reminder status filter
        if (filters.reminderStatus !== 'all') {
          filtered = filtered.filter(reminder => {
            if (filters.reminderStatus === 'active') return reminder.isActive;
            if (filters.reminderStatus === 'inactive') return !reminder.isActive;
            return true;
          });
        }
        
        // Apply search filter
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          filtered = filtered.filter(reminder => 
            (reminder.name || '').toLowerCase().includes(searchLower) ||
            (reminder.type || '').toLowerCase().includes(searchLower)
          );
        }
        
        // Apply sorting
        filtered.sort((a, b) => {
          const dateA = new Date(a.lastSent || a.createdAt || 0);
          const dateB = new Date(b.lastSent || b.createdAt || 0);
          
          switch(filters.sortBy) {
            case 'date_desc':
              return dateB - dateA;
            case 'date_asc':
              return dateA - dateB;
            case 'name_asc':
              return (a.name || '').localeCompare(b.name || '');
            case 'sent_count_desc':
              return (b.sentCount || 0) - (a.sentCount || 0);
            default:
              return dateB - dateA;
          }
        });
        break;
        
      case 2: // Member Summary
        filtered = [...membersArray];
        
        // Apply member status filter
        if (filters.memberStatus !== 'all') {
          filtered = filtered.filter(member => {
            if (filters.memberStatus === 'active') return member.isActive !== false;
            if (filters.memberStatus === 'inactive') return member.isActive === false;
            return true;
          });
        }
        
        // Apply search filter
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          filtered = filtered.filter(member => {
            const fullName = `${member.firstName || ''} ${member.lastName || ''}`.toLowerCase();
            const email = (member.email || '').toLowerCase();
            const phone = (member.phone || '').toLowerCase();
            return fullName.includes(searchLower) || 
                   email.includes(searchLower) || 
                   phone.includes(searchLower);
          });
        }
        
        // Apply sorting
        filtered.sort((a, b) => {
          const nameA = `${a.firstName || ''} ${a.lastName || ''}`.toLowerCase();
          const nameB = `${b.firstName || ''} ${b.lastName || ''}`.toLowerCase();
          
          switch(filters.sortBy) {
            case 'name_asc':
              return nameA.localeCompare(nameB);
            case 'name_desc':
              return nameB.localeCompare(nameA);
            case 'date_desc':
              const dateA = new Date(a.registeredAt || a.createdAt || 0);
              const dateB = new Date(b.registeredAt || b.createdAt || 0);
              return dateB - dateA;
            case 'date_asc':
              const dateA2 = new Date(a.registeredAt || a.createdAt || 0);
              const dateB2 = new Date(b.registeredAt || b.createdAt || 0);
              return dateA2 - dateB2;
            default:
              return nameA.localeCompare(nameB);
          }
        });
        break;
    }
    
    setFilteredData(filtered);
  };

  const calculateReportStats = () => {
    const membersArray = Array.isArray(members) ? members : [];
    const loansArray = Array.isArray(loans) ? loans : [];
    const contributionsArray = Array.isArray(contributions) ? contributions : [];
    const remindersArray = Array.isArray(reminders) ? reminders : [];
    
    const totalMembers = membersArray.length;
    const activeMembers = membersArray.filter(m => m.isActive !== false).length;
    const totalContributionsAmount = contributionsArray.reduce((sum, c) => sum + (c.amount || 0), 0);
    const totalLoansAmount = loansArray.reduce((sum, l) => sum + (l.principal || 0), 0);
    
    // Calculate pending payments (contributions for current month)
    const currentMonth = format(new Date(), 'yyyy-MM');
    const currentMonthContributions = contributionsArray.filter(c => {
      try {
        if (!c.date) return false;
        const date = new Date(c.date);
        return format(date, 'yyyy-MM') === currentMonth;
      } catch {
        return false;
      }
    });
    
    const membersWithContributions = new Set();
    currentMonthContributions.forEach(c => {
      if (c.memberId) membersWithContributions.add(c.memberId);
    });
    
    const pendingPayments = membersArray.filter(m => 
      m.isActive !== false && !membersWithContributions.has(m.id)
    ).length;
    
    // Calculate overdue loans
    const today = new Date();
    const overdueLoans = loansArray.filter(loan => {
      if ((loan.status || '').toLowerCase() !== 'active') return false;
      const dueDate = loan.dueDate ? new Date(loan.dueDate) : addDays(new Date(loan.startDateUtc || loan.createdAt), 30);
      return isBefore(dueDate, today);
    }).length;
    
    // Calculate reminder stats
    const activeReminders = remindersArray.filter(r => r.isActive).length;
    const totalRemindersSent = remindersArray.reduce((sum, r) => sum + (r.sentCount || 0), 0);
    const successfulReminders = remindersArray.reduce((sum, r) => sum + (r.successCount || 0), 0);
    const remindersSuccessRate = totalRemindersSent > 0 ? Math.round((successfulReminders / totalRemindersSent) * 100) : 0;
    
    setReportStats({
      totalMembers,
      activeMembers,
      totalContributions: totalContributionsAmount,
      totalLoans: totalLoansAmount,
      pendingPayments,
      overduePayments: overdueLoans,
      remindersSent: totalRemindersSent,
      remindersSuccessRate,
      activeReminders,
    });
  };

  const getMemberName = (memberId) => {
    if (!memberId) return 'Unknown Member';
    const member = Array.isArray(members) ? members.find(m => m.id === memberId) : null;
    return member ? `${member.firstName || ''} ${member.lastName || ''}`.trim() : 'Unknown Member';
  };

  const getMemberAvatar = (memberId) => {
    if (!memberId) return '?';
    const member = Array.isArray(members) ? members.find(m => m.id === memberId) : null;
    if (!member) return '?';
    const firstName = member.firstName || '';
    const lastName = member.lastName || '';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 
           (member.email || '').charAt(0).toUpperCase() || '?';
  };

  const getMemberColor = (memberId) => {
    if (!memberId) return theme.palette.primary.main;
    const colors = [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      theme.palette.success.main,
      theme.palette.warning.main,
      theme.palette.info.main,
      theme.palette.error.main,
    ];
    const index = memberId.toString().split('').reduce((acc, char) => acc + (char.charCodeAt(0) || 0), 0) % colors.length;
    return colors[index];
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
  };

  const handleExportReport = () => {
    setGeneratingReport(true);
    
    // Simulate report generation
    setTimeout(() => {
      let reportData = {};
      let filename = '';
      
      const filteredDataArray = Array.isArray(filteredData) ? filteredData : [];
      const membersArray = Array.isArray(members) ? members : [];
      const contributionsArray = Array.isArray(contributions) ? contributions : [];
      const loansArray = Array.isArray(loans) ? loans : [];
      
      switch(activeTab) {
        case 0: // Member Payments
          reportData = {
            reportType: 'Member Payments Report',
            generatedAt: new Date().toISOString(),
            dateRange: filters.dateRange,
            totalRecords: filteredDataArray.length,
            totalAmount: filteredDataArray.reduce((sum, item) => sum + (item.amount || 0), 0),
            data: filteredDataArray.map(item => ({
              member: getMemberName(item.memberId),
              amount: item.amount || 0,
              date: formatDate(item.date),
              status: item.status || 'completed',
              notes: item.notes || '',
            }))
          };
          filename = `member-payments-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
          
        case 1: // Payment Reminders
          reportData = {
            reportType: 'Payment Reminders Report',
            generatedAt: new Date().toISOString(),
            totalReminders: filteredDataArray.length,
            activeReminders: filteredDataArray.filter(r => r.isActive).length,
            data: filteredDataArray.map(item => ({
              name: item.name || 'Unnamed',
              type: item.type || 'general',
              daysBefore: item.daysBefore || 0,
              channels: item.channels || [],
              isActive: item.isActive || false,
              lastSent: item.lastSent ? formatDateTime(item.lastSent) : 'Never',
              sentCount: item.sentCount || 0,
              successCount: item.successCount || 0,
              successRate: (item.sentCount || 0) > 0 ? 
                Math.round(((item.successCount || 0) / (item.sentCount || 1)) * 100) : 0,
            }))
          };
          filename = `payment-reminders-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
          
        case 2: // Member Summary
          reportData = {
            reportType: 'Member Summary Report',
            generatedAt: new Date().toISOString(),
            totalMembers: filteredDataArray.length,
            activeMembers: filteredDataArray.filter(m => m.isActive !== false).length,
            data: filteredDataArray.map(member => {
              const memberContributions = contributionsArray.filter(c => c.memberId === member.id);
              const memberLoans = loansArray.filter(l => l.memberId === member.id);
              
              return {
                name: `${member.firstName || ''} ${member.lastName || ''}`.trim(),
                email: member.email || '',
                phone: member.phone || '',
                role: member.role || 'Member',
                status: member.isActive !== false ? 'Active' : 'Inactive',
                registeredDate: formatDate(member.registeredAt || member.createdAt || member.joinedAt),
                totalContributions: memberContributions.reduce((sum, c) => sum + (c.amount || 0), 0),
                contributionCount: memberContributions.length,
                totalLoans: memberLoans.reduce((sum, l) => sum + (l.principal || 0), 0),
                loanCount: memberLoans.length,
                isLocalRecord: member.isLocalRecord || false,
              };
            })
          };
          filename = `member-summary-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
      }
      
      // Export as JSON
      const dataStr = JSON.stringify(reportData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', filename);
      document.body.appendChild(linkElement);
      linkElement.click();
      document.body.removeChild(linkElement);
      
      setGeneratingReport(false);
      setExportDialogOpen(false);
      showSnackbar('Report exported successfully', 'success');
    }, 1500);
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleSendReminder = (reminderId) => {
    const reminder = Array.isArray(reminders) ? reminders.find(r => r.id === reminderId) : null;
    if (!reminder) return;
    
    // Update reminder stats
    const updatedReminders = reminders.map(r => {
      if (r.id === reminderId) {
        return {
          ...r,
          lastSent: new Date().toISOString(),
          sentCount: (r.sentCount || 0) + 1,
          successCount: (r.successCount || 0) + 1, // Assume success for demo
        };
      }
      return r;
    });
    
    setReminders(updatedReminders);
    localStorage.setItem('stokvels_reminders', JSON.stringify(updatedReminders));
    
    showSnackbar(`Reminder "${reminder.name}" sent successfully`, 'success');
  };

  const renderMemberPaymentsReport = () => {
    const filteredDataArray = Array.isArray(filteredData) ? filteredData : [];
    
    return (
      <Card sx={{ borderRadius: 3 }}>
        <CardHeader
          title="💰 Member Payments Report"
          subheader={`Showing ${filteredDataArray.length} payments between ${formatDate(filters.dateRange.start)} and ${formatDate(filters.dateRange.end)}`}
          action={
            <Button 
              variant="contained" 
              startIcon={<Download />}
              onClick={() => setExportDialogOpen(true)}
            >
              Export Report
            </Button>
          }
          sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
        />
        <CardContent>
          {filteredDataArray.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              No payments found for the selected criteria. Try adjusting your filters.
            </Alert>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>MEMBER</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>AMOUNT</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>DATE</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>STATUS</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>NOTES</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredDataArray
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((payment, index) => (
                      <TableRow key={payment.id || `payment-${index}`} hover>
                        <TableCell>
                          <Stack direction="row" spacing={2} alignItems="center">
                            <Avatar sx={{ 
                              bgcolor: getMemberColor(payment.memberId),
                              width: 36,
                              height: 36,
                              fontWeight: 'bold'
                            }}>
                              {getMemberAvatar(payment.memberId)}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {getMemberName(payment.memberId)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {payment.memberId ? `${payment.memberId.substring(0, 8)}...` : 'N/A'}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="h6" fontWeight={700} color="primary">
                            {formatCurrency(payment.amount || 0)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {formatDate(payment.date)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {getStatusChip(payment.status)}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {payment.notes || 'N/A'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              
              <Box sx={{ mt: 3 }}>
                <TablePagination
                  component="div"
                  count={filteredDataArray.length}
                  page={page}
                  onPageChange={(e, newPage) => setPage(newPage)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  labelRowsPerPage="Payments per page:"
                />
              </Box>
              
              {/* Summary Section */}
              <Paper variant="outlined" sx={{ p: 3, mt: 3, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  📊 Report Summary
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="primary">
                        {filteredDataArray.length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Payments
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="success">
                        {formatCurrency(filteredDataArray.reduce((sum, p) => sum + (p.amount || 0), 0))}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Amount
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="info">
                        {new Set(filteredDataArray.map(p => p.memberId)).size}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Unique Members
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="warning">
                        {formatCurrency(
                          filteredDataArray.length > 0 
                            ? filteredDataArray.reduce((sum, p) => sum + (p.amount || 0), 0) / filteredDataArray.length 
                            : 0
                        )}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Average Payment
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderPaymentRemindersReport = () => {
    const filteredDataArray = Array.isArray(filteredData) ? filteredData : [];
    
    return (
      <Card sx={{ borderRadius: 3 }}>
        <CardHeader
          title="🔔 Payment Reminders Report"
          subheader={`Showing ${filteredDataArray.length} reminder configurations`}
          action={
            <Button 
              variant="contained" 
              startIcon={<Download />}
              onClick={() => setExportDialogOpen(true)}
            >
              Export Report
            </Button>
          }
          sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
        />
        <CardContent>
          {filteredDataArray.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              No reminders found. Create some reminders in the Admin section first.
            </Alert>
          ) : (
            <>
              <Grid container spacing={3}>
                {filteredDataArray.map((reminder, index) => (
                  <Grid item xs={12} md={6} key={reminder.id || `reminder-${index}`}>
                    <Paper 
                      variant="outlined" 
                      sx={{ 
                        p: 3, 
                        borderRadius: 2,
                        height: '100%',
                        borderColor: reminder.isActive ? 'primary.light' : 'grey.300',
                        bgcolor: reminder.isActive ? 'primary.50' : 'grey.50',
                      }}
                    >
                      <Stack spacing={2}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="h6" fontWeight={700}>
                            {reminder.name || 'Unnamed Reminder'}
                          </Typography>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={reminder.isActive || false}
                                disabled
                                size="small"
                              />
                            }
                            label={reminder.isActive ? "Active" : "Inactive"}
                          />
                        </Stack>
                        
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Chip
                            label={(reminder.type || 'general').replace('_', ' ')}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                          <Chip
                            icon={<Schedule fontSize="small" />}
                            label={`${reminder.daysBefore || 0} days before`}
                            size="small"
                          />
                        </Stack>
                        
                        <Typography variant="body2" color="text.secondary">
                          {reminder.message || 'No message'}
                        </Typography>
                        
                        <Divider />
                        
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Stack direction="row" spacing={1} alignItems="center">
                            {(reminder.channels || []).includes('email') && (
                              <Tooltip title="Email">
                                <EmailIcon color="action" />
                              </Tooltip>
                            )}
                            {(reminder.channels || []).includes('sms') && (
                              <Tooltip title="SMS">
                                <Sms color="action" />
                              </Tooltip>
                            )}
                            {(reminder.channels || []).includes('whatsapp') && (
                              <Tooltip title="WhatsApp">
                                <WhatsApp color="action" />
                              </Tooltip>
                            )}
                          </Stack>
                          
                          <Typography variant="caption" color="text.secondary">
                            Channels
                          </Typography>
                        </Stack>
                        
                        <Stack spacing={1}>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2" color="text.secondary">
                              Last Sent:
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {reminder.lastSent ? formatDateTime(reminder.lastSent) : 'Never'}
                            </Typography>
                          </Stack>
                          
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2" color="text.secondary">
                              Total Sent:
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {reminder.sentCount || 0}
                            </Typography>
                          </Stack>
                          
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2" color="text.secondary">
                              Success Rate:
                            </Typography>
                            <Typography variant="body2" fontWeight={600} color={
                              (reminder.sentCount || 0) > 0 && 
                              ((reminder.successCount || 0) / (reminder.sentCount || 1)) >= 0.8 ? 
                              'success' : 'warning'
                            }>
                              {(reminder.sentCount || 0) > 0 ? 
                                `${Math.round(((reminder.successCount || 0) / (reminder.sentCount || 1)) * 100)}%` : 
                                'N/A'}
                            </Typography>
                          </Stack>
                        </Stack>
                        
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Send />}
                            onClick={() => handleSendReminder(reminder.id)}
                            fullWidth
                          >
                            Send Now
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Edit />}
                            onClick={() => navigate('/admin')}
                            fullWidth
                          >
                            Edit
                          </Button>
                        </Stack>
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
              
              {/* Reminder Statistics */}
              <Paper variant="outlined" sx={{ p: 3, mt: 3, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  📊 Reminder Statistics
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="primary">
                        {reportStats.activeReminders}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Active Reminders
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="success">
                        {reportStats.remindersSent}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Sent
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="info">
                        {reportStats.remindersSuccessRate}%
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Success Rate
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="warning">
                        {filteredDataArray.length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Configurations
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderMemberSummaryReport = () => {
    const filteredDataArray = Array.isArray(filteredData) ? filteredData : [];
    const contributionsArray = Array.isArray(contributions) ? contributions : [];
    const loansArray = Array.isArray(loans) ? loans : [];
    
    return (
      <Card sx={{ borderRadius: 3 }}>
        <CardHeader
          title="👥 Member Summary Report"
          subheader={`Showing ${filteredDataArray.length} members`}
          action={
            <Button 
              variant="contained" 
              startIcon={<Download />}
              onClick={() => setExportDialogOpen(true)}
            >
              Export Report
            </Button>
          }
          sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
        />
        <CardContent>
          {filteredDataArray.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              No members found for the selected criteria.
            </Alert>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>MEMBER</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>CONTACT</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>STATUS</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>TOTAL CONTRIBUTIONS</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>REGISTERED</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredDataArray
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((member, index) => {
                      const memberContributions = contributionsArray.filter(c => c.memberId === member.id);
                      const memberLoans = loansArray.filter(l => l.memberId === member.id);
                      const totalContributions = memberContributions.reduce((sum, c) => sum + (c.amount || 0), 0);
                      const totalLoans = memberLoans.reduce((sum, l) => sum + (l.principal || 0), 0);
                      
                      return (
                        <TableRow key={member.id || `member-${index}`} hover>
                          <TableCell>
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar sx={{ 
                                bgcolor: getMemberColor(member.id),
                                width: 40,
                                height: 40,
                                fontWeight: 'bold'
                              }}>
                                {getMemberAvatar(member.id)}
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle2" fontWeight={600}>
                                  {member.firstName || ''} {member.lastName || ''}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  @{member.username || 'no-username'}
                                </Typography>
                                {member.isLocalRecord && (
                                  <Chip
                                    label="Local"
                                    size="small"
                                    color="warning"
                                    variant="outlined"
                                    sx={{ mt: 0.5 }}
                                  />
                                )}
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Stack spacing={0.5}>
                              <Typography variant="body2">
                                {member.email || 'No email'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {member.phone || 'No phone'}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Stack direction="column" spacing={0.5}>
                              <Chip
                                label={member.role || 'Member'}
                                size="small"
                                color={
                                  member.role === 'Admin' ? 'error' :
                                  member.role === 'Treasurer' ? 'warning' :
                                  member.role === 'Secretary' ? 'info' : 'default'
                                }
                                variant="outlined"
                              />
                              <Chip
                                label={member.isActive !== false ? 'Active' : 'Inactive'}
                                size="small"
                                color={member.isActive !== false ? 'success' : 'error'}
                                icon={member.isActive !== false ? <CheckCircle fontSize="small" /> : <ErrorIcon fontSize="small" />}
                              />
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Stack>
                              <Typography variant="body2" fontWeight={700} color="primary">
                                {formatCurrency(totalContributions)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {memberContributions.length} payments
                              </Typography>
                              {totalLoans > 0 && (
                                <Typography variant="caption" color="warning">
                                  {formatCurrency(totalLoans)} in loans
                                </Typography>
                              )}
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDate(member.registeredAt || member.createdAt || member.joinedAt)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              
              <Box sx={{ mt: 3 }}>
                <TablePagination
                  component="div"
                  count={filteredDataArray.length}
                  page={page}
                  onPageChange={(e, newPage) => setPage(newPage)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  labelRowsPerPage="Members per page:"
                />
              </Box>
              
              {/* Summary Section */}
              <Paper variant="outlined" sx={{ p: 3, mt: 3, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  📊 Member Statistics
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="primary">
                        {reportStats.totalMembers}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Members
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="success">
                        {reportStats.activeMembers}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Active Members
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="warning">
                        {formatCurrency(reportStats.totalContributions)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Contributions
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" fontWeight={800} color="error">
                        {reportStats.overduePayments}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Overdue Loans
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderLoadingState = () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <Stack alignItems="center" spacing={2}>
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" color="text.secondary">
          Loading report data...
        </Typography>
      </Stack>
    </Box>
  );

  const ExportDialog = () => (
    <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle>Export Report</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <FormControl component="fieldset">
            <FormLabel component="legend">Export Format</FormLabel>
            <RadioGroup
              value={exportOptions.format}
              onChange={(e) => setExportOptions({ ...exportOptions, format: e.target.value })}
            >
              <FormControlLabel value="json" control={<Radio />} label="JSON (Data Only)" />
              <FormControlLabel value="csv" control={<Radio />} label="CSV (Excel)" />
              <FormControlLabel value="pdf" control={<Radio />} label="PDF Report" disabled />
            </RadioGroup>
          </FormControl>
          
          <FormControl component="fieldset">
            <FormLabel component="legend">Include</FormLabel>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={exportOptions.includeSummary}
                    onChange={(e) => setExportOptions({ ...exportOptions, includeSummary: e.target.checked })}
                  />
                }
                label="Summary Statistics"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={exportOptions.includeDetails}
                    onChange={(e) => setExportOptions({ ...exportOptions, includeDetails: e.target.checked })}
                  />
                }
                label="Detailed Data"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={exportOptions.includeCharts}
                    onChange={(e) => setExportOptions({ ...exportOptions, includeCharts: e.target.checked })}
                    disabled={exportOptions.format !== 'pdf'}
                  />
                }
                label="Charts & Graphs (PDF only)"
              />
            </FormGroup>
          </FormControl>
          
          <Alert severity="info">
            <Typography variant="body2">
              {exportOptions.format === 'pdf' 
                ? 'PDF export will generate a formatted report with charts and summary.'
                : exportOptions.format === 'csv'
                ? 'CSV export is best for data analysis in Excel.'
                : 'JSON export includes all data for programmatic use.'}
            </Typography>
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setExportDialogOpen(false)}>Cancel</Button>
        <Button
          onClick={handleExportReport}
          variant="contained"
          disabled={generatingReport}
          startIcon={generatingReport ? <CircularProgress size={20} /> : <Download />}
        >
          {generatingReport ? 'Exporting...' : 'Export Report'}
        </Button>
      </DialogActions>
    </Dialog>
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
                📄 Reports Generator
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Generate detailed reports for members, payments, and payment reminders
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
                  onClick={handleRefresh}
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
                startIcon={<Print />}
                onClick={handlePrintReport}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  border: '1px solid rgba(255,255,255,0.3)',
                  '&:hover': { 
                    bgcolor: 'rgba(255,255,255,0.3)',
                  },
                }}
              >
                Print
              </Button>
            </Stack>
          </Stack>
          
          {/* Navigation Tabs */}
          <Box sx={{ mt: 3 }}>
            <Tabs 
              value={activeTab} 
              onChange={(e, newValue) => {
                setActiveTab(newValue);
                setPage(0);
              }}
              variant={isMobile ? "scrollable" : "standard"}
              scrollButtons={isMobile ? "auto" : false}
              allowScrollButtonsMobile
              sx={{
                '& .MuiTab-root': {
                  color: 'rgba(255,255,255,0.7)',
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  minHeight: 48,
                },
                '& .Mui-selected': {
                  color: 'white !important',
                },
                '& .MuiTabs-indicator': {
                  backgroundColor: 'white',
                  height: 3,
                }
              }}
            >
              <Tab 
                icon={<AttachMoney sx={{ mb: 0.5 }} />}
                iconPosition="start"
                label="Member Payments" 
              />
              <Tab 
                icon={<NotificationsActive sx={{ mb: 0.5 }} />}
                iconPosition="start"
                label="Payment Reminders" 
              />
              <Tab 
                icon={<People sx={{ mb: 0.5 }} />}
                iconPosition="start"
                label="Member Summary" 
              />
            </Tabs>
          </Box>
        </Paper>
      </Grow>

      {/* Filters Section */}
      <Card sx={{ mb: 3, borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                placeholder="Search..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2 }
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Stack direction="row" spacing={1}>
                <TextField
                  fullWidth
                  type="date"
                  label="From"
                  value={filters.dateRange.start}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    dateRange: { ...filters.dateRange, start: e.target.value } 
                  })}
                  InputLabelProps={{ shrink: true }}
                  sx={{ borderRadius: 2 }}
                />
                <TextField
                  fullWidth
                  type="date"
                  label="To"
                  value={filters.dateRange.end}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    dateRange: { ...filters.dateRange, end: e.target.value } 
                  })}
                  InputLabelProps={{ shrink: true }}
                  sx={{ borderRadius: 2 }}
                />
              </Stack>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                  label="Sort By"
                  sx={{ borderRadius: 2 }}
                >
                  {activeTab === 0 && (
                    <>
                      <MenuItem value="date_desc">Date (Newest First)</MenuItem>
                      <MenuItem value="date_asc">Date (Oldest First)</MenuItem>
                      <MenuItem value="amount_desc">Amount (High to Low)</MenuItem>
                      <MenuItem value="amount_asc">Amount (Low to High)</MenuItem>
                      <MenuItem value="member_asc">Member Name (A-Z)</MenuItem>
                    </>
                  )}
                  {activeTab === 1 && (
                    <>
                      <MenuItem value="date_desc">Last Sent (Newest)</MenuItem>
                      <MenuItem value="date_asc">Last Sent (Oldest)</MenuItem>
                      <MenuItem value="name_asc">Name (A-Z)</MenuItem>
                      <MenuItem value="sent_count_desc">Sent Count (High to Low)</MenuItem>
                    </>
                  )}
                  {activeTab === 2 && (
                    <>
                      <MenuItem value="name_asc">Name (A-Z)</MenuItem>
                      <MenuItem value="name_desc">Name (Z-A)</MenuItem>
                      <MenuItem value="date_desc">Registered (Newest)</MenuItem>
                      <MenuItem value="date_asc">Registered (Oldest)</MenuItem>
                    </>
                  )}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Filter</InputLabel>
                <Select
                  value={
                    activeTab === 0 ? filters.paymentStatus :
                    activeTab === 1 ? filters.reminderStatus :
                    filters.memberStatus
                  }
                  onChange={(e) => {
                    if (activeTab === 0) {
                      setFilters({ ...filters, paymentStatus: e.target.value });
                    } else if (activeTab === 1) {
                      setFilters({ ...filters, reminderStatus: e.target.value });
                    } else {
                      setFilters({ ...filters, memberStatus: e.target.value });
                    }
                  }}
                  label="Filter"
                  sx={{ borderRadius: 2 }}
                >
                  {activeTab === 0 && (
                    <>
                      <MenuItem value="all">All Payments</MenuItem>
                      <MenuItem value="completed">Completed Only</MenuItem>
                      <MenuItem value="pending">Pending Only</MenuItem>
                    </>
                  )}
                  {activeTab === 1 && (
                    <>
                      <MenuItem value="all">All Reminders</MenuItem>
                      <MenuItem value="active">Active Only</MenuItem>
                      <MenuItem value="inactive">Inactive Only</MenuItem>
                    </>
                  )}
                  {activeTab === 2 && (
                    <>
                      <MenuItem value="all">All Members</MenuItem>
                      <MenuItem value="active">Active Only</MenuItem>
                      <MenuItem value="inactive">Inactive Only</MenuItem>
                    </>
                  )}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Report Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={4} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={800} color="primary">
              {reportStats.totalMembers}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Members
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={800} color="success">
              {formatCurrency(reportStats.totalContributions)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Contributions
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={800} color="warning">
              {formatCurrency(reportStats.totalLoans)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Loans
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={800} color="error">
              {reportStats.pendingPayments}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Pending Payments
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={800} color="error">
              {reportStats.overduePayments}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Overdue Loans
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={800} color="info">
              {reportStats.remindersSent}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Reminders Sent
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Main Content */}
      {loading ? renderLoadingState() : (
        <>
          {activeTab === 0 && renderMemberPaymentsReport()}
          {activeTab === 1 && renderPaymentRemindersReport()}
          {activeTab === 2 && renderMemberSummaryReport()}
        </>
      )}

      {/* Export Dialog */}
      <ExportDialog />

      {/* Backdrop for report generation */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={generatingReport}
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress color="inherit" />
          <Typography variant="h6">
            Generating Report...
          </Typography>
        </Stack>
      </Backdrop>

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

export default Reports;