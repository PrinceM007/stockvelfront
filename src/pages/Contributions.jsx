import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  InputAdornment,
  Paper,
  Stack,
  Avatar,
  Tooltip,
  Fade,
  Grow,
  Zoom,
  LinearProgress,
  alpha,
  Badge,
  Divider,
  Menu,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery,
  Autocomplete,
  DatePicker,
  LocalizationProvider,
  Switch,
  FormControlLabel,
  Slider,
  TabContext,
  TabPanel,
  Rating,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Drawer,
  List,
  ListItem,
  ListItemAvatar,
  TablePagination,
  Radio,
  RadioGroup,
  FormLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Input,
  Checkbox,
  Skeleton,
  Backdrop,
  Fab,
  CardHeader,
  CardActions,
  Collapse,
  AlertTitle,
  Pagination,
  Breadcrumbs,
  Link,
  Stepper,
  Step,
  StepLabel,
  Snackbar,
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  Download,
  FilterList,
  AttachMoney,
  TrendingUp,
  People,
  AccountBalance,
  CalendarToday,
  Receipt,
  MoreVert,
  Print,
  Share,
  FileDownload,
  ContentCopy,
  Check,
  Refresh,
  DateRange,
  Sort,
  Speed,
  Analytics,
  PieChart,
  Timeline,
  QrCode,
  Send,
  Notifications,
  Warning,
  CheckCircle,
  Error as ErrorIcon,
  BarChart,
  CurrencyExchange,
  Savings,
  AddPhotoAlternate,
  CloudUpload,
  CloudDownload,
  Analytics as AnalyticsIcon,
  History,
  TrendingDown,
  AccessTime,
  Today,
  ArrowUpward,
  ArrowDownward,
  Star,
  StarHalf,
  StarBorder,
  Cloud,
  Wifi,
  WifiOff,
  SignalCellularAlt,
  SignalCellularOff,
  SignalWifiStatusbarConnectedNoInternet4,
  SignalWifi4Bar,
  Storage,
  SdStorage,
  Usb,
  SimCard,
  SdCard,
  Folder,
  FolderOpen,
  InsertDriveFile,
  Description,
  TextSnippet,
  Article,
  Note,
  Notes,
  StickyNote2,
  Book,
  LibraryBooks,
  MenuBook,
  ImportContacts,
  AutoStories,
  CollectionsBookmark,
  Category,
  Class,
  Label,
  LocalOffer,
  Sell,
  Loyalty,
  CardMembership,
  Badge as BadgeIcon,
  Verified,
  WorkspacePremium,
  MilitaryTech,
  EmojiEvents,
  Grading,
  Workspaces,
  BusinessCenter,
  Domain,
  Apartment,
  CorporateFare,
  Store,
  Storefront,
  Shop,
  ShopTwo,
  ShoppingBag,
  ShoppingBasket,
  ShoppingCart,
  LocalMall,
  LocalGroceryStore,
  LocalConvenienceStore,
  LocalPharmacy,
  LocalHospital,
  LocalHotel,
  LocalCafe,
  LocalBar,
  LocalRestaurant,
  LocalPizza,
  LocalDrink,
  LocalFlorist,
  LocalGasStation,
  LocalCarWash,
  LocalParking,
  LocalTaxi,
  LocalAirport,
  LocalAtm,
  LocalBank,
  LocalPostOffice,
  LocalPrintshop,
  LocalMovies,
  LocalLibrary,
  LocalActivity,
  LocalPlay,
  LocalSee,
  LocalDining,
  LocalDrink as LocalDrinkIcon,
  LocalBar as LocalBarIcon,
  LocalCafe as LocalCafeIcon,
  LocalRestaurant as LocalRestaurantIcon,
  ExpandMore,
  Close,
  Save,
  Cancel,
  DeleteForever,
  RestoreFromTrash,
  Archive,
  Unarchive,
  Undo,
  Redo,
  Cached,
  Sync,
  SyncDisabled,
  CloudQueue,
  CloudDone,
  CloudOff,
  CloudCircle,
  CloudUpload as CloudUploadIcon,
  CloudDownload as CloudDownloadIcon,
  CloudSync,
  CloudDone as CloudDoneIcon,
  CloudOff as CloudOffIcon,
  CloudQueue as CloudQueueIcon,
  CloudCircle as CloudCircleIcon,
  CloudSync as CloudSyncIcon,
} from '@mui/icons-material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { contributionsService } from '../services/contributions.service';
import { membersService } from '../services/members.service';
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval, parseISO } from 'date-fns';

