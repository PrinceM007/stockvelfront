/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
  LinearProgress,
  Rating,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Badge,
  Autocomplete,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Drawer,
  Radio,
  RadioGroup,
  FormLabel,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Pagination,
  Skeleton,
  Input,
} from '@mui/material';
import {
  AdminPanelSettings,
  Settings,
  People,
  CreditCard,
  Receipt,
  Notifications,
  Schedule,
  Email,
  WhatsApp,
  Sms,
  Send,
  Save,
  Delete,
  Edit,
  Add,
  Refresh,
  Search,
  FilterList,
  MoreVert,
  Visibility,
  CheckCircle,
  Error as ErrorIcon,
  Warning,
  Info,
  Download,
  Upload,
  Security,
  Group,
  Groups,
  GroupAdd,
  Store,
  AttachMoney,
  Payment,
  AccountBalance,
  TrendingUp,
  TrendingDown,
  Dashboard as DashboardIcon,
  CalendarToday,
  NotificationsActive,
  Message,
  CloudUpload,
  CloudDownload,
  VerifiedUser,
  ContentCopy,
  MarkEmailRead,
  Phone,
  Cloud,
  Backup,
  Restore,
  Lock,
  LockOpen,
  NotificationsOff,
  ShoppingCart,
  Inventory,
  Category,
  PriceChange,
  MonetizationOn,
  AccountCircle,
  LocalOffer,
  ScheduleSend,
  AccessTime,
  Euro,
  Percent,
  Numbers,
  Calculate,
  Ballot,
  Paid,
  RequestQuote,
  AccountBalanceWallet,
  Savings,
  Redeem,
  CardGiftcard,
  WorkspacePremium,
  Diamond,
  EmojiEvents,
  VolunteerActivism,
  Handshake,
  Diversity3,
  CoPresent,
  ConnectWithoutContact,
  Hub,
  Link,
  AddLink,
  InsertLink,
  LinkOff,
  Share,
  PersonAdd,
  PersonRemove,
  HowToReg,
  Cancel,
  Pending,
  DoneAll,
  PendingActions,
  AvTimer,
  Timeline,
  TrendingFlat,
  CompareArrows,
  SwapHoriz,
  SwapVert,
  Autorenew,
  Sync,
  SyncAlt,
  Loop,
  Cached,
  RestartAlt,
  Replay,
  RotateRight,
  RotateLeft,
  History,
  HistoryToggleOff,
  Update,
  UpdateDisabled,
  PlayCircle,
  PauseCircle,
  StopCircle,
  PlayArrow,
  Pause,
  Stop,
  FastForward,
  FastRewind,
  SkipNext,
  SkipPrevious,
  Shuffle,
  Repeat,
  RepeatOne,
  ShuffleOn,
  Analytics,
  Insights,
  Assessment,
  PieChart,
  BarChart,
  GridView,
  List as ListIcon,
  ViewModule,
  Sort,
  ArrowUpward,
  ArrowDownward,
  DragIndicator,
  DragHandle,
  VisibilityOff,
  Bookmark,
  BookmarkBorder,
  Star,
  StarBorder,
  StarHalf,
  ThumbUp,
  ThumbUpAlt,
  ThumbDown,
  ThumbDownAlt,
  Favorite,
  FavoriteBorder,
  Grade,
  RateReview,
  Reviews,
} from '@mui/icons-material';
import { format, addDays, isBefore, addMonths, differenceInDays, parseISO, isValid } from 'date-fns';

// Import services
import { membersService } from '../services/members.service';
import { loansService } from '../services/loans.service';
import { contributionsService } from '../services/contributions.service';
import { notificationsService } from '../services/notifications.service';

// Helper functions
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount || 0);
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

const formatRelativeDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return format(date, 'PP');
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

// Custom hook for debouncing
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  
  return debouncedValue;
};

// Main Admin Component
const Admin = () => {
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
  const [systemStats, setSystemStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    pendingContributions: 0,
    activeLoans: 0,
    overdueLoans: 0,
    totalRevenue: 0,
    outstandingBalance: 0,
    currentMonthRevenue: 0,
  });

  // Admin Configuration State
  const [adminConfig, setAdminConfig] = useState({
    // System Settings
    systemName: 'Stokvel Pro',
    systemCurrency: 'ZAR',
    timezone: 'Africa/Johannesburg',
    dateFormat: 'DD/MM/YYYY',
    
    // Member Settings
    allowSelfRegistration: true,
    requireEmailVerification: true,
    requirePhoneVerification: false,
    minMemberAge: 18,
    maxMemberAge: 100,
    defaultMemberRole: 'member',
    
    // Financial Settings
    currencySymbol: 'R',
    decimalPlaces: 2,
    minContributionAmount: 50,
    maxContributionAmount: 10000,
    contributionDeadlineDay: 5,
    lateContributionFee: 50,
    lateContributionGracePeriod: 3,
    
    // Loan Settings
    allowLoans: true,
    minLoanAmount: 1000,
    maxLoanAmount: 100000,
    defaultInterestRate: 10,
    maxLoanTerm: 36,
    loanProcessingFee: 2.5,
    requireLoanGuarantors: true,
    minGuarantors: 2,
    maxGuarantors: 5,
    
    // Product Settings
    allowProductCreation: true,
    maxProductsPerMember: 5,
    minProductTargetAmount: 1000,
    maxProductTargetAmount: 1000000,
    productCreationFee: 100,
    productAdminFee: 5,
    
    // Notification Settings
    enableEmailNotifications: true,
    enableSMSNotifications: true,
    enablePushNotifications: false,
    sendWelcomeEmail: true,
    sendContributionReminders: true,
    reminderDaysBefore: 3,
    sendLoanDueReminders: true,
    
    // Security Settings
    requireStrongPasswords: true,
    minPasswordLength: 8,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    enableTwoFactorAuth: false,
    allowPasswordReset: true,
    
    // Backup Settings
    autoBackup: true,
    backupFrequency: 'daily',
    backupTime: '02:00',
    keepBackupsFor: 30,
    compressBackups: true,
    
    // UI Settings
    themeMode: 'light',
    primaryColor: '#1976d2',
    secondaryColor: '#dc004e',
    showDashboardCharts: true,
    showRecentActivity: true,
    enableAnimations: true,
  });

  // STOKVEL PRODUCTS STATE - Enhanced
  const [stokvelProducts, setStokvelProducts] = useState([]);
  const [productMemberships, setProductMemberships] = useState([]);
  const [openCreateProductDialog, setOpenCreateProductDialog] = useState(false);
  const [openEditProductDialog, setOpenEditProductDialog] = useState(false);
  const [openJoinProductDialog, setOpenJoinProductDialog] = useState(false);
  const [openProductAnalytics, setOpenProductAnalytics] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [productFilter, setProductFilter] = useState({
    status: 'all',
    category: 'all',
    riskLevel: 'all',
    search: '',
  });

  // New product form - Enhanced
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category: 'electronics',
    totalAmount: 10000,
    targetMembers: 10,
    durationMonths: 12,
    minimumContribution: 100,
    maximumContribution: 1000,
    interestRate: 5,
    riskLevel: 'medium',
    requirements: '',
    tags: [],
    features: ['Monthly contributions', 'Regular updates', 'Performance tracking'],
    paymentMethods: ['bank', 'cash', 'debit'],
    autoRenew: true,
    earlyWithdrawalFee: 10,
    adminFee: 2,
    isFeatured: false,
  });

  // Join product form
  const [joinProductForm, setJoinProductForm] = useState({
    memberId: '',
    productId: '',
    monthlyContribution: 500,
    paymentMethod: 'bank',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    termsAccepted: false,
    autoDebit: true,
  });

  // UI States
  const [openSendNotificationDialog, setOpenSendNotificationDialog] = useState(false);
  const [openConfigDialog, setOpenConfigDialog] = useState(false);
  const [openBackupDialog, setOpenBackupDialog] = useState(false);
  const [openImportDialog, setOpenImportDialog] = useState(false);
  const [filter, setFilter] = useState({
    search: '',
    status: 'all',
    role: 'all',
  });
  
  // Debounced search to prevent excessive filtering
  const debouncedSearch = useDebounce(filter.search, 300);
  const [filteredMembers, setFilteredMembers] = useState([]);

  // Notification states
  const [notificationForm, setNotificationForm] = useState({
    type: 'email',
    to: '',
    subject: '',
    message: '',
    sendToAll: false,
  });

  // Backup states
  const [backupForm, setBackupForm] = useState({
    includeMembers: true,
    includeContributions: true,
    includeLoans: true,
    includeProducts: true,
    includeConfig: true,
    password: '',
  });

  // Import states
  const [importFile, setImportFile] = useState(null);
  const [importData, setImportData] = useState(null);

  // Effects - FIXED: Only fetch data once on mount
  useEffect(() => {
    fetchAllData();
    loadStokvelProducts();
    loadAdminConfig();
  }, []);

  // Effect for filtering members - FIXED: Use debounced search
  useEffect(() => {
    applyMemberFilters();
  }, [members, filter.status, filter.role, debouncedSearch]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  // Load admin configuration
  const loadAdminConfig = () => {
    try {
      const savedConfig = localStorage.getItem('admin_config');
      if (savedConfig) {
        setAdminConfig(JSON.parse(savedConfig));
      }
    } catch (error) {
      console.error('Error loading admin config:', error);
    }
  };

  // Save admin configuration
  const saveAdminConfig = (config) => {
    setAdminConfig(config);
    localStorage.setItem('admin_config', JSON.stringify(config));
  };

  // STOKVEL PRODUCTS FUNCTIONS - FIXED: No data fetching in form handlers
  const loadStokvelProducts = () => {
    try {
      const savedProducts = localStorage.getItem('stokvel_products');
      const savedMemberships = localStorage.getItem('stokvel_product_memberships');
      
      if (savedProducts) {
        setStokvelProducts(JSON.parse(savedProducts));
      }
      
      if (savedMemberships) {
        setProductMemberships(JSON.parse(savedMemberships));
      }
    } catch (error) {
      console.error('Error loading stokvel products:', error);
    }
  };

  const saveStokvelProducts = (products) => {
    setStokvelProducts(products);
    localStorage.setItem('stokvel_products', JSON.stringify(products));
  };

  const saveProductMemberships = (memberships) => {
    setProductMemberships(memberships);
    localStorage.setItem('stokvel_product_memberships', JSON.stringify(memberships));
  };

  // FIXED: Product form handlers that don't trigger data fetching
  const handleProductFormChange = (field, value) => {
    setProductForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleJoinFormChange = (field, value) => {
    setJoinProductForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNotificationFormChange = (field, value) => {
    setNotificationForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleConfigChange = (field, value) => {
    setAdminConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFilterChange = (field, value) => {
    setFilter(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleProductFilterChange = (field, value) => {
    setProductFilter(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const createStokvelProduct = () => {
    try {
      const newProduct = {
        id: `product_${Date.now()}`,
        ...productForm,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'active',
        currentMembers: 0,
        collectedAmount: 0,
        progress: 0,
        adminId: 'admin',
        performance: {
          totalContributions: 0,
          monthlyGrowth: 0,
          completionRate: 0,
          memberRetention: 100,
        },
      };
      
      const updatedProducts = [...stokvelProducts, newProduct];
      saveStokvelProducts(updatedProducts);
      
      showSnackbar('Stokvel product created successfully!', 'success');
      setOpenCreateProductDialog(false);
      
      // Reset form WITHOUT triggering data fetch
      setProductForm({
        name: '',
        description: '',
        category: 'electronics',
        totalAmount: 10000,
        targetMembers: 10,
        durationMonths: 12,
        minimumContribution: 100,
        maximumContribution: 1000,
        interestRate: 5,
        riskLevel: 'medium',
        requirements: '',
        tags: [],
        features: ['Monthly contributions', 'Regular updates', 'Performance tracking'],
        paymentMethods: ['bank', 'cash', 'debit'],
        autoRenew: true,
        earlyWithdrawalFee: 10,
        adminFee: 2,
        isFeatured: false,
      });
      
    } catch (error) {
      console.error('Error creating stokvel product:', error);
      showSnackbar('Failed to create product', 'error');
    }
  };

  const updateStokvelProduct = () => {
    try {
      const updatedProducts = stokvelProducts.map(p =>
        p.id === selectedProduct.id
          ? {
              ...p,
              ...productForm,
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      
      saveStokvelProducts(updatedProducts);
      showSnackbar('Product updated successfully!', 'success');
      setOpenEditProductDialog(false);
      setSelectedProduct(null);
      
    } catch (error) {
      console.error('Error updating stokvel product:', error);
      showSnackbar('Failed to update product', 'error');
    }
  };

  const deleteStokvelProduct = (productId) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        const updatedProducts = stokvelProducts.filter(p => p.id !== productId);
        const updatedMemberships = productMemberships.filter(pm => pm.productId !== productId);
        
        saveStokvelProducts(updatedProducts);
        saveProductMemberships(updatedMemberships);
        showSnackbar('Product deleted successfully!', 'success');
      } catch (error) {
        console.error('Error deleting product:', error);
        showSnackbar('Failed to delete product', 'error');
      }
    }
  };

  const joinStokvelProduct = () => {
    try {
      const member = members.find(m => m.id === joinProductForm.memberId);
      const product = stokvelProducts.find(p => p.id === joinProductForm.productId);
      
      if (!member || !product) {
        showSnackbar('Invalid member or product', 'error');
        return;
      }
      
      // Check if member can afford the contribution
      if (joinProductForm.monthlyContribution < product.minimumContribution) {
        showSnackbar(`Minimum contribution is ${formatCurrency(product.minimumContribution)}`, 'error');
        return;
      }
      
      if (joinProductForm.monthlyContribution > product.maximumContribution) {
        showSnackbar(`Maximum contribution is ${formatCurrency(product.maximumContribution)}`, 'error');
        return;
      }
      
      // Check if product has space
      if (product.currentMembers >= product.targetMembers) {
        showSnackbar('This product is already full', 'error');
        return;
      }
      
      const newMembership = {
        id: `membership_${Date.now()}`,
        productId: joinProductForm.productId,
        memberId: joinProductForm.memberId,
        monthlyContribution: joinProductForm.monthlyContribution,
        totalContributed: 0,
        joinedAt: new Date().toISOString(),
        status: 'active',
        paymentMethod: joinProductForm.paymentMethod,
        termsAccepted: joinProductForm.termsAccepted,
        autoDebit: joinProductForm.autoDebit,
        startDate: joinProductForm.startDate,
        memberName: `${member.firstName} ${member.lastName}`,
        productName: product.name,
        nextPaymentDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
      };
      
      // Update product membership
      const updatedMemberships = [...productMemberships, newMembership];
      saveProductMemberships(updatedMemberships);
      
      // Update product stats
      const updatedProducts = stokvelProducts.map(p => {
        if (p.id === joinProductForm.productId) {
          const newMembers = p.currentMembers + 1;
          const newCollected = p.collectedAmount + joinProductForm.monthlyContribution;
          const newProgress = (newCollected / p.totalAmount) * 100;
          
          return {
            ...p,
            currentMembers: newMembers,
            collectedAmount: newCollected,
            progress: Math.min(newProgress, 100),
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      
      saveStokvelProducts(updatedProducts);
      
      showSnackbar(`${member.firstName} joined ${product.name} successfully!`, 'success');
      setOpenJoinProductDialog(false);
      
      // Reset join form
      setJoinProductForm({
        memberId: '',
        productId: '',
        monthlyContribution: 500,
        paymentMethod: 'bank',
        startDate: format(new Date(), 'yyyy-MM-dd'),
        termsAccepted: false,
        autoDebit: true,
      });
      
    } catch (error) {
      console.error('Error joining stokvel product:', error);
      showSnackbar('Failed to join product', 'error');
    }
  };

  const calculateProductStats = useMemo(() => {
    const productsArray = Array.isArray(stokvelProducts) ? stokvelProducts : [];
    const membershipsArray = Array.isArray(productMemberships) ? productMemberships : [];
    
    const activeProducts = productsArray.filter(p => p.status === 'active').length;
    const completedProducts = productsArray.filter(p => p.progress >= 100).length;
    const featuredProducts = productsArray.filter(p => p.isFeatured).length;
    const totalTargetAmount = productsArray.reduce((sum, p) => sum + (p.totalAmount || 0), 0);
    const totalCollected = productsArray.reduce((sum, p) => sum + (p.collectedAmount || 0), 0);
    const totalParticipants = membershipsArray.length;
    const averageContribution = totalParticipants > 0 
      ? totalCollected / totalParticipants 
      : 0;
    
    // Calculate growth
    const lastMonthDate = addMonths(new Date(), -1);
    const lastMonthMemberships = membershipsArray.filter(m => 
      new Date(m.joinedAt) >= lastMonthDate
    ).length;
    const growthRate = totalParticipants > 0 
      ? ((lastMonthMemberships / totalParticipants) * 100).toFixed(1)
      : 0;
    
    return {
      activeProducts,
      completedProducts,
      featuredProducts,
      totalTargetAmount,
      totalCollected,
      totalParticipants,
      averageContribution,
      growthRate,
      overallProgress: totalTargetAmount > 0 ? (totalCollected / totalTargetAmount) * 100 : 0,
    };
  }, [stokvelProducts, productMemberships]);

  // FIXED: Fetch all data function - only called manually or on mount
  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch members from API with error handling
      try {
        const membersResponse = await membersService.getMembers({
          page: 1,
          pageSize: 1000,
          search: '',
        });
        
        let membersArray = safeArray(membersResponse);
        
        // Load local registrations safely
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
        // Try to load from local storage as fallback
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
        showSnackbar('Using local member data', 'info');
      }

      // Fetch loans with error handling
      try {
        const loansData = await loansService.getLoans({});
        const loansArray = safeArray(loansData);
        setLoans(loansArray);
      } catch (error) {
        console.error('Error fetching loans:', error);
        setLoans([]);
      }

      // Fetch contributions with error handling
      try {
        const contributionsData = await contributionsService.getContributions({});
        const contributionsArray = safeArray(contributionsData);
        setContributions(contributionsArray);
      } catch (error) {
        console.error('Error fetching contributions:', error);
        setContributions([]);
      }

      // Calculate statistics
      calculateStatistics();

    } catch (err) {
      console.error('Fetch admin data error:', err);
      showSnackbar('Failed to load admin data. Using local storage.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    // Ensure members is an array
    const membersArray = Array.isArray(members) ? members : [];
    const loansArray = Array.isArray(loans) ? loans : [];
    const contributionsArray = Array.isArray(contributions) ? contributions : [];
    
    const activeMembers = membersArray.filter(m => m.isActive !== false).length;
    
    const activeLoans = loansArray.filter(l => {
      const status = (l.status || '').toLowerCase();
      return status === 'active' || status === 'approved';
    });
    
    const overdueLoans = activeLoans.filter(loan => {
      try {
        if (!loan.startDateUtc) return false;
        const dueDate = addDays(new Date(loan.startDateUtc), 30);
        return isBefore(dueDate, new Date());
      } catch {
        return false;
      }
    });

    const totalContributions = contributionsArray.reduce((sum, c) => sum + (c.amount || 0), 0);
    
    const currentMonth = format(new Date(), 'yyyy-MM');
    const currentMonthContributions = contributionsArray
      .filter(c => {
        try {
          if (!c.date) return false;
          const date = new Date(c.date);
          return format(date, 'yyyy-MM') === currentMonth;
        } catch {
          return false;
        }
      })
      .reduce((sum, c) => sum + (c.amount || 0), 0);

    // Calculate pending contributions
    const membersWithContributions = new Set();
    contributionsArray.forEach(c => {
      if (c.memberId) membersWithContributions.add(c.memberId);
    });
    
    const pendingContributions = membersArray.filter(m => 
      m.isActive !== false && !membersWithContributions.has(m.id)
    ).length;

    // Get stokvel product stats
    const productStats = calculateProductStats;

    setSystemStats({
      totalMembers: membersArray.length,
      activeMembers,
      pendingContributions,
      activeLoans: activeLoans.length,
      overdueLoans: overdueLoans.length,
      totalRevenue: totalContributions,
      outstandingBalance: 0,
      currentMonthRevenue: currentMonthContributions,
      ...productStats,
    });
  };

  // FIXED: Filter function - only runs when dependencies change
  const applyMemberFilters = useCallback(() => {
    const membersArray = Array.isArray(members) ? members : [];
    let filtered = [...membersArray];
    
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      filtered = filtered.filter(member => {
        const fullName = `${member.firstName || ''} ${member.lastName || ''}`.toLowerCase();
        const email = (member.email || '').toLowerCase();
        const phone = (member.phone || '').toLowerCase();
        
        return fullName.includes(searchLower) || 
               email.includes(searchLower) || 
               phone.includes(searchLower);
      });
    }
    
    if (filter.status !== 'all') {
      filtered = filtered.filter(member => {
        if (filter.status === 'active') return member.isActive !== false;
        if (filter.status === 'inactive') return member.isActive === false;
        return true;
      });
    }
    
    if (filter.role !== 'all') {
      filtered = filtered.filter(member => member.role === filter.role);
    }
    
    setFilteredMembers(filtered);
  }, [members, filter.status, filter.role, debouncedSearch]);

  // Filter products
  const filteredProducts = useMemo(() => {
    const productsArray = Array.isArray(stokvelProducts) ? stokvelProducts : [];
    
    return productsArray.filter(product => {
      if (productFilter.status !== 'all' && product.status !== productFilter.status) return false;
      if (productFilter.category !== 'all' && product.category !== productFilter.category) return false;
      if (productFilter.riskLevel !== 'all' && product.riskLevel !== productFilter.riskLevel) return false;
      if (productFilter.search && !product.name.toLowerCase().includes(productFilter.search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [stokvelProducts, productFilter]);

  const handleSendNotification = async () => {
    try {
      setLoading(true);

      const membersArray = Array.isArray(members) ? members : [];
      const activeMembers = membersArray.filter(m => m.isActive !== false);

      if (notificationForm.sendToAll) {
        // Send to all active members
        if (notificationForm.type === 'email') {
          const promises = activeMembers
            .filter(member => member.email)
            .map(member =>
              notificationsService.sendEmail({
                to: member.email,
                subject: notificationForm.subject || 'Admin Notification',
                htmlBody: notificationForm.message,
                plainTextBody: notificationForm.message.replace(/<[^>]*>/g, ''),
              }).catch(err => {
                console.error(`Failed to send email to ${member.email}:`, err);
                return null;
              })
            );
          
          await Promise.all(promises);
          showSnackbar(`Email notifications sent to ${activeMembers.length} members`, 'success');
          
        } else if (notificationForm.type === 'sms') {
          const promises = activeMembers
            .filter(member => member.phone)
            .map(member =>
              notificationsService.sendSMS({
                to: member.phone,
                message: notificationForm.message,
              }).catch(err => {
                console.error(`Failed to send SMS to ${member.phone}:`, err);
                return null;
              })
            );
          
          await Promise.all(promises);
          showSnackbar(`SMS notifications sent to ${activeMembers.length} members`, 'success');
        }
      } else {
        // Send to specific recipient
        if (notificationForm.type === 'email') {
          await notificationsService.sendEmail({
            to: notificationForm.to,
            subject: notificationForm.subject,
            htmlBody: notificationForm.message,
            plainTextBody: notificationForm.message.replace(/<[^>]*>/g, ''),
          });
          showSnackbar('Email sent successfully', 'success');
          
        } else if (notificationForm.type === 'sms') {
          await notificationsService.sendSMS({
            to: notificationForm.to,
            message: notificationForm.message,
          });
          showSnackbar('SMS sent successfully', 'success');
        }
      }

      setOpenSendNotificationDialog(false);
      setNotificationForm({
        type: 'email',
        to: '',
        subject: '',
        message: '',
        sendToAll: false,
      });

    } catch (error) {
      console.error('Send notification error:', error);
      showSnackbar('Failed to send notification', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async (type) => {
    try {
      let data;
      let filename;
      
      switch(type) {
        case 'members':
          data = Array.isArray(members) ? members : [];
          filename = `members-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
        case 'contributions':
          data = Array.isArray(contributions) ? contributions : [];
          filename = `contributions-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
        case 'loans':
          data = Array.isArray(loans) ? loans : [];
          filename = `loans-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
        case 'products':
          data = Array.isArray(stokvelProducts) ? stokvelProducts : [];
          filename = `stokvel-products-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
        case 'memberships':
          data = Array.isArray(productMemberships) ? productMemberships : [];
          filename = `product-memberships-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
        case 'config':
          data = adminConfig;
          filename = `admin-config-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
          break;
        case 'full-backup':
          data = {
            timestamp: new Date().toISOString(),
            version: '1.0',
            systemName: adminConfig.systemName,
            members: Array.isArray(members) ? members : [],
            contributions: Array.isArray(contributions) ? contributions : [],
            loans: Array.isArray(loans) ? loans : [],
            stokvelProducts: Array.isArray(stokvelProducts) ? stokvelProducts : [],
            productMemberships: Array.isArray(productMemberships) ? productMemberships : [],
            adminConfig: adminConfig,
          };
          filename = `stokvel-full-backup-${format(new Date(), 'yyyy-MM-dd-HH-mm')}.json`;
          break;
        default:
          return;
      }
      
      const dataStr = JSON.stringify(data, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', filename);
      document.body.appendChild(linkElement);
      linkElement.click();
      document.body.removeChild(linkElement);
      
      showSnackbar(`${type} exported successfully`, 'success');
    } catch (error) {
      console.error('Export error:', error);
      showSnackbar('Failed to export data', 'error');
    }
  };

  const handleImportData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        setImportData(data);
        setImportFile(file);
        
        // Show import preview dialog
        showSnackbar('File loaded successfully. Review data before importing.', 'info');
      } catch (error) {
        console.error('Error parsing import file:', error);
        showSnackbar('Invalid file format. Please upload a valid JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const executeImport = () => {
    try {
      if (!importData) {
        showSnackbar('No data to import', 'error');
        return;
      }
      
      // Import based on data structure
      if (importData.members && Array.isArray(importData.members)) {
        // Merge with existing members
        const existingMemberIds = new Set(members.map(m => m.id));
        const newMembers = importData.members.filter(m => !existingMemberIds.has(m.id));
        setMembers(prev => [...prev, ...newMembers]);
      }
      
      if (importData.contributions && Array.isArray(importData.contributions)) {
        // Merge with existing contributions
        const existingContributionIds = new Set(contributions.map(c => c.id));
        const newContributions = importData.contributions.filter(c => !existingContributionIds.has(c.id));
        setContributions(prev => [...prev, ...newContributions]);
      }
      
      if (importData.loans && Array.isArray(importData.loans)) {
        // Merge with existing loans
        const existingLoanIds = new Set(loans.map(l => l.id));
        const newLoans = importData.loans.filter(l => !existingLoanIds.has(l.id));
        setLoans(prev => [...prev, ...newLoans]);
      }
      
      if (importData.stokvelProducts && Array.isArray(importData.stokvelProducts)) {
        // Merge with existing products
        const existingProductIds = new Set(stokvelProducts.map(p => p.id));
        const newProducts = importData.stokvelProducts.filter(p => !existingProductIds.has(p.id));
        setStokvelProducts(prev => [...prev, ...newProducts]);
        saveStokvelProducts([...stokvelProducts, ...newProducts]);
      }
      
      if (importData.productMemberships && Array.isArray(importData.productMemberships)) {
        // Merge with existing memberships
        const existingMembershipIds = new Set(productMemberships.map(pm => pm.id));
        const newMemberships = importData.productMemberships.filter(pm => !existingMembershipIds.has(pm.id));
        setProductMemberships(prev => [...prev, ...newMemberships]);
        saveProductMemberships([...productMemberships, ...newMemberships]);
      }
      
      if (importData.adminConfig) {
        // Update admin config
        saveAdminConfig({ ...adminConfig, ...importData.adminConfig });
      }
      
      showSnackbar('Data imported successfully!', 'success');
      setOpenImportDialog(false);
      setImportFile(null);
      setImportData(null);
      
      // Refresh data
      calculateStatistics();
      
    } catch (error) {
      console.error('Import error:', error);
      showSnackbar('Failed to import data', 'error');
    }
  };

  const handleBackupNow = () => {
    try {
      const backupData = {
        timestamp: new Date().toISOString(),
        version: '1.0',
        systemName: adminConfig.systemName,
        members: backupForm.includeMembers ? (Array.isArray(members) ? members : []) : [],
        contributions: backupForm.includeContributions ? (Array.isArray(contributions) ? contributions : []) : [],
        loans: backupForm.includeLoans ? (Array.isArray(loans) ? loans : []) : [],
        stokvelProducts: backupForm.includeProducts ? (Array.isArray(stokvelProducts) ? stokvelProducts : []) : [],
        productMemberships: backupForm.includeProducts ? (Array.isArray(productMemberships) ? productMemberships : []) : [],
        adminConfig: backupForm.includeConfig ? adminConfig : {},
      };
      
      const dataStr = JSON.stringify(backupData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', `stokvel-backup-${format(new Date(), 'yyyy-MM-dd-HH-mm')}.json`);
      document.body.appendChild(linkElement);
      linkElement.click();
      document.body.removeChild(linkElement);
      
      showSnackbar('Backup created successfully!', 'success');
      setOpenBackupDialog(false);
    } catch (error) {
      console.error('Backup error:', error);
      showSnackbar('Failed to create backup', 'error');
    }
  };

  // FIXED: Refresh button handler
  const handleRefresh = () => {
    setRefreshing(true);
    fetchAllData().finally(() => setRefreshing(false));
  };

  // Enhanced StatCard Component
  const StatCard = ({ title, value, icon, color, subtitle, trend, onClick }) => (
    <Grow in={true} timeout={500}>
      <Card 
        onClick={onClick}
        sx={{ 
          height: '100%',
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          transition: 'all 0.3s',
          border: '1px solid',
          borderColor: 'divider',
          cursor: onClick ? 'pointer' : 'default',
          background: `linear-gradient(135deg, ${theme.palette[color].light}15 0%, ${theme.palette[color].light}05 100%)`,
          '&:hover': {
            transform: onClick ? 'translateY(-4px)' : 'none',
            boxShadow: onClick ? '0 8px 30px rgba(0,0,0,0.12)' : '0 4px 20px rgba(0,0,0,0.08)',
            borderColor: onClick ? `${color}.main` : 'divider',
          }
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Box sx={{ flex: 1 }}>
              <Typography variant="h3" fontWeight={800} gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                {typeof value === 'number' && value >= 1000 ? 
                  formatCurrency(value) : value}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                  {subtitle}
                </Typography>
              )}
              {trend && (
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 1 }}>
                  {trend > 0 ? (
                    <TrendingUp sx={{ fontSize: 14, color: 'success.main' }} />
                  ) : (
                    <TrendingDown sx={{ fontSize: 14, color: 'error.main' }} />
                  )}
                  <Typography variant="caption" color={trend > 0 ? 'success.main' : 'error.main'}>
                    {Math.abs(trend)}% this month
                  </Typography>
                </Stack>
              )}
            </Box>
            <Avatar sx={{ 
              bgcolor: `${color}.light`, 
              color: `${color}.main`,
              width: { xs: 48, sm: 56 },
              height: { xs: 48, sm: 56 },
              boxShadow: `0 4px 12px ${theme.palette[color].light}40`,
            }}>
              {icon}
            </Avatar>
          </Stack>
        </CardContent>
      </Card>
    </Grow>
  );

  // Enhanced Product Card Component
  const StokvelProductCard = ({ product }) => {
    const memberships = productMemberships.filter(pm => pm.productId === product.id);
    const riskColors = {
      low: 'success',
      medium: 'warning',
      high: 'error',
    };

    return (
      <Grow in={true} timeout={500}>
        <Card sx={{ 
          borderRadius: 3,
          boxShadow: product.isFeatured ? '0 8px 32px rgba(255,193,7,0.15)' : '0 4px 20px rgba(0,0,0,0.08)',
          transition: 'all 0.3s',
          border: '1px solid',
          borderColor: product.isFeatured ? 'warning.light' : 'divider',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'visible',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: product.isFeatured 
              ? '0 12px 40px rgba(255,193,7,0.2)' 
              : '0 8px 30px rgba(0,0,0,0.12)',
          }
        }}>
          {product.isFeatured && (
            <Chip
              label="Featured"
              color="warning"
              size="small"
              sx={{
                position: 'absolute',
                top: -10,
                right: 16,
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(255,193,7,0.3)',
              }}
            />
          )}
          
          <CardContent sx={{ flexGrow: 1, pt: product.isFeatured ? 3 : 2 }}>
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {product.name}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip 
                      label={product.category} 
                      size="small" 
                      sx={{ mb: 1 }}
                    />
                    <Chip 
                      label={product.riskLevel}
                      size="small"
                      color={riskColors[product.riskLevel] || 'default'}
                      variant="outlined"
                    />
                  </Stack>
                </Box>
                <Chip 
                  label={product.status} 
                  color={product.status === 'active' ? 'success' : 'default'}
                  size="small"
                  icon={product.status === 'active' ? <CheckCircle fontSize="small" /> : null}
                />
              </Stack>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
                {product.description}
              </Typography>
              
              {/* Progress Section */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Progress • {product.progress?.toFixed(1)}%
                  </Typography>
                  <Typography variant="caption" fontWeight={600}>
                    {formatCurrency(product.collectedAmount)} / {formatCurrency(product.totalAmount)}
                  </Typography>
                </Stack>
                <LinearProgress 
                  variant="determinate" 
                  value={product.progress || 0}
                  sx={{ 
                    height: 8, 
                    borderRadius: 4,
                    bgcolor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 4,
                      background: product.progress >= 100 
                        ? 'linear-gradient(90deg, #43a047 0%, #2e7d32 100%)'
                        : 'linear-gradient(90deg, #2196f3 0%, #1976d2 100%)',
                    }
                  }}
                />
              </Box>
              
              {/* Stats Grid */}
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Members
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color="primary">
                      {product.currentMembers}/{product.targetMembers}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Duration
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {product.durationMonths} mo
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Interest
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color="success.main">
                      {product.interestRate}%
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Admin Fee
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {product.adminFee}%
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
              
              {/* Contribution Range */}
              <Box>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Contribution Range (Monthly)
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                  <Chip 
                    label={`Min: ${formatCurrency(product.minimumContribution)}`}
                    size="small"
                    variant="outlined"
                  />
                  <Typography variant="caption" color="text.secondary">→</Typography>
                  <Chip 
                    label={`Max: ${formatCurrency(product.maximumContribution)}`}
                    size="small"
                    variant="outlined"
                  />
                </Stack>
              </Box>
              
              {/* Features */}
              {product.features && product.features.length > 0 && (
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                    Features
                  </Typography>
                  <Stack direction="row" spacing={0.5} flexWrap="wrap">
                    {product.features.slice(0, 3).map((feature, index) => (
                      <Chip
                        key={index}
                        label={feature}
                        size="small"
                        sx={{ mb: 0.5, mr: 0.5 }}
                      />
                    ))}
                    {product.features.length > 3 && (
                      <Chip
                        label={`+${product.features.length - 3}`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Stack>
                </Box>
              )}
            </Stack>
          </CardContent>
          
          {/* Actions */}
          <CardActions sx={{ borderTop: '1px solid', borderColor: 'divider', p: 2 }}>
            <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
              <Button 
                size="small" 
                startIcon={<GroupAdd />}
                onClick={() => {
                  setSelectedProduct(product);
                  setOpenJoinProductDialog(true);
                }}
                variant="contained"
                sx={{ flex: 1 }}
              >
                Add Member
              </Button>
              <IconButton
                size="small"
                onClick={() => {
                  setSelectedProduct(product);
                  setProductForm(product);
                  setOpenEditProductDialog(true);
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => deleteStokvelProduct(product.id)}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Stack>
          </CardActions>
        </Card>
      </Grow>
    );
  };

  const renderLoadingState = () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <Stack alignItems="center" spacing={2}>
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" color="text.secondary">
          Loading admin dashboard...
        </Typography>
      </Stack>
    </Box>
  );

  const renderAdminOverview = () => {
    const productStats = calculateProductStats;
    
    return (
      <Grid container spacing={3}>
        {/* Header Stats */}
        <Grid item xs={12}>
          <Paper sx={{ 
            p: 3, 
            borderRadius: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
          }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={8}>
                <Typography variant="h4" fontWeight={800} gutterBottom>
                  📊 Admin Dashboard Overview
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9, mb: 2 }}>
                  {adminConfig.systemName} • {format(new Date(), 'PPPP')}
                </Typography>
                <Stack direction="row" spacing={2}>
                  <Chip 
                    label={`${systemStats.totalMembers} Total Members`}
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.2)', 
                      color: 'white',
                      fontWeight: 600,
                    }}
                  />
                  <Chip 
                    label={`${formatCurrency(systemStats.totalRevenue)} Revenue`}
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.2)', 
                      color: 'white',
                      fontWeight: 600,
                    }}
                  />
                  <Chip 
                    label={`${productStats.activeProducts} Active Products`}
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.2)', 
                      color: 'white',
                      fontWeight: 600,
                    }}
                  />
                </Stack>
              </Grid>
              <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<DashboardIcon />}
                  onClick={() => navigate('/dashboard')}
                  sx={{
                    bgcolor: 'white',
                    color: '#667eea',
                    fontWeight: 700,
                    borderRadius: 2,
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      bgcolor: 'grey.100',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                    },
                    transition: 'all 0.3s',
                  }}
                >
                  View Main Dashboard
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Key Metrics */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Members"
            value={systemStats.totalMembers}
            icon={<People />}
            color="primary"
            subtitle={`${systemStats.activeMembers} active`}
            trend={5.2}
            onClick={() => setActiveTab(1)}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Revenue"
            value={systemStats.totalRevenue}
            icon={<MonetizationOn />}
            color="success"
            subtitle={`${formatCurrency(systemStats.currentMonthRevenue)} this month`}
            trend={12.5}
            onClick={() => navigate('/contributions')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Products"
            value={productStats.activeProducts}
            icon={<Store />}
            color="warning"
            subtitle={`${productStats.completedProducts} completed`}
            trend={8.2}
            onClick={() => setActiveTab(3)}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Product Progress"
            value={`${productStats.overallProgress.toFixed(1)}%`}
            icon={<TrendingUp />}
            color="info"
            subtitle={`${productStats.totalParticipants} participants`}
            trend={5.7}
            onClick={() => setActiveTab(3)}
          />
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardHeader
              title="⚡ Quick Actions"
              sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
            />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => setOpenCreateProductDialog(true)}
                    sx={{ height: 80, borderRadius: 2 }}
                  >
                    Create Product
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<GroupAdd />}
                    onClick={() => setOpenJoinProductDialog(true)}
                    sx={{ height: 80, borderRadius: 2 }}
                  >
                    Add Member
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Message />}
                    onClick={() => setOpenSendNotificationDialog(true)}
                    sx={{ height: 80, borderRadius: 2 }}
                  >
                    Send Notification
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Settings />}
                    onClick={() => setOpenConfigDialog(true)}
                    sx={{ height: 80, borderRadius: 2 }}
                  >
                    Settings
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* System Health */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardHeader
              title="🏥 System Health"
              action={
                <Chip 
                  label="Good" 
                  color="success" 
                  size="small"
                  icon={<CheckCircle fontSize="small" />}
                />
              }
              sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
            />
            <CardContent>
              <Stack spacing={3}>
                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Storage Usage
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      65%
                    </Typography>
                  </Stack>
                  <LinearProgress 
                    variant="determinate" 
                    value={65}
                    sx={{ 
                      height: 10, 
                      borderRadius: 5,
                      bgcolor: 'grey.200',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 5,
                        background: 'linear-gradient(90deg, #4caf50 0%, #2e7d32 100%)',
                      }
                    }}
                  />
                </Box>
                
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Paper 
                      variant="outlined" 
                      sx={{ 
                        p: 2, 
                        borderRadius: 2,
                        textAlign: 'center'
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" display="block">
                        Last Backup
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {format(new Date(), 'MMM d')}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper 
                      variant="outlined" 
                      sx={{ 
                        p: 2, 
                        borderRadius: 2,
                        textAlign: 'center'
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" display="block">
                        Uptime
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        99.8%
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
                
                <Button
                  variant="outlined"
                  startIcon={<Backup />}
                  onClick={() => setOpenBackupDialog(true)}
                  fullWidth
                >
                  Create Backup Now
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Products */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardHeader
              title="🛍️ Recent Stokvel Products"
              action={
                <Button 
                  variant="contained" 
                  startIcon={<Add />}
                  onClick={() => setOpenCreateProductDialog(true)}
                >
                  New Product
                </Button>
              }
              sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
            />
            <CardContent>
              {stokvelProducts.length > 0 ? (
                <Grid container spacing={3}>
                  {stokvelProducts
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 3)
                    .map((product) => (
                      <Grid item xs={12} md={4} key={product.id}>
                        <StokvelProductCard product={product} />
                      </Grid>
                    ))}
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Store sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Stokvel Products Yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Create your first group product to start collecting contributions
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => setOpenCreateProductDialog(true)}
                  >
                    Create First Product
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderUserManagement = () => {
    const membersArray = Array.isArray(members) ? members : [];
    
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardHeader
              title="👥 Member Management"
              action={
                <Button 
                  variant="contained" 
                  startIcon={<Add />}
                  onClick={() => navigate('/members/new')}
                >
                  Add Member
                </Button>
              }
              sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
            />
            <CardContent>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    placeholder="Search members..."
                    value={filter.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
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
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                      label="Status"
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="inactive">Inactive</MenuItem>
                      <MenuItem value="pending">Pending</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Download />}
                    onClick={() => handleExportData('members')}
                    sx={{ height: 56 }}
                  >
                    Export Members
                  </Button>
                </Grid>
              </Grid>

              {filteredMembers.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>MEMBER</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>CONTACT</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>JOINED</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>STATUS</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>PRODUCTS</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>ACTIONS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredMembers.slice(0, 10).map((member) => {
                        const memberProducts = productMemberships.filter(
                          pm => pm.memberId === member.id
                        );
                        
                        return (
                          <TableRow key={member.id} hover>
                            <TableCell>
                              <Stack direction="row" spacing={2} alignItems="center">
                                <Avatar sx={{ 
                                  width: 40, 
                                  height: 40,
                                  bgcolor: theme.palette.primary.main,
                                  fontWeight: 'bold'
                                }}>
                                  {`${member.firstName?.[0] || ''}${member.lastName?.[0] || ''}`.toUpperCase()}
                                </Avatar>
                                <Box>
                                  <Typography variant="subtitle2" fontWeight={600}>
                                    {member.firstName} {member.lastName}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {member.username || `ID: ${member.id?.substring(0, 8) || 'N/A'}`}
                                  </Typography>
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
                              {formatDate(member.joinedAt || member.createdAt)}
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={member.isActive !== false ? 'Active' : 'Inactive'}
                                size="small"
                                color={member.isActive !== false ? 'success' : 'error'}
                                icon={member.isActive !== false ? <CheckCircle fontSize="small" /> : <ErrorIcon fontSize="small" />}
                              />
                            </TableCell>
                            <TableCell>
                              <Badge 
                                badgeContent={memberProducts.length} 
                                color="primary"
                                sx={{ mr: 2 }}
                              >
                                <Group fontSize="small" />
                              </Badge>
                              {memberProducts.length > 0 && (
                                <Tooltip title={memberProducts.map(pm => pm.productName).join(', ')}>
                                  <Typography variant="caption" color="text.secondary">
                                    {memberProducts.length} product(s)
                                  </Typography>
                                </Tooltip>
                              )}
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={1}>
                                <Tooltip title="Add to Product">
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setSelectedMember(member);
                                      setOpenJoinProductDialog(true);
                                    }}
                                  >
                                    <GroupAdd fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="View Profile">
                                  <IconButton
                                    size="small"
                                    onClick={() => navigate(`/members/${member.id}`)}
                                  >
                                    <Visibility fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Send Message">
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setNotificationForm({
                                        type: 'email',
                                        to: member.email,
                                        subject: 'Admin Message',
                                        message: '',
                                        sendToAll: false,
                                      });
                                      setOpenSendNotificationDialog(true);
                                    }}
                                  >
                                    <Message fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">
                    {membersArray.length === 0 ? 'No members found' : 'No members match your search'}
                  </Typography>
                  {membersArray.length === 0 && (
                    <Button
                      variant="outlined"
                      startIcon={<Add />}
                      onClick={() => navigate('/members/new')}
                      sx={{ mt: 2 }}
                    >
                      Add First Member
                    </Button>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderSystemConfiguration = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card sx={{ borderRadius: 3 }}>
          <CardHeader
            title="⚙️ System Configuration"
            action={
              <Stack direction="row" spacing={1}>
                <Button 
                  variant="outlined" 
                  startIcon={<Restore />}
                  onClick={() => {
                    if (window.confirm('Reset all settings to default?')) {
                      const defaultConfig = {
                        systemName: 'Stokvel Pro',
                        systemCurrency: 'ZAR',
                        timezone: 'Africa/Johannesburg',
                        dateFormat: 'DD/MM/YYYY',
                        allowSelfRegistration: true,
                        requireEmailVerification: true,
                        minMemberAge: 18,
                        maxMemberAge: 100,
                        defaultMemberRole: 'member',
                        currencySymbol: 'R',
                        decimalPlaces: 2,
                        minContributionAmount: 50,
                        maxContributionAmount: 10000,
                        contributionDeadlineDay: 5,
                        lateContributionFee: 50,
                        allowLoans: true,
                        minLoanAmount: 1000,
                        maxLoanAmount: 100000,
                        defaultInterestRate: 10,
                        maxLoanTerm: 36,
                        loanProcessingFee: 2.5,
                        enableEmailNotifications: true,
                        enableSMSNotifications: true,
                        autoBackup: true,
                        backupFrequency: 'daily',
                        themeMode: 'light',
                      };
                      saveAdminConfig(defaultConfig);
                      showSnackbar('Settings reset to default', 'success');
                    }
                  }}
                >
                  Reset Defaults
                </Button>
                <Button 
                  variant="contained" 
                  startIcon={<Save />}
                  onClick={() => {
                    saveAdminConfig(adminConfig);
                    showSnackbar('Settings saved successfully', 'success');
                  }}
                >
                  Save Settings
                </Button>
              </Stack>
            }
            sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
          />
          <CardContent>
            <Stepper activeStep={0} orientation="vertical" sx={{ mb: 4 }}>
              <Step>
                <StepLabel>System Settings</StepLabel>
                <StepContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="System Name"
                        value={adminConfig.systemName}
                        onChange={(e) => handleConfigChange('systemName', e.target.value)}
                        sx={{ mb: 2 }}
                      />
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>System Currency</InputLabel>
                        <Select
                          value={adminConfig.systemCurrency}
                          onChange={(e) => handleConfigChange('systemCurrency', e.target.value)}
                          label="System Currency"
                        >
                          <MenuItem value="ZAR">South African Rand (ZAR)</MenuItem>
                          <MenuItem value="USD">US Dollar (USD)</MenuItem>
                          <MenuItem value="EUR">Euro (EUR)</MenuItem>
                          <MenuItem value="GBP">British Pound (GBP)</MenuItem>
                        </Select>
                      </FormControl>
                      <FormControl fullWidth>
                        <InputLabel>Timezone</InputLabel>
                        <Select
                          value={adminConfig.timezone}
                          onChange={(e) => handleConfigChange('timezone', e.target.value)}
                          label="Timezone"
                        >
                          <MenuItem value="Africa/Johannesburg">Africa/Johannesburg</MenuItem>
                          <MenuItem value="UTC">UTC</MenuItem>
                          <MenuItem value="America/New_York">America/New_York</MenuItem>
                          <MenuItem value="Europe/London">Europe/London</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Currency Symbol"
                        value={adminConfig.currencySymbol}
                        onChange={(e) => handleConfigChange('currencySymbol', e.target.value)}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Decimal Places"
                        type="number"
                        value={adminConfig.decimalPlaces}
                        onChange={(e) => handleConfigChange('decimalPlaces', parseInt(e.target.value) || 2)}
                        InputProps={{ inputProps: { min: 0, max: 4 } }}
                        sx={{ mb: 2 }}
                      />
                      <FormControl fullWidth>
                        <InputLabel>Date Format</InputLabel>
                        <Select
                          value={adminConfig.dateFormat}
                          onChange={(e) => handleConfigChange('dateFormat', e.target.value)}
                          label="Date Format"
                        >
                          <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                          <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                          <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                </StepContent>
              </Step>
              
              <Step>
                <StepLabel>Member Settings</StepLabel>
                <StepContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.allowSelfRegistration}
                            onChange={(e) => handleConfigChange('allowSelfRegistration', e.target.checked)}
                          />
                        }
                        label="Allow Self Registration"
                        sx={{ mb: 2 }}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.requireEmailVerification}
                            onChange={(e) => handleConfigChange('requireEmailVerification', e.target.checked)}
                          />
                        }
                        label="Require Email Verification"
                        sx={{ mb: 2 }}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.requirePhoneVerification}
                            onChange={(e) => handleConfigChange('requirePhoneVerification', e.target.checked)}
                          />
                        }
                        label="Require Phone Verification"
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            label="Minimum Member Age"
                            type="number"
                            value={adminConfig.minMemberAge}
                            onChange={(e) => handleConfigChange('minMemberAge', parseInt(e.target.value) || 18)}
                            InputProps={{ inputProps: { min: 16, max: 100 } }}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            label="Maximum Member Age"
                            type="number"
                            value={adminConfig.maxMemberAge}
                            onChange={(e) => handleConfigChange('maxMemberAge', parseInt(e.target.value) || 100)}
                            InputProps={{ inputProps: { min: 18, max: 120 } }}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            label="Default Member Role"
                            value={adminConfig.defaultMemberRole}
                            onChange={(e) => handleConfigChange('defaultMemberRole', e.target.value)}
                            select
                          >
                            <MenuItem value="member">Member</MenuItem>
                            <MenuItem value="contributor">Contributor</MenuItem>
                            <MenuItem value="admin">Admin</MenuItem>
                          </TextField>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                </StepContent>
              </Step>
              
              <Step>
                <StepLabel>Financial Settings</StepLabel>
                <StepContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Minimum Contribution Amount"
                        type="number"
                        value={adminConfig.minContributionAmount}
                        onChange={(e) => handleConfigChange('minContributionAmount', parseFloat(e.target.value) || 50)}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Maximum Contribution Amount"
                        type="number"
                        value={adminConfig.maxContributionAmount}
                        onChange={(e) => handleConfigChange('maxContributionAmount', parseFloat(e.target.value) || 10000)}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Contribution Deadline Day"
                        type="number"
                        value={adminConfig.contributionDeadlineDay}
                        onChange={(e) => handleConfigChange('contributionDeadlineDay', parseInt(e.target.value) || 5)}
                        InputProps={{ inputProps: { min: 1, max: 28 } }}
                        helperText="Day of month (1-28)"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Late Contribution Fee"
                        type="number"
                        value={adminConfig.lateContributionFee}
                        onChange={(e) => handleConfigChange('lateContributionFee', parseFloat(e.target.value) || 50)}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Late Contribution Grace Period (Days)"
                        type="number"
                        value={adminConfig.lateContributionGracePeriod}
                        onChange={(e) => handleConfigChange('lateContributionGracePeriod', parseInt(e.target.value) || 3)}
                        InputProps={{ inputProps: { min: 0, max: 30 } }}
                        sx={{ mb: 2 }}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.sendContributionReminders}
                            onChange={(e) => handleConfigChange('sendContributionReminders', e.target.checked)}
                          />
                        }
                        label="Send Contribution Reminders"
                      />
                    </Grid>
                  </Grid>
                </StepContent>
              </Step>
              
              <Step>
                <StepLabel>Loan Settings</StepLabel>
                <StepContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.allowLoans}
                            onChange={(e) => handleConfigChange('allowLoans', e.target.checked)}
                          />
                        }
                        label="Allow Loans"
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Minimum Loan Amount"
                        type="number"
                        value={adminConfig.minLoanAmount}
                        onChange={(e) => handleConfigChange('minLoanAmount', parseFloat(e.target.value) || 1000)}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Maximum Loan Amount"
                        type="number"
                        value={adminConfig.maxLoanAmount}
                        onChange={(e) => handleConfigChange('maxLoanAmount', parseFloat(e.target.value) || 100000)}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Default Interest Rate (%)"
                        type="number"
                        value={adminConfig.defaultInterestRate}
                        onChange={(e) => handleConfigChange('defaultInterestRate', parseFloat(e.target.value) || 10)}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">%</InputAdornment>,
                        }}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Maximum Loan Term (Months)"
                        type="number"
                        value={adminConfig.maxLoanTerm}
                        onChange={(e) => handleConfigChange('maxLoanTerm', parseInt(e.target.value) || 36)}
                        InputProps={{ inputProps: { min: 1, max: 60 } }}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Loan Processing Fee (%)"
                        type="number"
                        value={adminConfig.loanProcessingFee}
                        onChange={(e) => handleConfigChange('loanProcessingFee', parseFloat(e.target.value) || 2.5)}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">%</InputAdornment>,
                        }}
                      />
                    </Grid>
                  </Grid>
                </StepContent>
              </Step>
              
              <Step>
                <StepLabel>Notification Settings</StepLabel>
                <StepContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.enableEmailNotifications}
                            onChange={(e) => handleConfigChange('enableEmailNotifications', e.target.checked)}
                          />
                        }
                        label="Enable Email Notifications"
                        sx={{ mb: 2 }}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.enableSMSNotifications}
                            onChange={(e) => handleConfigChange('enableSMSNotifications', e.target.checked)}
                          />
                        }
                        label="Enable SMS Notifications"
                        sx={{ mb: 2 }}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.sendWelcomeEmail}
                            onChange={(e) => handleConfigChange('sendWelcomeEmail', e.target.checked)}
                          />
                        }
                        label="Send Welcome Email"
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.sendLoanDueReminders}
                            onChange={(e) => handleConfigChange('sendLoanDueReminders', e.target.checked)}
                          />
                        }
                        label="Send Loan Due Reminders"
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Reminder Days Before"
                        type="number"
                        value={adminConfig.reminderDaysBefore}
                        onChange={(e) => handleConfigChange('reminderDaysBefore', parseInt(e.target.value) || 3)}
                        InputProps={{ inputProps: { min: 1, max: 30 } }}
                        sx={{ mb: 2 }}
                        helperText="Days before deadline to send reminders"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.autoBackup}
                            onChange={(e) => handleConfigChange('autoBackup', e.target.checked)}
                          />
                        }
                        label="Automatic Backups"
                      />
                    </Grid>
                  </Grid>
                </StepContent>
              </Step>
              
              <Step>
                <StepLabel>Security Settings</StepLabel>
                <StepContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.requireStrongPasswords}
                            onChange={(e) => handleConfigChange('requireStrongPasswords', e.target.checked)}
                          />
                        }
                        label="Require Strong Passwords"
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Minimum Password Length"
                        type="number"
                        value={adminConfig.minPasswordLength}
                        onChange={(e) => handleConfigChange('minPasswordLength', parseInt(e.target.value) || 8)}
                        InputProps={{ inputProps: { min: 6, max: 32 } }}
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        fullWidth
                        label="Session Timeout (Minutes)"
                        type="number"
                        value={adminConfig.sessionTimeout}
                        onChange={(e) => handleConfigChange('sessionTimeout', parseInt(e.target.value) || 30)}
                        InputProps={{ inputProps: { min: 5, max: 240 } }}
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Max Login Attempts"
                        type="number"
                        value={adminConfig.maxLoginAttempts}
                        onChange={(e) => handleConfigChange('maxLoginAttempts', parseInt(e.target.value) || 5)}
                        InputProps={{ inputProps: { min: 3, max: 10 } }}
                        sx={{ mb: 2 }}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.enableTwoFactorAuth}
                            onChange={(e) => handleConfigChange('enableTwoFactorAuth', e.target.checked)}
                          />
                        }
                        label="Enable Two-Factor Authentication"
                        sx={{ mb: 2 }}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={adminConfig.allowPasswordReset}
                            onChange={(e) => handleConfigChange('allowPasswordReset', e.target.checked)}
                          />
                        }
                        label="Allow Password Reset"
                      />
                    </Grid>
                  </Grid>
                </StepContent>
              </Step>
            </Stepper>

            {/* Data Management Section */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, mt: 4 }}>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                Data Management
              </Typography>
              <Stack spacing={2}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<CloudDownload />}
                      onClick={() => handleExportData('members')}
                    >
                      Export Members
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<CloudDownload />}
                      onClick={() => handleExportData('contributions')}
                    >
                      Export Contributions
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<CloudDownload />}
                      onClick={() => handleExportData('loans')}
                    >
                      Export Loans
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<CloudDownload />}
                      onClick={() => handleExportData('products')}
                    >
                      Export Products
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<CloudDownload />}
                      onClick={() => handleExportData('config')}
                    >
                      Export Config
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<CloudUpload />}
                      onClick={() => setOpenImportDialog(true)}
                    >
                      Import Data
                    </Button>
                  </Grid>
                </Grid>

                <Divider />

                <Button
                  variant="contained"
                  startIcon={<Backup />}
                  onClick={() => setOpenBackupDialog(true)}
                  fullWidth
                  sx={{ mt: 2 }}
                >
                  Create Full Backup
                </Button>
              </Stack>
            </Paper>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Enhanced Products Management Tab
  const renderStokvelProducts = () => {
    const productsArray = filteredProducts;
    const membershipsArray = Array.isArray(productMemberships) ? productMemberships : [];
    
    // Get unique categories
    const categories = [...new Set(stokvelProducts.map(p => p.category))];
    
    return (
      <Grid container spacing={3}>
        {/* Products Header with Filters */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Stack spacing={3}>
                {/* Header */}
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
                  <Box>
                    <Typography variant="h5" fontWeight={800} gutterBottom>
                      🛍️ All Stokvel Products
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Manage and monitor all your stokvel products
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => handleExportData('products')}
                    >
                      Export
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<Add />}
                      onClick={() => setOpenCreateProductDialog(true)}
                    >
                      New Product
                    </Button>
                  </Stack>
                </Stack>
                
                {/* Filters */}
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        placeholder="Search products..."
                        value={productFilter.search}
                        onChange={(e) => handleProductFilterChange('search', e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Search fontSize="small" />
                            </InputAdornment>
                          ),
                          sx: { borderRadius: 1 }
                        }}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={6} md={2}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Status</InputLabel>
                        <Select
                          value={productFilter.status}
                          onChange={(e) => handleProductFilterChange('status', e.target.value)}
                          label="Status"
                        >
                          <MenuItem value="all">All Status</MenuItem>
                          <MenuItem value="active">Active</MenuItem>
                          <MenuItem value="completed">Completed</MenuItem>
                          <MenuItem value="paused">Paused</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={6} md={2}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Category</InputLabel>
                        <Select
                          value={productFilter.category}
                          onChange={(e) => handleProductFilterChange('category', e.target.value)}
                          label="Category"
                        >
                          <MenuItem value="all">All Categories</MenuItem>
                          {categories.map(category => (
                            <MenuItem key={category} value={category}>{category}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={6} md={2}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Risk Level</InputLabel>
                        <Select
                          value={productFilter.riskLevel}
                          onChange={(e) => handleProductFilterChange('riskLevel', e.target.value)}
                          label="Risk Level"
                        >
                          <MenuItem value="all">All Risks</MenuItem>
                          <MenuItem value="low">Low</MenuItem>
                          <MenuItem value="medium">Medium</MenuItem>
                          <MenuItem value="high">High</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={6} md={2}>
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<FilterList />}
                        onClick={() => handleProductFilterChange({
                          status: 'all',
                          category: 'all',
                          riskLevel: 'all',
                          search: '',
                        })}
                        size="small"
                      >
                        Clear Filters
                      </Button>
                    </Grid>
                  </Grid>
                </Paper>
                
                {/* View Toggle */}
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                    {productsArray.length} products found
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <IconButton 
                      size="small" 
                      color={viewMode === 'grid' ? 'primary' : 'default'}
                      onClick={() => setViewMode('grid')}
                    >
                      <GridView />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      color={viewMode === 'list' ? 'primary' : 'default'}
                      onClick={() => setViewMode('list')}
                    >
                      <ListIcon />
                    </IconButton>
                  </Stack>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Products Grid/List */}
        {productsArray.length > 0 ? (
          viewMode === 'grid' ? (
            <Grid item xs={12}>
              <Grid container spacing={3}>
                {productsArray.map((product) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                    <StokvelProductCard product={product} />
                  </Grid>
                ))}
              </Grid>
            </Grid>
          ) : (
            <Grid item xs={12}>
              <Card sx={{ borderRadius: 3 }}>
                <TableContainer>
                  <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>PRODUCT</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>PROGRESS</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>MEMBERS</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>COLLECTED</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>STATUS</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>ACTIONS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {productsArray.map((product) => (
                        <TableRow key={product.id} hover>
                          <TableCell>
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar sx={{ 
                                width: 40, 
                                height: 40,
                                bgcolor: product.isFeatured ? 'warning.light' : 'primary.light',
                                color: product.isFeatured ? 'warning.main' : 'primary.main',
                              }}>
                                <Store fontSize="small" />
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle2" fontWeight={600}>
                                  {product.name}
                                </Typography>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <Chip 
                                    label={product.category}
                                    size="small"
                                    sx={{ height: 20 }}
                                  />
                                  {product.isFeatured && (
                                    <Chip 
                                      label="Featured"
                                      size="small"
                                      color="warning"
                                      sx={{ height: 20 }}
                                    />
                                  )}
                                </Stack>
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ minWidth: 100 }}>
                              <LinearProgress 
                                variant="determinate" 
                                value={product.progress || 0}
                                sx={{ 
                                  height: 6, 
                                  borderRadius: 3,
                                  mb: 0.5,
                                }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                {product.progress?.toFixed(1)}%
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {product.currentMembers}/{product.targetMembers}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {formatCurrency(product.collectedAmount)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              of {formatCurrency(product.totalAmount)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={product.status}
                              size="small"
                              color={product.status === 'active' ? 'success' : 'default'}
                            />
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.5}>
                              <Tooltip title="Add Member">
                                <IconButton
                                  size="small"
                                  onClick={() => {
                                    setSelectedProduct(product);
                                    setOpenJoinProductDialog(true);
                                  }}
                                >
                                  <GroupAdd fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit">
                                <IconButton
                                  size="small"
                                  onClick={() => {
                                    setSelectedProduct(product);
                                    setProductForm(product);
                                    setOpenEditProductDialog(true);
                                  }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  onClick={() => deleteStokvelProduct(product.id)}
                                >
                                  <Delete fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Card>
            </Grid>
          )
        ) : (
          <Grid item xs={12}>
            <Box sx={{ 
              textAlign: 'center', 
              py: 8,
              bgcolor: 'grey.50',
              borderRadius: 3,
            }}>
              <Store sx={{ fontSize: 80, color: 'grey.400', mb: 3 }} />
              <Typography variant="h5" color="text.secondary" gutterBottom>
                No Products Found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4, maxWidth: 400, mx: 'auto' }}>
                {productFilter.search ? 'No products match your search.' : 'Create your first stokvel product to get started.'}
              </Typography>
              <Button
                variant="contained"
                size="large"
                startIcon={<Add />}
                onClick={() => setOpenCreateProductDialog(true)}
                sx={{ borderRadius: 2 }}
              >
                Create New Product
              </Button>
            </Box>
          </Grid>
        )}

        {/* Memberships Overview */}
        {membershipsArray.length > 0 && (
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3 }}>
              <CardHeader
                title="👥 Product Memberships"
                action={
                  <Button 
                    variant="outlined"
                    startIcon={<Download />}
                    onClick={() => handleExportData('memberships')}
                  >
                    Export Memberships
                  </Button>
                }
                sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
              />
              <CardContent>
                <TableContainer>
                  <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>MEMBER</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>PRODUCT</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>CONTRIBUTION</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>JOINED</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>NEXT PAYMENT</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>STATUS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {membershipsArray.slice(0, 10).map((membership) => {
                        const member = members.find(m => m.id === membership.memberId);
                        const product = stokvelProducts.find(p => p.id === membership.productId);
                        
                        return (
                          <TableRow key={membership.id} hover>
                            <TableCell>
                              <Stack direction="row" spacing={2} alignItems="center">
                                <Avatar sx={{ width: 32, height: 32 }}>
                                  {member ? `${member.firstName?.[0] || ''}${member.lastName?.[0] || ''}`.toUpperCase() : '?'}
                                </Avatar>
                                <Box>
                                  <Typography variant="subtitle2">
                                    {member ? `${member.firstName} ${member.lastName}` : 'Unknown Member'}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {member?.email || 'No email'}
                                  </Typography>
                                </Box>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight={600}>
                                {product?.name || 'Unknown Product'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {product?.category || 'N/A'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight={600} color="primary">
                                {formatCurrency(membership.monthlyContribution)}/month
                              </Typography>
                              {membership.autoDebit && (
                                <Chip label="Auto-debit" size="small" sx={{ height: 20, mt: 0.5 }} />
                              )}
                            </TableCell>
                            <TableCell>
                              {formatDate(membership.joinedAt)}
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {formatDate(membership.nextPaymentDate)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {membership.nextPaymentDate ? differenceInDays(new Date(membership.nextPaymentDate), new Date()) : 0} days left
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={membership.status}
                                size="small"
                                color={membership.status === 'active' ? 'success' : 'default'}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    );
  };

  // Dialogs
  const CreateProductDialog = () => (
    <Dialog 
      open={openCreateProductDialog} 
      onClose={() => setOpenCreateProductDialog(false)} 
      maxWidth="md" 
      fullWidth
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Add color="primary" />
          <Typography variant="h6">Create New Stokvel Product</Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stepper activeStep={0} sx={{ my: 3 }}>
          <Step>
            <StepLabel>Basic Information</StepLabel>
          </Step>
          <Step>
            <StepLabel>Financial Details</StepLabel>
          </Step>
          <Step>
            <StepLabel>Settings & Features</StepLabel>
          </Step>
        </Stepper>
        
        <Stack spacing={3} sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Product Name *"
                value={productForm.name}
                onChange={(e) => handleProductFormChange('name', e.target.value)}
                required
                placeholder="e.g., Tech Gadgets Investment Pool"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Category *</InputLabel>
                <Select
                  value={productForm.category}
                  onChange={(e) => handleProductFormChange('category', e.target.value)}
                  label="Category *"
                >
                  <MenuItem value="electronics">Electronics</MenuItem>
                  <MenuItem value="appliances">Home Appliances</MenuItem>
                  <MenuItem value="furniture">Furniture</MenuItem>
                  <MenuItem value="property">Property Investment</MenuItem>
                  <MenuItem value="stocks">Stock Market</MenuItem>
                  <MenuItem value="savings">Savings Pool</MenuItem>
                  <MenuItem value="education">Education Fund</MenuItem>
                  <MenuItem value="travel">Travel Fund</MenuItem>
                  <MenuItem value="vehicles">Vehicles</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="Description *"
            value={productForm.description}
            onChange={(e) => handleProductFormChange('description', e.target.value)}
            multiline
            rows={3}
            placeholder="Describe the product purpose, benefits, and target..."
          />

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Total Target Amount (R) *"
                type="number"
                value={productForm.totalAmount}
                onChange={(e) => handleProductFormChange('totalAmount', parseInt(e.target.value) || 0)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">R</InputAdornment>,
                }}
                required
                helperText="The total amount needed for this product"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Target Members *"
                type="number"
                value={productForm.targetMembers}
                onChange={(e) => handleProductFormChange('targetMembers', parseInt(e.target.value) || 0)}
                required
                helperText="Maximum number of members allowed"
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Duration (Months) *"
                type="number"
                value={productForm.durationMonths}
                onChange={(e) => handleProductFormChange('durationMonths', parseInt(e.target.value) || 0)}
                required
                helperText="How long will this product run?"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Risk Level *</InputLabel>
                <Select
                  value={productForm.riskLevel}
                  onChange={(e) => handleProductFormChange('riskLevel', e.target.value)}
                  label="Risk Level *"
                >
                  <MenuItem value="low">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <CheckCircle color="success" fontSize="small" />
                      <Typography>Low Risk</Typography>
                    </Stack>
                  </MenuItem>
                  <MenuItem value="medium">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Warning color="warning" fontSize="small" />
                      <Typography>Medium Risk</Typography>
                    </Stack>
                  </MenuItem>
                  <MenuItem value="high">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <ErrorIcon color="error" fontSize="small" />
                      <Typography>High Risk</Typography>
                    </Stack>
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Typography variant="subtitle2" gutterBottom>
            Contribution Range (Monthly) *
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Minimum Contribution (R) *"
                type="number"
                value={productForm.minimumContribution}
                onChange={(e) => handleProductFormChange('minimumContribution', parseInt(e.target.value) || 0)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">R</InputAdornment>,
                }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Maximum Contribution (R) *"
                type="number"
                value={productForm.maximumContribution}
                onChange={(e) => handleProductFormChange('maximumContribution', parseInt(e.target.value) || 0)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">R</InputAdornment>,
                }}
                required
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Interest Rate (%) *"
                type="number"
                value={productForm.interestRate}
                onChange={(e) => handleProductFormChange('interestRate', parseFloat(e.target.value) || 0)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
                required
                helperText="Annual return for participants"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Admin Fee (%)"
                type="number"
                value={productForm.adminFee}
                onChange={(e) => handleProductFormChange('adminFee', parseFloat(e.target.value) || 0)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
                helperText="Your commission from each contribution"
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={productForm.autoRenew}
                    onChange={(e) => handleProductFormChange('autoRenew', e.target.checked)}
                  />
                }
                label="Auto-renew product"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={productForm.isFeatured}
                    onChange={(e) => handleProductFormChange('isFeatured', e.target.checked)}
                  />
                }
                label="Featured product"
              />
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="Requirements / Notes"
            value={productForm.requirements}
            onChange={(e) => handleProductFormChange('requirements', e.target.value)}
            multiline
            rows={2}
            placeholder="Any special requirements or notes for members..."
          />

          <Alert severity="info">
            <Typography variant="body2">
              <strong>Tip:</strong> This product will be available for members to join immediately after creation.
              Members can choose their monthly contribution within the specified range.
            </Typography>
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={() => setOpenCreateProductDialog(false)}>Cancel</Button>
        <Button 
          onClick={createStokvelProduct} 
          variant="contained"
          disabled={!productForm.name || !productForm.totalAmount || !productForm.targetMembers}
          sx={{ minWidth: 120 }}
        >
          Create Product
        </Button>
      </DialogActions>
    </Dialog>
  );

  const EditProductDialog = () => (
    <Dialog 
      open={openEditProductDialog} 
      onClose={() => setOpenEditProductDialog(false)} 
      maxWidth="md" 
      fullWidth
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Edit color="primary" />
          <Typography variant="h6">Edit Product: {selectedProduct?.name}</Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Product Name *"
                value={productForm.name}
                onChange={(e) => handleProductFormChange('name', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={productForm.status}
                  onChange={(e) => handleProductFormChange('status', e.target.value)}
                  label="Status"
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="paused">Paused</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="Description *"
            value={productForm.description}
            onChange={(e) => handleProductFormChange('description', e.target.value)}
            multiline
            rows={3}
          />

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Total Target Amount (R)"
                type="number"
                value={productForm.totalAmount}
                onChange={(e) => handleProductFormChange('totalAmount', parseInt(e.target.value) || 0)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">R</InputAdornment>,
                }}
                disabled={productForm.currentMembers > 0}
                helperText={productForm.currentMembers > 0 ? "Cannot change after members have joined" : ""}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Target Members"
                type="number"
                value={productForm.targetMembers}
                onChange={(e) => handleProductFormChange('targetMembers', parseInt(e.target.value) || 0)}
                disabled={productForm.currentMembers > 0}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Interest Rate (%)"
                type="number"
                value={productForm.interestRate}
                onChange={(e) => handleProductFormChange('interestRate', parseFloat(e.target.value) || 0)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Admin Fee (%)"
                type="number"
                value={productForm.adminFee}
                onChange={(e) => handleProductFormChange('adminFee', parseFloat(e.target.value) || 0)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
              />
            </Grid>
          </Grid>

          <FormControlLabel
            control={
              <Switch
                checked={productForm.isFeatured}
                onChange={(e) => handleProductFormChange('isFeatured', e.target.checked)}
              />
            }
            label="Featured product"
          />

          <Alert severity="warning">
            <Typography variant="body2">
              <strong>Note:</strong> Some settings cannot be changed after members have joined the product.
              Changing core settings may affect existing members.
            </Typography>
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={() => setOpenEditProductDialog(false)}>Cancel</Button>
        <Button 
          onClick={updateStokvelProduct} 
          variant="contained"
          disabled={!productForm.name}
          sx={{ minWidth: 120 }}
        >
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );

  const JoinProductDialog = () => (
    <Dialog 
      open={openJoinProductDialog} 
      onClose={() => setOpenJoinProductDialog(false)} 
      maxWidth="sm" 
      fullWidth
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1}>
          <GroupAdd color="primary" />
          <Typography variant="h6">Add Member to Product</Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          {!selectedMember && (
            <FormControl fullWidth>
              <InputLabel>Select Member *</InputLabel>
              <Select
                value={joinProductForm.memberId}
                onChange={(e) => handleJoinFormChange('memberId', e.target.value)}
                label="Select Member *"
              >
                <MenuItem value="">Select a member</MenuItem>
                {members
                  .filter(m => m.isActive !== false)
                  .map(member => (
                    <MenuItem key={member.id} value={member.id}>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Avatar sx={{ width: 32, height: 32 }}>
                          {`${member.firstName?.[0] || ''}${member.lastName?.[0] || ''}`.toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body2">
                            {member.firstName} {member.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {member.email}
                          </Typography>
                        </Box>
                      </Stack>
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          )}

          <FormControl fullWidth>
            <InputLabel>Select Product *</InputLabel>
            <Select
              value={joinProductForm.productId}
              onChange={(e) => {
                const productId = e.target.value;
                const product = stokvelProducts.find(p => p.id === productId);
                handleJoinFormChange('productId', productId);
                handleJoinFormChange('monthlyContribution', product?.minimumContribution || 500);
              }}
              label="Select Product *"
            >
              <MenuItem value="">Select a product</MenuItem>
              {stokvelProducts
                .filter(p => p.status === 'active')
                .map(product => (
                  <MenuItem key={product.id} value={product.id}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: '100%' }}>
                      <Box>
                        <Typography variant="body2">{product.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {product.category} • {product.currentMembers}/{product.targetMembers} members
                        </Typography>
                      </Box>
                      <Chip 
                        label={`${product.progress?.toFixed(0)}%`} 
                        size="small" 
                        color={product.progress >= 100 ? 'success' : 'primary'}
                      />
                    </Stack>
                  </MenuItem>
                ))}
            </Select>
          </FormControl>

          {joinProductForm.productId && (() => {
            const product = stokvelProducts.find(p => p.id === joinProductForm.productId);
            if (!product) return null;
            
            return (
              <>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Product Summary
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Target:</Typography>
                      <Typography variant="body2" fontWeight={600}>{formatCurrency(product.totalAmount)}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Collected:</Typography>
                      <Typography variant="body2" fontWeight={600}>{formatCurrency(product.collectedAmount)}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Interest:</Typography>
                      <Typography variant="body2" fontWeight={600} color="success.main">{product.interestRate}%</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Duration:</Typography>
                      <Typography variant="body2" fontWeight={600}>{product.durationMonths} months</Typography>
                    </Grid>
                  </Grid>
                </Paper>

                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Monthly Contribution *
                  </Typography>
                  <Stack spacing={2}>
                    <Box sx={{ px: 2 }}>
                      <Slider
                        value={joinProductForm.monthlyContribution}
                        onChange={(e, value) => handleJoinFormChange('monthlyContribution', value)}
                        min={product.minimumContribution}
                        max={product.maximumContribution}
                        step={50}
                        valueLabelDisplay="auto"
                        valueLabelFormat={(value) => formatCurrency(value)}
                        marks={[
                          { value: product.minimumContribution, label: formatCurrency(product.minimumContribution) },
                          { value: product.maximumContribution, label: formatCurrency(product.maximumContribution) },
                        ]}
                      />
                    </Box>
                    
                    <TextField
                      fullWidth
                      label="Monthly Amount (R) *"
                      type="number"
                      value={joinProductForm.monthlyContribution}
                      onChange={(e) => {
                        const value = parseInt(e.target.value) || 0;
                        const clampedValue = Math.max(
                          product.minimumContribution,
                          Math.min(product.maximumContribution, value)
                        );
                        handleJoinFormChange('monthlyContribution', clampedValue);
                      }}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">R</InputAdornment>,
                      }}
                    />
                  </Stack>
                </Box>

                <FormControlLabel
                  control={
                    <Switch
                      checked={joinProductForm.autoDebit}
                      onChange={(e) => handleJoinFormChange('autoDebit', e.target.checked)}
                    />
                  }
                  label="Enable auto-debit payments"
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={joinProductForm.termsAccepted}
                      onChange={(e) => handleJoinFormChange('termsAccepted', e.target.checked)}
                      required
                    />
                  }
                  label={
                    <Typography variant="body2">
                      I accept the <Button size="small" color="primary">terms and conditions</Button>
                    </Typography>
                  }
                />
              </>
            );
          })()}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={() => setOpenJoinProductDialog(false)}>Cancel</Button>
        <Button 
          onClick={joinStokvelProduct} 
          variant="contained"
          disabled={
            !joinProductForm.memberId || 
            !joinProductForm.productId || 
            !joinProductForm.termsAccepted
          }
          sx={{ minWidth: 120 }}
        >
          Add Member
        </Button>
      </DialogActions>
    </Dialog>
  );

  const SendNotificationDialog = () => (
    <Dialog open={openSendNotificationDialog} onClose={() => setOpenSendNotificationDialog(false)} maxWidth="md" fullWidth>
      <DialogTitle>Send Notification</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Notification Type</InputLabel>
            <Select
              value={notificationForm.type}
              onChange={(e) => handleNotificationFormChange('type', e.target.value)}
              label="Notification Type"
            >
              <MenuItem value="email">Email</MenuItem>
              <MenuItem value="sms">SMS</MenuItem>
            </Select>
          </FormControl>

          {!notificationForm.sendToAll && (
            <TextField
              fullWidth
              label={notificationForm.type === 'email' ? 'Email Address' : 'Phone Number'}
              value={notificationForm.to}
              onChange={(e) => handleNotificationFormChange('to', e.target.value)}
              required={!notificationForm.sendToAll}
              type={notificationForm.type === 'email' ? 'email' : 'tel'}
            />
          )}

          {notificationForm.type === 'email' && (
            <TextField
              fullWidth
              label="Subject"
              value={notificationForm.subject}
              onChange={(e) => handleNotificationFormChange('subject', e.target.value)}
              required
            />
          )}

          <TextField
            fullWidth
            label="Message"
            value={notificationForm.message}
            onChange={(e) => handleNotificationFormChange('message', e.target.value)}
            multiline
            rows={4}
            required
            placeholder="Enter your message here..."
          />

          <FormControlLabel
            control={
              <Switch
                checked={notificationForm.sendToAll}
                onChange={(e) => handleNotificationFormChange('sendToAll', e.target.checked)}
              />
            }
            label="Send to all product members"
          />

          {notificationForm.sendToAll && (
            <Alert severity="info">
              This will send the notification to all {systemStats.activeMembers} active members across all products.
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenSendNotificationDialog(false)}>Cancel</Button>
        <Button 
          onClick={handleSendNotification} 
          variant="contained"
          disabled={loading || (!notificationForm.sendToAll && !notificationForm.to) || !notificationForm.message}
        >
          {loading ? 'Sending...' : 'Send Notification'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const ConfigDialog = () => (
    <Dialog open={openConfigDialog} onClose={() => setOpenConfigDialog(false)} maxWidth="md" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Settings color="primary" />
          <Typography variant="h6">System Configuration</Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="System Name"
                value={adminConfig.systemName}
                onChange={(e) => handleConfigChange('systemName', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Theme Mode</InputLabel>
                <Select
                  value={adminConfig.themeMode}
                  onChange={(e) => handleConfigChange('themeMode', e.target.value)}
                  label="Theme Mode"
                >
                  <MenuItem value="light">Light</MenuItem>
                  <MenuItem value="dark">Dark</MenuItem>
                  <MenuItem value="auto">Auto</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <FormControlLabel
            control={
              <Switch
                checked={adminConfig.allowSelfRegistration}
                onChange={(e) => handleConfigChange('allowSelfRegistration', e.target.checked)}
              />
            }
            label="Allow Self Registration"
          />

          <FormControlLabel
            control={
              <Switch
                checked={adminConfig.enableEmailNotifications}
                onChange={(e) => handleConfigChange('enableEmailNotifications', e.target.checked)}
              />
            }
            label="Enable Email Notifications"
          />

          <FormControlLabel
            control={
              <Switch
                checked={adminConfig.autoBackup}
                onChange={(e) => handleConfigChange('autoBackup', e.target.checked)}
              />
            }
            label="Automatic Backups"
          />

          {adminConfig.autoBackup && (
            <FormControl fullWidth>
              <InputLabel>Backup Frequency</InputLabel>
              <Select
                value={adminConfig.backupFrequency}
                onChange={(e) => handleConfigChange('backupFrequency', e.target.value)}
                label="Backup Frequency"
              >
                <MenuItem value="daily">Daily</MenuItem>
                <MenuItem value="weekly">Weekly</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
              </Select>
            </FormControl>
          )}

          <Alert severity="info">
            <Typography variant="body2">
              <strong>Note:</strong> Changes here affect all users. Save changes to apply new settings.
            </Typography>
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenConfigDialog(false)}>Cancel</Button>
        <Button 
          variant="contained"
          onClick={() => {
            saveAdminConfig(adminConfig);
            setOpenConfigDialog(false);
            showSnackbar('Configuration saved successfully', 'success');
          }}
        >
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );

  const BackupDialog = () => (
    <Dialog open={openBackupDialog} onClose={() => setOpenBackupDialog(false)} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Backup color="primary" />
          <Typography variant="h6">Create Backup</Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <Typography variant="body1">
            Select data to include in backup:
          </Typography>
          
          <FormControlLabel
            control={
              <Switch
                checked={backupForm.includeMembers}
                onChange={(e) => setBackupForm({ ...backupForm, includeMembers: e.target.checked })}
              />
            }
            label="Members"
          />

          <FormControlLabel
            control={
              <Switch
                checked={backupForm.includeContributions}
                onChange={(e) => setBackupForm({ ...backupForm, includeContributions: e.target.checked })}
              />
            }
            label="Contributions"
          />

          <FormControlLabel
            control={
              <Switch
                checked={backupForm.includeLoans}
                onChange={(e) => setBackupForm({ ...backupForm, includeLoans: e.target.checked })}
              />
            }
            label="Loans"
          />

          <FormControlLabel
            control={
              <Switch
                checked={backupForm.includeProducts}
                onChange={(e) => setBackupForm({ ...backupForm, includeProducts: e.target.checked })}
              />
            }
            label="Stokvel Products"
          />

          <FormControlLabel
            control={
              <Switch
                checked={backupForm.includeConfig}
                onChange={(e) => setBackupForm({ ...backupForm, includeConfig: e.target.checked })}
              />
            }
            label="System Configuration"
          />

          <TextField
            fullWidth
            label="Backup Password (Optional)"
            type="password"
            value={backupForm.password}
            onChange={(e) => setBackupForm({ ...backupForm, password: e.target.value })}
            helperText="Optional password to encrypt backup file"
          />

          <Alert severity="info">
            <Typography variant="body2">
              Backup will be downloaded as a JSON file. Keep this file safe for future restoration.
            </Typography>
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenBackupDialog(false)}>Cancel</Button>
        <Button 
          variant="contained"
          onClick={handleBackupNow}
        >
          Create Backup
        </Button>
      </DialogActions>
    </Dialog>
  );

  const ImportDialog = () => (
    <Dialog open={openImportDialog} onClose={() => setOpenImportDialog(false)} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1}>
          <CloudUpload color="primary" />
          <Typography variant="h6">Import Data</Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <Box sx={{ 
            border: '2px dashed', 
            borderColor: 'grey.400',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
            cursor: 'pointer',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'action.hover',
            }
          }}>
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              style={{ display: 'none' }}
              id="import-file-input"
            />
            <label htmlFor="import-file-input">
              <CloudUpload sx={{ fontSize: 48, color: 'grey.500', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Click to upload backup file
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Upload a JSON backup file to restore data
              </Typography>
              <Button
                variant="outlined"
                component="span"
                sx={{ mt: 2 }}
              >
                Select File
              </Button>
            </label>
          </Box>

          {importFile && (
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" fontWeight={600}>
                    {importFile.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {(importFile.size / 1024).toFixed(2)} KB
                  </Typography>
                </Box>
                <IconButton
                  size="small"
                  onClick={() => {
                    setImportFile(null);
                    setImportData(null);
                  }}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Stack>
            </Paper>
          )}

          {importData && (
            <Alert severity="warning">
              <Typography variant="body2">
                <strong>Warning:</strong> Importing data will merge with existing data. 
                This action cannot be undone. Make sure you have a backup before proceeding.
              </Typography>
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenImportDialog(false)}>Cancel</Button>
        <Button 
          variant="contained"
          onClick={executeImport}
          disabled={!importData}
        >
          Import Data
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
            background: 'linear-gradient(135deg, #434343 0%, #000000 100%)',
            color: 'white',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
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
                ⚙️ Admin Dashboard
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Manage system configuration, members, stokvel products, and financial operations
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
                onClick={() => setOpenBackupDialog(true)}
                startIcon={<Backup />}
                sx={{
                  bgcolor: 'white',
                  color: 'grey.900',
                  fontWeight: 600,
                  '&:hover': { 
                    bgcolor: 'grey.100',
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.3s',
                }}
              >
                Backup System
              </Button>
            </Stack>
          </Stack>
          
          {/* Navigation Tabs */}
          <Box sx={{ mt: 3 }}>
            <Tabs 
              value={activeTab} 
              onChange={(e, newValue) => setActiveTab(newValue)}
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
                icon={<DashboardIcon sx={{ mb: 0.5 }} />}
                iconPosition="start"
                label="Overview" 
              />
              <Tab 
                icon={<People sx={{ mb: 0.5 }} />}
                iconPosition="start"
                label="Members" 
              />
              <Tab 
                icon={<Settings sx={{ mb: 0.5 }} />}
                iconPosition="start"
                label="System Config" 
              />
              <Tab 
                icon={<Store sx={{ mb: 0.5 }} />}
                iconPosition="start"
                label="Stokvel Products" 
              />
            </Tabs>
          </Box>
        </Paper>
      </Grow>

      {/* Main Content */}
      {loading ? renderLoadingState() : (
        <>
          {activeTab === 0 && renderAdminOverview()}
          {activeTab === 1 && renderUserManagement()}
          {activeTab === 2 && renderSystemConfiguration()}
          {activeTab === 3 && renderStokvelProducts()}
        </>
      )}

      {/* Dialogs */}
      <CreateProductDialog />
      <EditProductDialog />
      <JoinProductDialog />
      <SendNotificationDialog />
      <ConfigDialog />
      <BackupDialog />
      <ImportDialog />

      {/* Floating Action Button for quick actions */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{
          position: 'fixed',
          bottom: 32,
          right: 32,
          width: 56,
          height: 56,
          boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
        }}
        onClick={() => setOpenCreateProductDialog(true)}
      >
        <Add />
      </Fab>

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
          sx={{ borderRadius: 2, minWidth: 300 }}
        >
          {snackbarMessage}0
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Admin;