const Contributions = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  
  // State Management
  const [contributions, setContributions] = useState([]);
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [filteredContributions, setFilteredContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Filter State
  const [filter, setFilter] = useState({
    memberId: '',
    month: '',
    year: new Date().getFullYear(),
    status: 'all',
    sortBy: 'newest',
    search: '',
    dateRange: {
      start: subMonths(new Date(), 3).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0],
    },
    paymentMethod: 'all',
    minAmount: '',
    maxAmount: '',
  });
  
  // UI State
  const [openDialog, setOpenDialog] = useState(false);
  const [bulkDialog, setBulkDialog] = useState(false);
  const [exportDialog, setExportDialog] = useState(false);
  const [importDialog, setImportDialog] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [membersLoading, setMembersLoading] = useState(false);
  
  // Data State
  const [newContribution, setNewContribution] = useState({
    memberId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    paymentMethod: 'cash',
    reference: '',
    status: 'completed',
    attachment: null,
  });
  
  const [selectedContributions, setSelectedContributions] = useState([]);
  const [selectedContribution, setSelectedContribution] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    thisMonth: 0,
    thisYear: 0,
    average: 0,
    lastMonth: 0,
    pending: 0,
    completed: 0,
    failed: 0,
    monthlyTrend: [],
    topContributors: [],
    paymentMethodDistribution: {},
  });
  
  const [copiedField, setCopiedField] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [bulkAction, setBulkAction] = useState('');
  const [importProgress, setImportProgress] = useState(0);
  const [chartData, setChartData] = useState([]);

  // Effects
  useEffect(() => {
    fetchContributions();
    fetchMembers();
    // Set up auto-refresh every 5 minutes
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchContributions(true);
      }
    }, 300000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (contributions.length > 0 && members.length > 0) {
      applyFilters();
    }
  }, [contributions, filter, members]);

  useEffect(() => {
    calculateStats();
    prepareChartData();
  }, [filteredContributions, members]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const fetchContributions = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      
      const params = {};
      if (filter.memberId) params.memberId = filter.memberId;
      if (filter.month) params.month = filter.month;
      if (filter.year) params.year = filter.year;
      
      const data = await contributionsService.getContributions(params);
      
      // Handle different response formats
      let contributionsArray = [];
      if (Array.isArray(data)) {
        contributionsArray = data;
      } else if (data && typeof data === 'object') {
        if (Array.isArray(data.items)) {
          contributionsArray = data.items;
        } else if (Array.isArray(data.contributions)) {
          contributionsArray = data.contributions;
        } else if (Array.isArray(data.data)) {
          contributionsArray = data.data;
        }
      }
      
      setContributions(contributionsArray);
      
    } catch (err) {
      console.error('Fetch contributions error:', err);
      showSnackbar('Failed to fetch contributions', 'error');
      setError('Failed to fetch contributions');
      setContributions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchMembers = async () => {
    try {
      setMembersLoading(true);
      console.log('📋 Fetching members for contributions page...');
      
      // Use the same parameters as your Members page
      const params = {
        page: 1,
        pageSize: 1000,
        search: '', // Empty search to get all members
        status: 'all',
        sortBy: 'name_asc'
      };
      
      const data = await membersService.getMembers(params);
      console.log('📊 Members API Response:', data);
      
      // Handle different response formats (same as your Members page)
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
        } else if (data.members && Array.isArray(data.members)) {
          membersArray = data.members;
        } else {
          const arrayKeys = Object.keys(data).filter(key => Array.isArray(data[key]));
          if (arrayKeys.length > 0) {
            membersArray = data[arrayKeys[0]];
          }
        }
      }
      
      console.log('✅ Processed members for contributions:', membersArray.length);
      setMembers(membersArray);
      
      // Also fetch recent registrations from localStorage
      fetchRecentRegistrations(membersArray);
      
    } catch (err) {
      console.error('❌ Failed to fetch members:', err);
      showSnackbar('Failed to fetch members', 'error');
      // Try to load from localStorage as fallback
      fetchRecentRegistrations([]);
    } finally {
      setMembersLoading(false);
    }
  };

  const fetchRecentRegistrations = (apiMembers) => {
    try {
      console.log('🔍 Loading recent registrations from localStorage...');
      const saved = localStorage.getItem('stokvels_recent_member_registrations_v2');
      
      if (saved) {
        const localRegistrations = JSON.parse(saved);
        console.log('✅ Loaded local registrations:', localRegistrations.length);
        
        // Combine API members with local registrations
        // Filter out duplicates by email or username
        const combinedMembers = [...apiMembers];
        
        localRegistrations.forEach(localMember => {
          const exists = apiMembers.some(apiMember => 
            apiMember.email === localMember.email || 
            apiMember.username === localMember.username
          );
          
          if (!exists) {
            combinedMembers.push({
              ...localMember,
              isLocalRecord: true
            });
          }
        });
        
        console.log('📊 Total combined members:', combinedMembers.length);
        setMembers(combinedMembers);
        setFilteredMembers(combinedMembers);
      } else {
        setFilteredMembers(apiMembers);
      }
    } catch (error) {
      console.error('❌ Error loading recent registrations:', error);
      setFilteredMembers(members);
    }
  };

  const applyFilters = () => {
    let filtered = [...contributions];
    
    // Search filter
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filtered = filtered.filter(c => {
        const member = members.find(m => m.id === c.memberId);
        const memberName = member ? `${member.firstName} ${member.lastName}`.toLowerCase() : '';
        return (
          memberName.includes(searchLower) ||
          c.reference?.toLowerCase().includes(searchLower) ||
          c.notes?.toLowerCase().includes(searchLower)
        );
      });
    }
    
    // Status filter
    if (filter.status !== 'all') {
      filtered = filtered.filter(c => c.status === filter.status);
    }
    
    // Payment method filter
    if (filter.paymentMethod !== 'all') {
      filtered = filtered.filter(c => c.paymentMethod === filter.paymentMethod);
    }
    
    // Date range filter
    if (filter.dateRange.start && filter.dateRange.end) {
      filtered = filtered.filter(c => {
        const date = new Date(c.date);
        const start = new Date(filter.dateRange.start);
        const end = new Date(filter.dateRange.end);
        return date >= start && date <= end;
      });
    }
    
    // Amount range filter
    if (filter.minAmount) {
      filtered = filtered.filter(c => c.amount >= parseFloat(filter.minAmount));
    }
    if (filter.maxAmount) {
      filtered = filtered.filter(c => c.amount <= parseFloat(filter.maxAmount));
    }
    
    // Sorting
    filtered.sort((a, b) => {
      const dateA = new Date(a.date || 0);
      const dateB = new Date(b.date || 0);
      
      switch (filter.sortBy) {
        case 'newest':
          return dateB - dateA;
        case 'oldest':
          return dateA - dateB;
        case 'amount_high':
          return (b.amount || 0) - (a.amount || 0);
        case 'amount_low':
          return (a.amount || 0) - (b.amount || 0);
        case 'member':
          const memberA = members.find(m => m.id === a.memberId);
          const memberB = members.find(m => m.id === b.memberId);
          const nameA = memberA ? `${memberA.firstName} ${memberA.lastName}`.toLowerCase() : '';
          const nameB = memberB ? `${memberB.firstName} ${memberB.lastName}`.toLowerCase() : '';
          return nameA.localeCompare(nameB);
        default:
          return dateB - dateA;
      }
    });
    
    setFilteredContributions(filtered);
  };

  const calculateStats = useCallback(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    
    const thisMonthTotal = filteredContributions.reduce((total, c) => {
      const date = new Date(c.date);
      if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
        return total + (c.amount || 0);
      }
      return total;
    }, 0);
    
    const thisYearTotal = filteredContributions.reduce((total, c) => {
      const date = new Date(c.date);
      if (date.getFullYear() === currentYear) {
        return total + (c.amount || 0);
      }
      return total;
    }, 0);
    
    const lastMonthTotal = filteredContributions.reduce((total, c) => {
      const date = new Date(c.date);
      if (date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear) {
        return total + (c.amount || 0);
      }
      return total;
    }, 0);
    
    const completed = filteredContributions.filter(c => c.status === 'completed' || !c.status).length;
    const pending = filteredContributions.filter(c => c.status === 'pending').length;
    const failed = filteredContributions.filter(c => c.status === 'failed').length;
    
    // Calculate top contributors
    const contributionsByMember = {};
    filteredContributions.forEach(c => {
      if (!contributionsByMember[c.memberId]) {
        contributionsByMember[c.memberId] = 0;
      }
      contributionsByMember[c.memberId] += c.amount || 0;
    });
    
    const topContributors = Object.entries(contributionsByMember)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([memberId, amount]) => {
        const member = members.find(m => m.id === memberId);
        return {
          memberId,
          name: member ? `${member.firstName} ${member.lastName}` : 'Unknown',
          amount,
          avatar: getMemberAvatar(memberId),
          isLocalRecord: member?.isLocalRecord || false
        };
      });
    
    // Payment method distribution
    const paymentMethodDistribution = {};
    filteredContributions.forEach(c => {
      const method = c.paymentMethod || 'cash';
      paymentMethodDistribution[method] = (paymentMethodDistribution[method] || 0) + 1;
    });
    
    setStats({
      total: filteredContributions.reduce((total, c) => total + (c.amount || 0), 0),
      thisMonth: thisMonthTotal,
      thisYear: thisYearTotal,
      average: members.length > 0 ? thisYearTotal / members.length : 0,
      lastMonth: lastMonthTotal,
      pending,
      completed,
      failed,
      monthlyTrend: calculateMonthlyTrend(),
      topContributors,
      paymentMethodDistribution,
    });
  }, [filteredContributions, members]);

  const calculateMonthlyTrend = () => {
    const last6Months = eachMonthOfInterval({
      start: subMonths(new Date(), 5),
      end: new Date()
    }).reverse();
    
    return last6Months.map(month => {
      const monthTotal = filteredContributions.reduce((total, c) => {
        const date = new Date(c.date);
        if (
          date.getMonth() === month.getMonth() &&
          date.getFullYear() === month.getFullYear()
        ) {
          return total + (c.amount || 0);
        }
        return total;
      }, 0);
      
      return {
        month: format(month, 'MMM yyyy'),
        amount: monthTotal,
        date: month
      };
    });
  };

  const prepareChartData = () => {
    const monthlyData = calculateMonthlyTrend();
    setChartData(monthlyData);
  };

  const handleCreateContribution = async () => {
  try {
    if (!newContribution.memberId || !newContribution.amount) {
      showSnackbar('Please select a member and enter an amount', 'warning');
      return;
    }

    // Check if it's a local member
    const selectedMember = members.find(m => m.id === newContribution.memberId);
    if (selectedMember?.isLocalRecord) {
      showSnackbar('Cannot create contributions for locally registered members. Please register the member via API first.', 'error');
      return;
    }

    // Format the date properly for backend
    let formattedDate = new Date().toISOString();
    if (newContribution.date) {
      const dateObj = new Date(newContribution.date);
      if (!isNaN(dateObj.getTime())) {
        formattedDate = dateObj.toISOString();
      }
    }

    // Create data matching backend structure
    // IMPORTANT: Do NOT include Notes field at all if it's empty
    const contributionData = {
      MemberId: newContribution.memberId,
      Amount: parseFloat(newContribution.amount),
      Date: formattedDate,
    };

    // Only add Notes if it has a meaningful value (not empty string or undefined)
    if (newContribution.notes && newContribution.notes.trim() !== '') {
      contributionData.Notes = newContribution.notes.trim();
    }
    
    // If notes is null, undefined, or empty string, don't include it at all

    console.log('📤 Creating contribution with backend-compatible data:', contributionData);
    
    await contributionsService.createContribution(contributionData);
    
    showSnackbar('Contribution recorded successfully!', 'success');
    
    fetchContributions();
    setOpenDialog(false);
    resetNewContribution();
    
  } catch (err) {
    console.error('Create contribution error:', err);
    showSnackbar(err.message || 'Failed to record contribution', 'error');
  }
};


  const handleBulkAction = async () => {
    if (!bulkAction || selectedContributions.length === 0) return;
    
    try {
      switch (bulkAction) {
        case 'export':
          exportSelectedContributions();
          break;
        case 'delete':
          await Promise.all(
            selectedContributions.map(id => 
              contributionsService.deleteContribution(id)
            )
          );
          showSnackbar(`${selectedContributions.length} contributions deleted`, 'success');
          break;
        case 'mark_completed':
          await Promise.all(
            selectedContributions.map(id => 
              contributionsService.updateContribution(id, { status: 'completed' })
            )
          );
          showSnackbar(`${selectedContributions.length} contributions marked as completed`, 'success');
          break;
        default:
          break;
      }
      
      fetchContributions();
      setBulkDialog(false);
      setSelectedContributions([]);
      setBulkAction('');
      
    } catch (err) {
      console.error('Bulk action error:', err);
      showSnackbar('Failed to perform bulk action', 'error');
    }
  };

  const exportSelectedContributions = () => {
    const contributionsToExport = selectedContributions.length > 0 
      ? filteredContributions.filter(c => selectedContributions.includes(c.id))
      : filteredContributions;
    
    const exportData = {
      exportedAt: new Date().toISOString(),
      total: contributionsToExport.length,
      totalAmount: contributionsToExport.reduce((sum, c) => sum + (c.amount || 0), 0),
      contributions: contributionsToExport.map(c => ({
        id: c.id,
        member: getMemberName(c.memberId),
        amount: c.amount,
        date: formatDate(c.date),
        paymentMethod: c.paymentMethod || 'cash',
        reference: c.reference || '',
        status: c.status || 'completed',
        notes: c.notes || ''
      }))
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `contributions-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
    
    showSnackbar(`Exported ${contributionsToExport.length} contributions`, 'success');
  };

  const resetNewContribution = () => {
    setNewContribution({
      memberId: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
      paymentMethod: 'cash',
      reference: '',
      status: 'completed',
      attachment: null,
    });
  };

  const getMemberName = (memberId) => {
    const member = members.find(m => m.id === memberId);
    return member ? `${member.firstName} ${member.lastName}` : 'Unknown';
  };

  const getMemberAvatar = (memberId) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return '?';
    const firstName = member.firstName || '';
    const lastName = member.lastName || '';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 
           member.email?.charAt(0).toUpperCase() || '?';
  };

  const getMemberColor = (memberId) => {
    const colors = [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      theme.palette.success.main,
      theme.palette.warning.main,
      theme.palette.info.main,
      theme.palette.error.main,
    ];
    if (!memberId) return colors[0];
    const index = memberId.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  };

  const getMemberStatusChip = (memberId) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return null;
    
    return (
      <Chip
        label={member.isActive ? 'Active' : 'Inactive'}
        size="small"
        color={member.isActive ? 'success' : 'error'}
        icon={member.isActive ? <CheckCircle fontSize="small" /> : <ErrorIcon fontSize="small" />}
        sx={{ ml: 1 }}
      />
    );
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const getStatusChip = (status) => {
    const statusConfig = {
      completed: { label: 'Completed', color: 'success', icon: <CheckCircle fontSize="small" /> },
      pending: { label: 'Pending', color: 'warning', icon: <Warning fontSize="small" /> },
      failed: { label: 'Failed', color: 'error', icon: <ErrorIcon fontSize="small" /> },
    };
    
    const config = statusConfig[status] || { label: 'Unknown', color: 'default', icon: null };
    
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

  const getPaymentMethodChip = (method) => {
    const methods = {
      cash: { label: 'Cash', color: 'success' },
      bank: { label: 'Bank Transfer', color: 'primary' },
      card: { label: 'Card', color: 'secondary' },
      mobile: { label: 'Mobile Money', color: 'warning' },
    };
    
    const config = methods[method] || { label: 'Other', color: 'default' };
    
    return (
      <Chip
        label={config.label}
        size="small"
        variant="outlined"
        sx={{
          borderColor: `${config.color}.light`,
          color: `${config.color}.main`,
        }}
      />
    );
  };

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
                {typeof value === 'number' ? formatCurrency(value) : value}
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

  const QuickActionButton = ({ icon, label, onClick, color = 'primary', variant = 'contained' }) => (
    <Tooltip title={label}>
      <span>
        <Button
          variant={variant}
          startIcon={icon}
          onClick={onClick}
          sx={{
            borderRadius: 2,
            bgcolor: variant === 'contained' ? `${color}.main` : 'transparent',
            color: variant === 'contained' ? 'white' : `${color}.main`,
            borderColor: variant === 'outlined' ? `${color}.main` : 'transparent',
            '&:hover': {
              bgcolor: variant === 'contained' ? `${color}.dark` : `${color}.light`,
              transform: 'translateY(-2px)',
            },
            transition: 'all 0.3s',
            minWidth: 'auto',
            px: { xs: 1, sm: 2 },
          }}
        >
          {!isMobile && label}
        </Button>
      </span>
    </Tooltip>
  );

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const toggleContributionSelection = (contributionId) => {
    setSelectedContributions(prev => {
      if (prev.includes(contributionId)) {
        return prev.filter(id => id !== contributionId);
      } else {
        return [...prev, contributionId];
      }
    });
  };

  const selectAllContributions = () => {
    if (selectedContributions.length === filteredContributions.length) {
      setSelectedContributions([]);
    } else {
      setSelectedContributions(filteredContributions.map(c => c.id));
    }
  };

  const renderLoadingState = () => (
    <Card sx={{ borderRadius: 3, p: 4, textAlign: 'center' }}>
      <CircularProgress size={60} thickness={4} sx={{ mb: 3 }} />
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Loading contributions...
      </Typography>
      <LinearProgress sx={{ width: '60%', mx: 'auto', borderRadius: 1 }} />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Fetching data from the server
      </Typography>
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
        <AttachMoney sx={{ fontSize: 40 }} />
      </Avatar>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        No contributions found
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400, mx: 'auto' }}>
        {filter.search || filter.memberId || filter.status !== 'all' 
          ? 'Try adjusting your filters or search criteria' 
          : 'Start by recording your first contribution to track member payments'}
      </Typography>
      <Stack direction="row" spacing={2} justifyContent="center">
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenDialog(true)}
          sx={{ borderRadius: 2 }}
        >
          Record First Contribution
        </Button>
        {(filter.search || filter.memberId || filter.status !== 'all') && (
          <Button
            variant="outlined"
            onClick={() => setFilter({
              memberId: '',
              month: '',
              year: new Date().getFullYear(),
              status: 'all',
              sortBy: 'newest',
              search: '',
              dateRange: {
                start: subMonths(new Date(), 3).toISOString().split('T')[0],
                end: new Date().toISOString().split('T')[0],
              },
              paymentMethod: 'all',
              minAmount: '',
              maxAmount: '',
            })}
          >
            Clear Filters
          </Button>
        )}
      </Stack>
    </Card>
  );

  const TopContributorsCard = () => (
    <Card sx={{ borderRadius: 3, height: '100%' }}>
      <CardContent>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          🏆 Top Contributors
        </Typography>
        <List>
          {stats.topContributors.map((contributor, index) => (
            <ListItem key={contributor.memberId} sx={{ px: 0 }}>
              <ListItemAvatar>
                <Avatar sx={{ 
                  bgcolor: getMemberColor(contributor.memberId),
                  fontWeight: 'bold'
                }}>
                  {contributor.avatar}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Stack direction="row" alignItems="center">
                    <Typography variant="body2" fontWeight={600}>
                      {contributor.name}
                    </Typography>
                    {contributor.isLocalRecord && (
                      <Tooltip title="Locally registered member">
                        <Chip
                          label="Local"
                          size="small"
                          color="warning"
                          variant="outlined"
                          sx={{ ml: 1, height: 20 }}
                        />
                      </Tooltip>
                    )}
                  </Stack>
                }
                secondary={
                  <Typography variant="body2" color="primary" fontWeight={700}>
                    {formatCurrency(contributor.amount)}
                  </Typography>
                }
              />
              <Chip 
                label={`#${index + 1}`}
                size="small"
                sx={{ 
                  bgcolor: index === 0 ? 'gold' : 
                         index === 1 ? 'silver' : 
                         index === 2 ? '#CD7F32' : 'grey.200',
                  color: index < 3 ? 'white' : 'text.primary',
                  fontWeight: 'bold'
                }}
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const MonthlyTrendCard = () => (
    <Card sx={{ borderRadius: 3, height: '100%' }}>
      <CardContent>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          📈 Monthly Trend
        </Typography>
        <Stack spacing={1}>
          {stats.monthlyTrend.slice(0, 6).map((monthData, index) => {
            const maxAmount = Math.max(...stats.monthlyTrend.map(m => m.amount));
            const percentage = maxAmount > 0 ? (monthData.amount / maxAmount) * 100 : 0;
            
            return (
              <Box key={index}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">
                    {monthData.month}
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {formatCurrency(monthData.amount)}
                  </Typography>
                </Stack>
                <LinearProgress 
                  variant="determinate" 
                  value={percentage} 
                  sx={{ 
                    height: 8, 
                    borderRadius: 4,
                    bgcolor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      bgcolor: percentage > 0 ? 'primary.main' : 'grey.400',
                      borderRadius: 4,
                    }
                  }}
                />
              </Box>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ 
      p: { xs: 1, sm: 2, md: 3 },
      bgcolor: 'background.default',
      minHeight: '100vh'
    }}>
      {/* Header Section */}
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
                💰 Contributions Management
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Track and manage member contributions • {formatCurrency(stats.total)} collected • {members.length} members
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
                    fetchContributions();
                    fetchMembers();
                  }}
                  disabled={refreshing || membersLoading}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                  }}
                >
                  <Refresh sx={{ 
                    animation: refreshing || membersLoading ? 'spin 1s linear infinite' : 'none',
                    '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } }
                  }} />
                </IconButton>
              </Tooltip>
              
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpenDialog(true)}
                disabled={members.length === 0}
                sx={{
                  bgcolor: members.length === 0 ? 'grey.300' : 'white',
                  color: members.length === 0 ? 'grey.500' : 'primary.main',
                  fontWeight: 600,
                  '&:hover': { 
                    bgcolor: members.length === 0 ? 'grey.300' : 'grey.100',
                    transform: members.length === 0 ? 'none' : 'translateY(-2px)',
                  },
                  transition: 'all 0.3s',
                }}
              >
                {members.length === 0 ? 'Add Members First' : 'Record Contribution'}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Grow>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Contributions"
            value={stats.total}
            change={stats.lastMonth > 0 ? `${((stats.thisMonth - stats.lastMonth) / stats.lastMonth * 100).toFixed(1)}% vs last month` : null}
            icon={<AccountBalance />}
            color="primary"
            trend={stats.thisMonth > stats.lastMonth ? 'up' : 'down'}
            subtitle={`${filteredContributions.length} transactions`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="This Month"
            value={stats.thisMonth}
            icon={<CalendarToday />}
            color="success"
            trend="up"
            subtitle={`${format(new Date(), 'MMMM yyyy')}`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Members"
            value={members.length}
            icon={<People />}
            color="warning"
            subtitle={`${members.filter(m => m.isActive).length} active`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending"
            value={stats.pending}
            icon={<AccessTime />}
            color="error"
            subtitle="Requires action"
          />
        </Grid>
      </Grid>

      {/* Quick Actions Bar */}
      <Zoom in={true} timeout={600}>
        <Card sx={{ 
          mb: 3, 
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: '1px solid',
          borderColor: 'divider',
        }}>
          <CardContent>
            <Stack 
              direction={{ xs: 'column', sm: 'row' }} 
              spacing={2} 
              alignItems="center" 
              justifyContent="space-between"
            >
              <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                <QuickActionButton 
                  icon={<FileDownload />} 
                  label="Export" 
                  onClick={() => setExportDialog(true)}
                  color="success"
                />
                <QuickActionButton 
                  icon={<FilterList />} 
                  label="Advanced Filters" 
                  onClick={() => setFilterDrawerOpen(true)}
                  color="info"
                  variant="outlined"
                />
                <QuickActionButton 
                  icon={<Print />} 
                  label="Print Report" 
                  onClick={() => window.print()}
                  color="warning"
                  variant="outlined"
                />
                <QuickActionButton 
                  icon={<People />} 
                  label="View Members" 
                  onClick={() => navigate('/members')}
                  color="primary"
                  variant="outlined"
                />
              </Stack>
              
              {selectedContributions.length > 0 && (
                <Fade in={selectedContributions.length > 0}>
                  <Alert 
                    severity="info" 
                    sx={{ 
                      borderRadius: 2,
                      '& .MuiAlert-action': { alignItems: 'center' }
                    }}
                    action={
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="body2" color="text.secondary">
                          {selectedContributions.length} selected
                        </Typography>
                        <Button 
                          size="small" 
                          onClick={() => setBulkDialog(true)}
                          variant="outlined"
                        >
                          Bulk Actions
                        </Button>
                        <IconButton 
                          size="small" 
                          onClick={() => setSelectedContributions([])}
                        >
                          <Close fontSize="small" />
                        </IconButton>
                      </Stack>
                    }
                  >
                    <Typography variant="body2">
                      {selectedContributions.length} contribution{selectedContributions.length !== 1 ? 's' : ''} selected
                    </Typography>
                  </Alert>
                </Fade>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Zoom>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column - Table */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
            {/* Search and Filter Bar */}
            <CardContent sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    placeholder="Search contributions..."
                    value={filter.search}
                    onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                    variant="outlined"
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
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={filter.status}
                      onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                      label="Status"
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="completed">Completed</MenuItem>
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="failed">Failed</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Payment Method</InputLabel>
                    <Select
                      value={filter.paymentMethod}
                      onChange={(e) => setFilter({ ...filter, paymentMethod: e.target.value })}
                      label="Payment Method"
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="all">All Methods</MenuItem>
                      <MenuItem value="cash">Cash</MenuItem>
                      <MenuItem value="bank">Bank Transfer</MenuItem>
                      <MenuItem value="card">Card</MenuItem>
                      <MenuItem value="mobile">Mobile Money</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </CardContent>

            {/* Contributions Table */}
            {loading ? renderLoadingState() : 
             filteredContributions.length === 0 ? renderEmptyState() : (
              <>
                <TableContainer>
                  <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                      <TableRow>
                        <TableCell padding="checkbox">
                          <Tooltip title={selectedContributions.length === filteredContributions.length ? 'Deselect all' : 'Select all'}>
                            <Checkbox
                              checked={selectedContributions.length === filteredContributions.length}
                              indeterminate={selectedContributions.length > 0 && selectedContributions.length < filteredContributions.length}
                              onChange={selectAllContributions}
                              sx={{ 
                                color: 'primary.main',
                                '&.Mui-checked': { color: 'primary.main' }
                              }}
                            />
                          </Tooltip>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>MEMBER</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>AMOUNT</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>DATE</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>PAYMENT</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>STATUS</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>ACTIONS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredContributions
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((contribution) => (
                        <TableRow 
                          key={contribution.id} 
                          hover 
                          selected={selectedContributions.includes(contribution.id)}
                          sx={{ 
                            '&:hover': { bgcolor: 'action.hover' },
                            transition: 'all 0.2s',
                            cursor: 'pointer'
                          }}
                          onClick={() => toggleContributionSelection(contribution.id)}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox
                              checked={selectedContributions.includes(contribution.id)}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleContributionSelection(contribution.id);
                              }}
                              sx={{ 
                                color: 'primary.main',
                                '&.Mui-checked': { color: 'primary.main' }
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar sx={{ 
                                bgcolor: getMemberColor(contribution.memberId),
                                width: 40,
                                height: 40,
                                fontWeight: 'bold'
                              }}>
                                {getMemberAvatar(contribution.memberId)}
                              </Avatar>
                              <Box>
                                <Stack direction="row" alignItems="center" spacing={1}>
                                  <Typography variant="subtitle2" fontWeight={600}>
                                    {getMemberName(contribution.memberId)}
                                  </Typography>
                                  {getMemberStatusChip(contribution.memberId)}
                                </Stack>
                                <Typography variant="caption" color="text.secondary">
                                  {contribution.reference || 'No reference'}
                                </Typography>
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Typography variant="h6" fontWeight={700} color="primary">
                              {formatCurrency(contribution.amount || 0)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDate(contribution.date)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {getPaymentMethodChip(contribution.paymentMethod || 'cash')}
                          </TableCell>
                          <TableCell>
                            {getStatusChip(contribution.status || 'completed')}
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Tooltip title="View Details">
                                <IconButton
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedContribution(contribution);
                                    setDetailsDrawerOpen(true);
                                  }}
                                  sx={{ 
                                    bgcolor: 'primary.light', 
                                    color: 'primary.main',
                                    '&:hover': { bgcolor: 'primary.main', color: 'white' }
                                  }}
                                >
                                  <Visibility fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit">
                                <IconButton
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/contributions/${contribution.id}/edit`);
                                  }}
                                  sx={{ 
                                    bgcolor: 'info.light', 
                                    color: 'info.main',
                                    '&:hover': { bgcolor: 'info.main', color: 'white' }
                                  }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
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
                    count={filteredContributions.length}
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
          </Card>
        </Grid>

        {/* Right Column - Insights */}
        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            <TopContributorsCard />
            <MonthlyTrendCard />
            
            {/* Contribution Status Card */}
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  📊 Contribution Status
                </Typography>
                <Stack spacing={2}>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">
                        Completed
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {stats.completed} ({Math.round((stats.completed / filteredContributions.length) * 100 || 0)}%)
                      </Typography>
                    </Stack>
                    <LinearProgress 
                      variant="determinate" 
                      value={(stats.completed / filteredContributions.length) * 100 || 0} 
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        bgcolor: 'grey.200',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: 'success.main',
                          borderRadius: 4,
                        }
                      }}
                    />
                  </Box>
                  
                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">
                        Pending
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {stats.pending} ({Math.round((stats.pending / filteredContributions.length) * 100 || 0)}%)
                      </Typography>
                    </Stack>
                    <LinearProgress 
                      variant="determinate" 
                      value={(stats.pending / filteredContributions.length) * 100 || 0} 
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        bgcolor: 'grey.200',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: 'warning.main',
                          borderRadius: 4,
                        }
                      }}
                    />
                  </Box>
                  
                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">
                        Failed
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {stats.failed} ({Math.round((stats.failed / filteredContributions.length) * 100 || 0)}%)
                      </Typography>
                    </Stack>
                    <LinearProgress 
                      variant="determinate" 
                      value={(stats.failed / filteredContributions.length) * 100 || 0} 
                      sx={{ 
                        height: 8, 
                        borderRadius: 4,
                        bgcolor: 'grey.200',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: 'error.main',
                          borderRadius: 4,
                        }
                      }}
                    />
                  </Box>
                </Stack>
              </CardContent>
            </Card>
            
            {/* Payment Method Distribution */}
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  💳 Payment Methods
                </Typography>
                <Stack spacing={2}>
                  {Object.entries(stats.paymentMethodDistribution).map(([method, count]) => (
                    <Box key={method}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                          {method}
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {count} ({Math.round((count / filteredContributions.length) * 100)}%)
                        </Typography>
                      </Stack>
                      <LinearProgress 
                        variant="determinate" 
                        value={(count / filteredContributions.length) * 100} 
                        sx={{ 
                          height: 8, 
                          borderRadius: 4,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: getPaymentMethodChip(method).props.sx.borderColor,
                            borderRadius: 4,
                          }
                        }}
                      />
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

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
          onClick={() => setOpenDialog(true)}
        >
          <Add />
        </Fab>
      )}

      {/* Dialogs and Modals */}
      <AddContributionDialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          resetNewContribution();
        }}
        newContribution={newContribution}
        setNewContribution={setNewContribution}
        members={members}
        onSave={handleCreateContribution}
        getMemberName={getMemberName}
        getMemberAvatar={getMemberAvatar}
        getMemberColor={getMemberColor}
      />

      <BulkActionDialog
        open={bulkDialog}
        onClose={() => setBulkDialog(false)}
        selectedCount={selectedContributions.length}
        bulkAction={bulkAction}
        onBulkActionChange={setBulkAction}
        onConfirm={handleBulkAction}
      />

      <ExportDialog
        open={exportDialog}
        onClose={() => setExportDialog(false)}
        onExport={exportSelectedContributions}
        selectedCount={selectedContributions.length}
        totalCount={filteredContributions.length}
      />

      {/* Details Drawer */}
      {selectedContribution && (
        <Drawer
          anchor="right"
          open={detailsDrawerOpen}
          onClose={() => setDetailsDrawerOpen(false)}
          PaperProps={{ sx: { width: { xs: '100%', sm: 400 } } }}
        >
          <Box sx={{ p: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
              <Typography variant="h6" fontWeight={700}>
                Contribution Details
              </Typography>
              <IconButton onClick={() => setDetailsDrawerOpen(false)}>
                <Close />
              </IconButton>
            </Stack>
            
            <ContributionDetails 
              contribution={selectedContribution}
              members={members}
              getMemberName={getMemberName}
              getMemberAvatar={getMemberAvatar}
              getMemberColor={getMemberColor}
            />
          </Box>
        </Drawer>
      )}

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 400 }, p: 3 } }}
      >
        <Stack spacing={3}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight={700}>
              Advanced Filters
            </Typography>
            <IconButton onClick={() => setFilterDrawerOpen(false)}>
              <Close />
            </IconButton>
          </Stack>
          
          <FormControl fullWidth>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={filter.sortBy}
              onChange={(e) => setFilter({ ...filter, sortBy: e.target.value })}
              label="Sort By"
            >
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="oldest">Oldest First</MenuItem>
              <MenuItem value="amount_high">Amount (High to Low)</MenuItem>
              <MenuItem value="amount_low">Amount (Low to High)</MenuItem>
              <MenuItem value="member">Member Name</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl fullWidth>
            <InputLabel>Member</InputLabel>
            <Select
              value={filter.memberId}
              onChange={(e) => setFilter({ ...filter, memberId: e.target.value })}
              label="Member"
            >
              <MenuItem value="">All Members</MenuItem>
              {members.map((member) => (
                <MenuItem key={member.id} value={member.id}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar sx={{ 
                      width: 24, 
                      height: 24,
                      bgcolor: getMemberColor(member.id),
                      fontSize: '0.8rem'
                    }}>
                      {getMemberAvatar(member.id)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2">
                        {member.firstName} {member.lastName}
                      </Typography>
                      {member.isLocalRecord && (
                        <Typography variant="caption" color="warning.main">
                          Local
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Date Range
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="From"
                  value={filter.dateRange.start}
                  onChange={(e) => setFilter({ ...filter, dateRange: { ...filter.dateRange, start: e.target.value } })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="To"
                  value={filter.dateRange.end}
                  onChange={(e) => setFilter({ ...filter, dateRange: { ...filter.dateRange, end: e.target.value } })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
          </Box>
          
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Amount Range
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Min Amount"
                  value={filter.minAmount}
                  onChange={(e) => setFilter({ ...filter, minAmount: e.target.value })}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">R</InputAdornment>,
                  }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Max Amount"
                  value={filter.maxAmount}
                  onChange={(e) => setFilter({ ...filter, maxAmount: e.target.value })}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">R</InputAdornment>,
                  }}
                />
              </Grid>
            </Grid>
          </Box>
          
          <Button
            variant="outlined"
            onClick={() => setFilter({
              memberId: '',
              month: '',
              year: new Date().getFullYear(),
              status: 'all',
              sortBy: 'newest',
              search: '',
              dateRange: {
                start: subMonths(new Date(), 3).toISOString().split('T')[0],
                end: new Date().toISOString().split('T')[0],
              },
              paymentMethod: 'all',
              minAmount: '',
              maxAmount: '',
            })}
            fullWidth
          >
            Clear All Filters
          </Button>
          
          <Button
            variant="contained"
            onClick={() => setFilterDrawerOpen(false)}
            fullWidth
          >
            Apply Filters
          </Button>
        </Stack>
      </Drawer>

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

// Dialog Components
const AddContributionDialog = ({
  open,
  onClose,
  newContribution,
  setNewContribution,
  members,
  onSave,
  getMemberName,
  getMemberAvatar,
  getMemberColor
}) => (
  <Dialog
    open={open}
    onClose={onClose}
    maxWidth="sm"
    fullWidth
    PaperProps={{ sx: { borderRadius: 3 } }}
  >
    <DialogTitle sx={{ pt: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Add />
        <Typography variant="h6" component="span" fontWeight={700}>
          Record New Contribution
        </Typography>
      </Box>
    </DialogTitle>
    <DialogContent>
      <Box sx={{ pt: 1 }}>
        <Stack spacing={3}>
          <FormControl fullWidth>
            <InputLabel>Select Member *</InputLabel>
            <Select 
              label="Select Member *"
              value={newContribution.memberId}
              onChange={(e) => setNewContribution({ ...newContribution, memberId: e.target.value })}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value="">Select a member</MenuItem>
              {members.map((member) => (
                <MenuItem key={member.id} value={member.id}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar sx={{ 
                      width: 32, 
                      height: 32,
                      bgcolor: getMemberColor(member.id),
                      fontSize: '0.9rem'
                    }}>
                      {getMemberAvatar(member.id)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2">
                        {member.firstName} {member.lastName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {member.email}
                      </Typography>
                      {member.isLocalRecord && (
                        <Typography variant="caption" color="warning.main">
                          • Local Registration
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            type="number"
            label="Amount *"
            value={newContribution.amount}
            onChange={(e) => setNewContribution({ ...newContribution, amount: e.target.value })}
            InputProps={{
              startAdornment: <InputAdornment position="start">R</InputAdornment>,
              sx: { borderRadius: 2 }
            }}
            required
          />

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Date *"
                value={newContribution.date}
                onChange={(e) => setNewContribution({ ...newContribution, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ borderRadius: 2 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Payment Method</InputLabel>
                <Select
                  value={newContribution.paymentMethod}
                  label="Payment Method"
                  onChange={(e) => setNewContribution({ ...newContribution, paymentMethod: e.target.value })}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="cash">Cash</MenuItem>
                  <MenuItem value="bank">Bank Transfer</MenuItem>
                  <MenuItem value="card">Card</MenuItem>
                  <MenuItem value="mobile">Mobile Money</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={newContribution.status}
              label="Status"
              onChange={(e) => setNewContribution({ ...newContribution, status: e.target.value })}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="failed">Failed</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Reference Number"
            value={newContribution.reference}
            onChange={(e) => setNewContribution({ ...newContribution, reference: e.target.value })}
            placeholder="e.g., INV-001, TX-2024-001"
            helperText="Optional reference for tracking"
            sx={{ borderRadius: 2 }}
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Notes"
            value={newContribution.notes}
            onChange={(e) => setNewContribution({ ...newContribution, notes: e.target.value })}
            placeholder="Add any additional notes here..."
            sx={{ borderRadius: 2 }}
          />
        </Stack>
      </Box>
    </DialogContent>
    <DialogActions sx={{ p: 3, pt: 0 }}>
      <Button 
        onClick={onClose} 
        sx={{ borderRadius: 2 }}
      >
        Cancel
      </Button>
      <Button 
        variant="contained" 
        onClick={onSave}
        startIcon={<Add />}
        disabled={!newContribution.memberId || !newContribution.amount}
        sx={{ 
          borderRadius: 2,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        Save Contribution
      </Button>
    </DialogActions>
  </Dialog>
);

const BulkActionDialog = ({
  open,
  onClose,
  selectedCount,
  bulkAction,
  onBulkActionChange,
  onConfirm
}) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
    <DialogTitle sx={{ pt: 2 }}>
      <Typography variant="h6" component="span" fontWeight={600}>
        Bulk Actions ({selectedCount} contributions)
      </Typography>
    </DialogTitle>
    <DialogContent>
      <Stack spacing={3} sx={{ mt: 2 }}>
        <FormControl fullWidth>
          <InputLabel>Action</InputLabel>
          <Select
            value={bulkAction}
            onChange={(e) => onBulkActionChange(e.target.value)}
            label="Action"
          >
            <MenuItem value="export">Export Selected</MenuItem>
            <MenuItem value="mark_completed">Mark as Completed</MenuItem>
            <MenuItem value="mark_pending">Mark as Pending</MenuItem>
            <MenuItem value="delete">Delete Selected</MenuItem>
          </Select>
        </FormControl>
        
        {bulkAction === 'delete' && (
          <Alert severity="error">
            <Typography variant="body2">
              This will permanently delete {selectedCount} contribution{selectedCount !== 1 ? 's' : ''}. 
              This action cannot be undone.
            </Typography>
          </Alert>
        )}
      </Stack>
    </DialogContent>
    <DialogActions sx={{ p: 3, pt: 0 }}>
      <Button onClick={onClose} sx={{ borderRadius: 2 }}>
        Cancel
      </Button>
      <Button
        onClick={onConfirm}
        variant="contained"
        disabled={!bulkAction}
        color={bulkAction === 'delete' ? 'error' : 'primary'}
        sx={{ borderRadius: 2 }}
      >
        Confirm
      </Button>
    </DialogActions>
  </Dialog>
);

const ExportDialog = ({
  open,
  onClose,
  onExport,
  selectedCount,
  totalCount
}) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
    <DialogTitle sx={{ pt: 2 }}>
      <Typography variant="h6" component="span" fontWeight={600}>
        Export Contributions
      </Typography>
    </DialogTitle>
    <DialogContent>
      <Stack spacing={3} sx={{ mt: 2 }}>
        <Alert severity="info">
          <Typography variant="body2">
            {selectedCount > 0 
              ? `Exporting ${selectedCount} selected contributions`
              : `Exporting all ${totalCount} contributions`
            }
          </Typography>
        </Alert>
        
        <FormControl fullWidth>
          <InputLabel>Export Format</InputLabel>
          <Select defaultValue="json" label="Export Format">
            <MenuItem value="json">JSON</MenuItem>
            <MenuItem value="csv">CSV (Excel)</MenuItem>
            <MenuItem value="pdf">PDF Report</MenuItem>
          </Select>
        </FormControl>
        
        <FormControlLabel
          control={<Checkbox defaultChecked />}
          label="Include member details"
        />
        
        <FormControlLabel
          control={<Checkbox defaultChecked />}
          label="Include financial summary"
        />
      </Stack>
    </DialogContent>
    <DialogActions sx={{ p: 3, pt: 0 }}>
      <Button onClick={onClose} sx={{ borderRadius: 2 }}>
        Cancel
      </Button>
      <Button
        onClick={() => {
          onExport();
          onClose();
        }}
        variant="contained"
        startIcon={<FileDownload />}
        sx={{ borderRadius: 2 }}
      >
        Export
      </Button>
    </DialogActions>
  </Dialog>
);

const ContributionDetails = ({
  contribution,
  members,
  getMemberName,
  getMemberAvatar,
  getMemberColor
}) => {
  const member = members.find(m => m.id === contribution.memberId);
  
  return (
    <Stack spacing={3}>
      {/* Member Info */}
      <Card sx={{ borderRadius: 2 }}>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ 
              width: 60, 
              height: 60,
              bgcolor: getMemberColor(contribution.memberId),
              fontSize: '1.2rem',
              fontWeight: 'bold'
            }}>
              {getMemberAvatar(contribution.memberId)}
            </Avatar>
            <Box>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="h6" fontWeight={700}>
                  {getMemberName(contribution.memberId)}
                </Typography>
                {member?.isLocalRecord && (
                  <Chip
                    label="Local"
                    size="small"
                    color="warning"
                    variant="outlined"
                  />
                )}
              </Stack>
              {member?.email && (
                <Typography variant="body2" color="text.secondary">
                  {member.email}
                </Typography>
              )}
              {member?.phone && (
                <Typography variant="body2" color="text.secondary">
                  {member.phone}
                </Typography>
              )}
              {member?.role && (
                <Chip
                  label={member.role}
                  size="small"
                  variant="outlined"
                  sx={{ mt: 0.5 }}
                />
              )}
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Contribution Details */}
      <Card sx={{ borderRadius: 2 }}>
        <CardContent>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Amount
              </Typography>
              <Typography variant="h5" fontWeight={700} color="primary">
                {new Intl.NumberFormat('en-ZA', {
                  style: 'currency',
                  currency: 'ZAR'
                }).format(contribution.amount || 0)}
              </Typography>
            </Box>
            
            <Divider />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Date
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {format(parseISO(contribution.date || new Date().toISOString()), 'PP')}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Payment Method
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {contribution.paymentMethod || 'Cash'}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Status
              </Typography>
              {(() => {
                const statusConfig = {
                  completed: { label: 'Completed', color: 'success', icon: <CheckCircle fontSize="small" /> },
                  pending: { label: 'Pending', color: 'warning', icon: <Warning fontSize="small" /> },
                  failed: { label: 'Failed', color: 'error', icon: <ErrorIcon fontSize="small" /> },
                };
                const config = statusConfig[contribution.status] || { label: 'Unknown', color: 'default', icon: null };
                return (
                  <Chip
                    icon={config.icon}
                    label={config.label}
                    size="small"
                    sx={{
                      bgcolor: `${config.color}.light`,
                      color: `${config.color}.main`,
                      fontWeight: 600,
                    }}
                  />
                );
              })()}
            </Box>
            
            {contribution.reference && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Reference
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {contribution.reference}
                </Typography>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Notes */}
      {contribution.notes && (
        <Card sx={{ borderRadius: 2 }}>
          <CardContent>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Notes
            </Typography>
            <Typography variant="body2">
              {contribution.notes}
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          fullWidth
          startIcon={<Edit />}
          onClick={() => {/* Navigate to edit */}}
        >
          Edit
        </Button>
        <Button
          variant="outlined"
          fullWidth
          startIcon={<Receipt />}
        >
          Receipt
        </Button>
      </Stack>
    </Stack>
  );
};

export default Contributions;