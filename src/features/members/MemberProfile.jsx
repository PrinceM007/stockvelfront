import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  IconButton,
  Stack,
  Divider,
  Avatar,
  alpha,
  useTheme,
  Breadcrumbs,
  Link,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  InputAdornment,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Tooltip,
  Badge,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemAvatar,
  CardHeader,
  CardActions,
  Skeleton,
  Fade,
  Grow,
  Slide,
  Menu,
  Collapse,
  AlertTitle,
  TabContext,
  TabPanel,
  Box as MuiBox,
  Autocomplete,
  FormControlLabel,
  Switch,
  InputLabel,
  Select,
  FormControl,
  Radio,
  RadioGroup,
  FormLabel,
  FormGroup,
  Checkbox,
  Slider,
  Rating,
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  AccountBalance,
  Payment,
  Receipt,
  Visibility,
  AttachMoney,
  CalendarToday,
  Phone,
  Email,
  Person,
  Delete,
  Share,
  Print,
  Download,
  MoreVert,
  Add,
  CreditCard,
  History,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Warning,
  Info,
  ArrowForward,
  QrCode,
  WhatsApp,
  Chat,
  VideoCall,
  AccountBalanceWallet,
  Savings,
  MonetizationOn,
  Wallet,
  LocalAtm,
  AccountCircle,
  ContactMail,
  ContactPhone,
  Home,
  Work,
  School,
  Cake,
  Fingerprint,
  Security,
  AdminPanelSettings,
  HowToReg,
  PendingActions,
  Cancel,
  Block,
  Send,
  Telegram,
  LinkedIn,
  Twitter,
  Facebook,
  Instagram,
  Public,
  Language,
  Translate,
  Notifications,
  NotificationsActive,
  NotificationsOff,
  Star,
  StarBorder,
  Favorite,
  FavoriteBorder,
  ThumbUp,
  ThumbDown,
  Comment,
  Forum,
  Groups,
  Diversity3,
  FamilyRestroom,
  EmojiPeople,
  Handshake,
  VolunteerActivism,
  Paid,
  TrendingFlat,
  BarChart,
  PieChart,
  ShowChart,
  MultilineChart,
  Timeline,
  DataUsage,
  Insights,
  Score,
  Functions,
  Calculate,
  Numbers,
  Tag,
  Label,
  Category,
  Class,
  Apps,
  Widgets,
  DashboardCustomize,
  Tune,
  Settings,
  Build,
  Engineering,
  Construction,
  Handyman,
  FlashOn,
  Dashboard as DashboardIcon,
  People,
  Refresh,
  Error as ErrorIcon,
  ExpandMore,
  ExpandLess,
  ContentCopy,
  FileCopy,
  Description,
  NoteAdd,
  ReceiptLong,
  AccountTree,
  CompareArrows,
  AccountBox,
  ContactPage,
  Badge as BadgeIcon,
  CardMembership,
  MilitaryTech,
  WorkspacePremium,
  EmojiEvents,
  Workspaces,
  AutoGraph,
  Schema,
  Hub,
  AccountBalance as AccountBalanceIcon,
  CreditScore,
  Calculate as CalculateIcon,
  Functions as FunctionsIcon,
  Percent,
  RequestQuote,
  CurrencyExchange,
  PriceChange,
  Payments,
  RequestPage,
  Article,
  Description as DescriptionIcon,
  Summarize,
  Analytics,
  QueryStats,
  Assessment,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Equalizer,
  DonutLarge,
  DonutSmall,
  Timeline as TimelineIcon,
  ShowChart as ShowChartIcon,
  StackedLineChart,
  MultilineChart as MultilineChartIcon,
  ScatterPlot,
  BubbleChart,
  CandlestickChart,
  StackedBarChart,

} from '@mui/icons-material';
import { membersService } from '../../services/members.service';
import { bankAccountsService } from '../../services/bankAccounts.service';
import { contributionsService } from '../../services/contributions.service';
import { invoicesService } from '../../services/invoices.service';
import { format, parseISO, differenceInDays, isWithinInterval, subMonths } from 'date-fns';

const MemberProfile = () => {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State Management
  const [member, setMember] = useState(null);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [addContributionDialog, setAddContributionDialog] = useState(false);
  const [addBankAccountDialog, setAddBankAccountDialog] = useState(false);
  const [generateInvoiceDialog, setGenerateInvoiceDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [moreMenuAnchor, setMoreMenuAnchor] = useState(null);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [showAdvancedStats, setShowAdvancedStats] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    contact: true,
    accounts: true,
    recentActivity: true,
    stats: false,
  });

  // New Contribution State
  const [newContribution, setNewContribution] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    paymentMethod: 'bank_transfer',
    reference: `CONT-${Date.now().toString().slice(-6)}`,
    category: 'monthly',
    notes: '',
  });

  // New Bank Account State
  const [newBankAccount, setNewBankAccount] = useState({
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    accountType: 'savings',
    branchCode: '',
    isActive: true,
    isPrimary: false,
  });

  // Stats State
  const [stats, setStats] = useState({
    totalContributions: 0,
    totalInvoiced: 0,
    totalPaid: 0,
    amountDue: 0,
    averageContribution: 0,
    lastContributionDate: null,
    contributionCount: 0,
    monthlyAverage: 0,
    contributionTrend: 'stable', // 'up', 'down', 'stable'
    daysSinceLastPayment: 0,
    paymentCompliance: 100, // percentage
    nextPaymentDue: null,
    contributionFrequency: 'monthly',
  });

  // Advanced Stats
  const [advancedStats, setAdvancedStats] = useState({
    totalMonthsActive: 0,
    totalYearsActive: 0,
    contributionHistory: [],
    monthlyBreakdown: {},
    yearlyBreakdown: {},
    paymentPattern: {},
    predictedNextContribution: null,
    financialHealthScore: 85,
    riskLevel: 'low', // 'low', 'medium', 'high'
    memberValueScore: 0,
  });

  // Effects
  useEffect(() => {
    fetchMemberData();
  }, [id]);

  useEffect(() => {
    if (member && contributions.length > 0) {
      calculateStats();
      calculateAdvancedStats();
    }
  }, [member, contributions, invoices]);

  // API Functions
  const fetchMemberData = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      setError('');
      
      const [memberData, accountsData, contributionsData, invoicesData] = await Promise.all([
        membersService.getMember(id),
        bankAccountsService.getBankAccountsByMember(id),
        contributionsService.getContributionsByMember(id),
        invoicesService.getInvoicesByMember(id)
      ]);
      
      if (!memberData) {
        throw new Error('Member not found');
      }
      
      setMember(memberData);
      setBankAccounts(Array.isArray(accountsData) ? accountsData : []);
      setContributions(Array.isArray(contributionsData) ? contributionsData : []);
      setInvoices(Array.isArray(invoicesData) ? invoicesData : []);
      
      if (!silent) {
        showNotification('Member data loaded successfully', 'success');
      }
      
    } catch (error) {
      console.error('Error fetching member data:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load member data';
      setError(errorMessage);
      
      if (!silent) {
        showNotification(errorMessage, 'error');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchMemberData(true);
  };

  // Helper Functions
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'R 0.00';
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString, includeTime = false) => {
    if (!dateString) return 'N/A';
    try {
      const date = parseISO(dateString);
      return format(date, includeTime ? 'PPpp' : 'PP');
    } catch (error) {
      return dateString;
    }
  };

  const formatRelativeDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = parseISO(dateString);
      const now = new Date();
      const daysDiff = differenceInDays(now, date);
      
      if (daysDiff === 0) return 'Today';
      if (daysDiff === 1) return 'Yesterday';
      if (daysDiff < 7) return `${daysDiff} days ago`;
      if (daysDiff < 30) return `${Math.floor(daysDiff / 7)} weeks ago`;
      if (daysDiff < 365) return `${Math.floor(daysDiff / 30)} months ago`;
      return `${Math.floor(daysDiff / 365)} years ago`;
    } catch (error) {
      return dateString;
    }
  };

  const calculateStats = () => {
    const totalContributions = contributions.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
    const totalInvoiced = invoices.reduce((sum, i) => sum + (parseFloat(i.totalAmount) || 0), 0);
    const totalPaid = invoices.reduce((sum, i) => sum + (parseFloat(i.amountPaid) || 0), 0);
    const amountDue = totalInvoiced - totalPaid;
    const averageContribution = contributions.length > 0 ? totalContributions / contributions.length : 0;
    
    const lastContribution = [...contributions]
      .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt))[0];
    
    const monthlyAverage = contributions.length > 0 ? totalContributions / (contributions.length / 12) : 0;
    
    // Calculate trend
    const lastMonth = subMonths(new Date(), 1);
    const recentContributions = contributions.filter(c => 
      new Date(c.date || c.createdAt) >= lastMonth
    );
    const previousContributions = contributions.filter(c => 
      new Date(c.date || c.createdAt) < lastMonth
    );
    
    const recentTotal = recentContributions.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
    const previousTotal = previousContributions.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
    
    let contributionTrend = 'stable';
    if (recentTotal > previousTotal * 1.1) contributionTrend = 'up';
    else if (recentTotal < previousTotal * 0.9) contributionTrend = 'down';
    
    // Calculate days since last payment
    const daysSinceLastPayment = lastContribution ? 
      differenceInDays(new Date(), new Date(lastContribution.date || lastContribution.createdAt)) : 
      0;
    
    // Calculate payment compliance
    const totalExpectedMonths = member.joinedAt ? 
      differenceInDays(new Date(), new Date(member.joinedAt)) / 30 : 12;
    const paymentCompliance = Math.min(100, (contributions.length / totalExpectedMonths) * 100);
    
    // Predict next payment due
    const nextPaymentDue = lastContribution ? 
      new Date(new Date(lastContribution.date || lastContribution.createdAt).setMonth(
        new Date(lastContribution.date || lastContribution.createdAt).getMonth() + 1
      )) : 
      new Date();
    
    setStats({
      totalContributions,
      totalInvoiced,
      totalPaid,
      amountDue,
      averageContribution,
      lastContributionDate: lastContribution?.date || lastContribution?.createdAt,
      contributionCount: contributions.length,
      monthlyAverage,
      contributionTrend,
      daysSinceLastPayment,
      paymentCompliance,
      nextPaymentDue,
      contributionFrequency: contributions.length > 6 ? 'monthly' : 'irregular',
    });
  };

  const calculateAdvancedStats = () => {
    if (!member || contributions.length === 0) return;
    
    // Calculate months/years active
    const joinDate = member.joinedAt ? new Date(member.joinedAt) : new Date();
    const now = new Date();
    const totalMonthsActive = Math.max(1, 
      (now.getFullYear() - joinDate.getFullYear()) * 12 + 
      (now.getMonth() - joinDate.getMonth())
    );
    const totalYearsActive = totalMonthsActive / 12;
    
    // Group contributions by month/year
    const monthlyBreakdown = {};
    const yearlyBreakdown = {};
    
    contributions.forEach(contribution => {
      const date = new Date(contribution.date || contribution.createdAt);
      const monthYear = format(date, 'MMM yyyy');
      const year = format(date, 'yyyy');
      
      monthlyBreakdown[monthYear] = (monthlyBreakdown[monthYear] || 0) + (parseFloat(contribution.amount) || 0);
      yearlyBreakdown[year] = (yearlyBreakdown[year] || 0) + (parseFloat(contribution.amount) || 0);
    });
    
    // Calculate payment pattern
    const paymentPattern = {
      onTime: contributions.filter(c => {
        const invoice = invoices.find(i => i.memberId === id);
        if (!invoice || !invoice.dueDate) return false;
        const paymentDate = new Date(c.date || c.createdAt);
        const dueDate = new Date(invoice.dueDate);
        return paymentDate <= dueDate;
      }).length,
      late: contributions.filter(c => {
        const invoice = invoices.find(i => i.memberId === id);
        if (!invoice || !invoice.dueDate) return false;
        const paymentDate = new Date(c.date || c.createdAt);
        const dueDate = new Date(invoice.dueDate);
        return paymentDate > dueDate;
      }).length,
      early: contributions.filter(c => {
        const invoice = invoices.find(i => i.memberId === id);
        if (!invoice || !invoice.dueDate) return false;
        const paymentDate = new Date(c.date || c.createdAt);
        const dueDate = new Date(invoice.dueDate);
        return differenceInDays(dueDate, paymentDate) > 7;
      }).length,
    };
    
    // Predict next contribution (simple average of intervals)
    const sortedContributions = [...contributions]
      .sort((a, b) => new Date(a.date || a.createdAt) - new Date(b.date || b.createdAt));
    
    let totalInterval = 0;
    for (let i = 1; i < sortedContributions.length; i++) {
      const prevDate = new Date(sortedContributions[i-1].date || sortedContributions[i-1].createdAt);
      const currDate = new Date(sortedContributions[i].date || sortedContributions[i].createdAt);
      totalInterval += differenceInDays(currDate, prevDate);
    }
    
    const avgInterval = sortedContributions.length > 1 ? 
      totalInterval / (sortedContributions.length - 1) : 30;
    
    const lastContributionDate = new Date(
      sortedContributions[sortedContributions.length - 1].date || 
      sortedContributions[sortedContributions.length - 1].createdAt
    );
    
    const predictedNextContribution = new Date(
      lastContributionDate.setDate(lastContributionDate.getDate() + avgInterval)
    );
    
    // Calculate financial health score (0-100)
    const paymentTimelinessScore = (paymentPattern.onTime / contributions.length) * 40;
    const consistencyScore = (stats.paymentCompliance / 100) * 30;
    const amountScore = Math.min(30, (stats.totalContributions / (stats.monthlyAverage * 12)) * 30);
    const financialHealthScore = Math.round(paymentTimelinessScore + consistencyScore + amountScore);
    
    // Determine risk level
    let riskLevel = 'low';
    if (financialHealthScore < 60) riskLevel = 'high';
    else if (financialHealthScore < 80) riskLevel = 'medium';
    
    // Calculate member value score
    const memberValueScore = Math.round(
      (stats.totalContributions * 0.4) + 
      (contributions.length * 2) + 
      (financialHealthScore * 0.3)
    );
    
    setAdvancedStats({
      totalMonthsActive,
      totalYearsActive,
      contributionHistory: contributions,
      monthlyBreakdown,
      yearlyBreakdown,
      paymentPattern,
      predictedNextContribution,
      financialHealthScore,
      riskLevel,
      memberValueScore,
    });
  };

  const getStatusColor = (status) => {
    const statusMap = {
      'active': 'success',
      'active': 'success',
      'paid': 'success',
      'completed': 'success',
      'pending': 'warning',
      'processing': 'warning',
      'inactive': 'error',
      'overdue': 'error',
      'cancelled': 'error',
      'failed': 'error',
      'draft': 'default',
      'new': 'info',
    };
    return statusMap[status?.toLowerCase()] || 'default';
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  const getMemberGrade = () => {
    if (!contributions || contributions.length === 0) return { grade: 'New', color: theme.palette.info.main, icon: <StarBorder /> };
    
    const contributionCount = contributions.length;
    const totalAmount = stats.totalContributions;
    
    if (totalAmount >= 50000 || contributionCount >= 100) 
      return { grade: 'Platinum', color: '#E5E4E2', icon: <WorkspacePremium /> };
    if (totalAmount >= 25000 || contributionCount >= 50) 
      return { grade: 'Gold', color: '#FFD700', icon: <MilitaryTech /> };
    if (totalAmount >= 10000 || contributionCount >= 25) 
      return { grade: 'Silver', color: '#C0C0C0', icon: <EmojiEvents /> };
    if (totalAmount >= 5000 || contributionCount >= 10) 
      return { grade: 'Bronze', color: '#CD7F32', icon: <WorkspacePremium /> };
    return { grade: 'Member', color: theme.palette.primary.main, icon: <BadgeIcon /> };
  };

  const showNotification = (message, severity = 'info') => {
    setSuccessMessage(message);
    // You could use a snackbar or toast notification here
    console.log(`${severity.toUpperCase()}: ${message}`);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showNotification('Copied to clipboard', 'success');
    });
  };

  const exportMemberData = async () => {
    try {
      setExportLoading(true);
      
      const data = {
        member,
        stats,
        advancedStats,
        contributions,
        invoices,
        bankAccounts,
        exportedAt: new Date().toISOString(),
      };
      
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `member-${member.firstName}-${member.lastName}-${format(new Date(), 'yyyy-MM-dd')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showNotification('Data exported successfully', 'success');
    } catch (error) {
      showNotification('Failed to export data', 'error');
    } finally {
      setExportLoading(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const { grade, color: gradeColor, icon: gradeIcon } = getMemberGrade();

  // Action Handlers
  const handleAddContribution = async () => {
    try {
      const contribution = await contributionsService.createContribution({
        ...newContribution,
        memberId: id,
        amount: parseFloat(newContribution.amount),
        status: 'completed',
      });
      
      setContributions(prev => [contribution, ...prev]);
      setAddContributionDialog(false);
      setNewContribution({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        paymentMethod: 'bank_transfer',
        reference: `CONT-${Date.now().toString().slice(-6)}`,
        category: 'monthly',
        notes: '',
      });
      
      showNotification('Contribution added successfully', 'success');
      
    } catch (error) {
      console.error('Error adding contribution:', error);
      showNotification('Failed to add contribution', 'error');
    }
  };

  const handleAddBankAccount = async () => {
    try {
      const account = await bankAccountsService.createBankAccount({
        ...newBankAccount,
        memberId: id,
      });
      
      setBankAccounts(prev => [account, ...prev]);
      setAddBankAccountDialog(false);
      setNewBankAccount({
        bankName: '',
        accountHolderName: '',
        accountNumber: '',
        accountType: 'savings',
        branchCode: '',
        isActive: true,
        isPrimary: false,
      });
      
      showNotification('Bank account added successfully', 'success');
      
    } catch (error) {
      console.error('Error adding bank account:', error);
      showNotification('Failed to add bank account', 'error');
    }
  };

  const handleDeleteMember = async () => {
    try {
      await membersService.deleteMember(id);
      showNotification('Member deleted successfully', 'success');
      navigate('/members', { 
        state: { message: 'Member deleted successfully' }
      });
    } catch (error) {
      console.error('Error deleting member:', error);
      showNotification('Failed to delete member', 'error');
    }
  };

  const handleGenerateInvoice = async () => {
    try {
      // Implementation for generating invoice
      showNotification('Invoice generated successfully', 'success');
      setGenerateInvoiceDialog(false);
      fetchMemberData(true);
    } catch (error) {
      console.error('Error generating invoice:', error);
      showNotification('Failed to generate invoice', 'error');
    }
  };

  // Speed Dial Actions
  const speedDialActions = [
    { 
      icon: <QrCode />, 
      name: 'Generate QR', 
      action: () => showNotification('QR generation coming soon', 'info') 
    },
    { 
      icon: <Print />, 
      name: 'Print Profile', 
      action: () => window.print() 
    },
    { 
      icon: <Share />, 
      name: 'Share Profile', 
      action: () => showNotification('Share feature coming soon', 'info') 
    },
    { 
      icon: <Email />, 
      name: 'Send Email', 
      action: () => window.location.href = `mailto:${member.email}` 
    },
    { 
      icon: <WhatsApp />, 
      name: 'Send WhatsApp', 
      action: () => window.open(`https://wa.me/${member.phone?.replace(/\D/g, '')}`, '_blank') 
    },
    { 
      icon: <Download />, 
      name: 'Export Data', 
      action: exportMemberData 
    },
  ];

  // Loading State
  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Stack spacing={3}>
          {/* Header Skeleton */}
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Stack direction="row" spacing={3} alignItems="center">
              <Skeleton variant="circular" width={100} height={100} />
              <Box flex={1}>
                <Skeleton variant="text" width="60%" height={40} />
                <Skeleton variant="text" width="40%" height={24} sx={{ mt: 1 }} />
                <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                  <Skeleton variant="rectangular" width={100} height={32} sx={{ borderRadius: 16 }} />
                  <Skeleton variant="rectangular" width={120} height={32} sx={{ borderRadius: 16 }} />
                </Stack>
              </Box>
            </Stack>
          </Paper>

          {/* Stats Skeleton */}
          <Grid container spacing={3}>
            {[...Array(4)].map((_, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 3 }} />
              </Grid>
            ))}
          </Grid>

          {/* Content Skeleton */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 3 }} />
            </Grid>
            <Grid item xs={12} md={8}>
              <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 3 }} />
            </Grid>
          </Grid>
        </Stack>
      </Container>
    );
  }

  // Error State
  if (!member || error) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert 
          severity="error" 
          sx={{ 
            mb: 3, 
            borderRadius: 3,
            '& .MuiAlert-icon': { alignItems: 'center' }
          }}
          action={
            <Stack direction="row" spacing={1}>
              <Button 
                color="inherit" 
                size="small"
                onClick={() => navigate('/members')}
              >
                Back to Members
              </Button>
              <Button 
                color="inherit" 
                size="small"
                onClick={fetchMemberData}
              >
                Retry
              </Button>
            </Stack>
          }
        >
          <AlertTitle>Error Loading Member</AlertTitle>
          {error || 'Member not found or has been removed'}
        </Alert>
        
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
          <ErrorIcon sx={{ fontSize: 80, color: 'error.light', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Unable to load member profile
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            The member profile you're trying to access may have been removed or you don't have permission to view it.
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button
              variant="contained"
              onClick={() => navigate('/members')}
              startIcon={<ArrowBack />}
            >
              Back to Members
            </Button>
            <Button
              variant="outlined"
              onClick={fetchMemberData}
              startIcon={<Refresh />}
            >
              Try Again
            </Button>
          </Stack>
        </Card>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Success Message */}
      {successMessage && (
        <Fade in={!!successMessage}>
          <Alert 
            severity="success" 
            sx={{ 
              mb: 3, 
              borderRadius: 3,
              position: 'sticky',
              top: 20,
              zIndex: 1000,
            }}
            onClose={() => setSuccessMessage('')}
          >
            {successMessage}
          </Alert>
        </Fade>
      )}

      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link
          component={RouterLink}
          to="/dashboard"
          color="inherit"
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center' }}
        >
          <DashboardIcon sx={{ mr: 0.5, fontSize: 20 }} />
          Dashboard
        </Link>
        <Link
          component={RouterLink}
          to="/members"
          color="inherit"
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center' }}
        >
          <People sx={{ mr: 0.5, fontSize: 20 }} />
          Members
        </Link>
        <Typography color="text.primary" sx={{ display: 'flex', alignItems: 'center' }}>
          <Person sx={{ mr: 0.5, fontSize: 20 }} />
          {member.firstName} {member.lastName}
        </Typography>
      </Breadcrumbs>

      {/* Header Section */}
      <Grow in={true} timeout={500}>
        <Paper 
          elevation={0}
          sx={{ 
            mb: 4, 
            p: 3, 
            borderRadius: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              right: 0,
              width: '200px',
              height: '200px',
              background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.1)} 0%, transparent 70%)`,
            }
          }}
        >
          <Grid container alignItems="center" spacing={3}>
            <Grid item xs={12} md={8}>
              <Stack direction="row" spacing={3} alignItems="center">
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: theme.palette.primary.main,
                    fontSize: 36,
                    fontWeight: 800,
                    border: `4px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                    position: 'relative',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      top: -4,
                      left: -4,
                      right: -4,
                      bottom: -4,
                      borderRadius: '50%',
                      border: `2px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                    }
                  }}
                >
                  {getInitials(member.firstName, member.lastName)}
                </Avatar>
                
                <Box flex={1}>
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="h4" component="h1" fontWeight={800}>
                      {member.firstName} {member.lastName}
                    </Typography>
                    <Chip
                      icon={gradeIcon}
                      label={grade}
                      size="small"
                      sx={{
                        bgcolor: alpha(gradeColor, 0.2),
                        color: gradeColor,
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        '& .MuiChip-icon': {
                          color: gradeColor,
                        }
                      }}
                    />
                  </Stack>
                  
                  <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                    <Chip
                      icon={member.isActive ? <CheckCircle /> : <Cancel />}
                      label={member.isActive ? 'Active Member' : 'Inactive'}
                      color={member.isActive ? 'success' : 'error'}
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      <strong>ID:</strong> {member.id?.slice(0, 8)}...
                      <IconButton 
                        size="small" 
                        onClick={() => copyToClipboard(member.id)}
                        sx={{ ml: 0.5 }}
                      >
                        {copied ? <CheckCircle fontSize="small" /> : <ContentCopy fontSize="small" />}
                      </IconButton>
                    </Typography>
                    {member.joinedAt && (
                      <Typography variant="body2" color="text.secondary">
                        <strong>Joined:</strong> {formatDate(member.joinedAt)}
                      </Typography>
                    )}
                    {member.role && (
                      <Chip
                        label={member.role}
                        size="small"
                        variant="outlined"
                        color="primary"
                      />
                    )}
                  </Stack>
                  
                  <Stack direction="row" spacing={3} sx={{ mt: 2 }}>
                    <Tooltip title="Send Email">
                      <IconButton
                        size="small"
                        sx={{ 
                          bgcolor: 'grey.100',
                          '&:hover': { bgcolor: 'grey.300' }
                        }}
                        href={`mailto:${member.email}`}
                      >
                        <Email fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {member.phone && (
                      <Tooltip title="Call">
                        <IconButton
                          size="small"
                          sx={{ 
                            bgcolor: 'grey.100',
                            '&:hover': { bgcolor: 'grey.300' }
                          }}
                          href={`tel:${member.phone}`}
                        >
                          <Phone fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Send WhatsApp">
                      <IconButton
                        size="small"
                        sx={{ 
                          bgcolor: 'grey.100',
                          '&:hover': { bgcolor: 'grey.300' }
                        }}
                        href={`https://wa.me/${member.phone?.replace(/\D/g, '')}`}
                        target="_blank"
                      >
                        <WhatsApp fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Copy Profile Link">
                      <IconButton
                        size="small"
                        sx={{ 
                          bgcolor: 'grey.100',
                          '&:hover': { bgcolor: 'grey.300' }
                        }}
                        onClick={() => copyToClipboard(window.location.href)}
                      >
                        {copied ? <CheckCircle fontSize="small" /> : <Link fontSize="small" />}
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Box>
              </Stack>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Tooltip title="Refresh">
                  <IconButton
                    onClick={handleRefresh}
                    disabled={refreshing}
                    sx={{ 
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 2,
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
                  variant="outlined"
                  startIcon={<ArrowBack />}
                  onClick={() => navigate('/members')}
                  sx={{ borderRadius: 2 }}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Edit />}
                  onClick={() => navigate(`/members/${id}/edit`)}
                  sx={{ 
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  }}
                >
                  Edit Profile
                </Button>
                <IconButton
                  onClick={(e) => setMoreMenuAnchor(e.currentTarget)}
                  sx={{ 
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 2,
                  }}
                >
                  <MoreVert />
                </IconButton>
              </Stack>
            </Grid>
          </Grid>
        </Paper>
      </Grow>

      {/* Stats Cards */}
      <Slide direction="up" in={true} timeout={700}>
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h6" fontWeight={600}>
              Financial Overview
            </Typography>
            <Button
              size="small"
              startIcon={showAdvancedStats ? <ExpandLess /> : <ExpandMore />}
              onClick={() => setShowAdvancedStats(!showAdvancedStats)}
              sx={{ borderRadius: 2 }}
            >
              {showAdvancedStats ? 'Show Less' : 'Show More'}
            </Button>
          </Stack>
          
          <Grid container spacing={3} sx={{ mb: showAdvancedStats ? 3 : 0 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                height: '100%',
                borderRadius: 3,
                borderLeft: `4px solid ${theme.palette.primary.main}`,
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[8],
                }
              }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Total Contributions
                      </Typography>
                      <Typography variant="h4" fontWeight={800} sx={{ color: theme.palette.primary.main }}>
                        {formatCurrency(stats.totalContributions)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {stats.contributionCount} contributions • {formatCurrency(stats.averageContribution)} avg
                      </Typography>
                    </Box>
                    <Avatar sx={{ 
                      bgcolor: alpha(theme.palette.primary.main, 0.1), 
                      color: theme.palette.primary.main 
                    }}>
                      <AttachMoney />
                    </Avatar>
                  </Stack>
                  <LinearProgress 
                    variant="determinate" 
                    value={Math.min((stats.totalContributions / (stats.totalInvoiced || 1)) * 100, 100)}
                    sx={{ 
                      mt: 2, 
                      height: 6, 
                      borderRadius: 3,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      '& .MuiLinearProgress-bar': {
                        bgcolor: theme.palette.primary.main
                      }
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                height: '100%',
                borderRadius: 3,
                borderLeft: `4px solid ${theme.palette.success.main}`,
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[8],
                }
              }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Total Invoiced
                      </Typography>
                      <Typography variant="h4" fontWeight={800} sx={{ color: theme.palette.success.main }}>
                        {formatCurrency(stats.totalInvoiced)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {invoices.length} invoices • {formatCurrency(stats.totalPaid)} paid
                      </Typography>
                    </Box>
                    <Avatar sx={{ 
                      bgcolor: alpha(theme.palette.success.main, 0.1), 
                      color: theme.palette.success.main 
                    }}>
                      <Receipt />
                    </Avatar>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                height: '100%',
                borderRadius: 3,
                borderLeft: `4px solid ${theme.palette.warning.main}`,
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[8],
                }
              }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Amount Due
                      </Typography>
                      <Typography 
                        variant="h4" 
                        fontWeight={800} 
                        sx={{ 
                          color: stats.amountDue > 0 ? theme.palette.warning.main : theme.palette.success.main 
                        }}
                      >
                        {formatCurrency(stats.amountDue)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {stats.amountDue > 0 ? `${stats.daysSinceLastPayment} days since last payment` : 'All paid'}
                      </Typography>
                    </Box>
                    <Avatar sx={{ 
                      bgcolor: alpha(
                        stats.amountDue > 0 ? theme.palette.warning.main : theme.palette.success.main, 
                        0.1
                      ), 
                      color: stats.amountDue > 0 ? theme.palette.warning.main : theme.palette.success.main 
                    }}>
                      {stats.amountDue > 0 ? <Warning /> : <CheckCircle />}
                    </Avatar>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                height: '100%',
                borderRadius: 3,
                borderLeft: `4px solid ${theme.palette.info.main}`,
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[8],
                }
              }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Financial Health
                      </Typography>
                      <Typography variant="h4" fontWeight={800} sx={{ color: theme.palette.info.main }}>
                        {advancedStats.financialHealthScore}/100
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {advancedStats.riskLevel.toUpperCase()} risk • {stats.paymentCompliance.toFixed(0)}% compliance
                      </Typography>
                    </Box>
                    <Avatar sx={{ 
                      bgcolor: alpha(theme.palette.info.main, 0.1), 
                      color: theme.palette.info.main 
                    }}>
                      <ShowChart />
                    </Avatar>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Advanced Stats */}
          {showAdvancedStats && (
            <Collapse in={showAdvancedStats}>
              <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ borderRadius: 3, bgcolor: alpha(theme.palette.primary.main, 0.02) }}>
                    <CardContent>
                      <Stack spacing={1}>
                        <Typography variant="caption" color="text.secondary">
                          Monthly Average
                        </Typography>
                        <Typography variant="h6" fontWeight={700}>
                          {formatCurrency(stats.monthlyAverage)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatCurrency(stats.averageContribution)} per contribution
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ borderRadius: 3, bgcolor: alpha(theme.palette.success.main, 0.02) }}>
                    <CardContent>
                      <Stack spacing={1}>
                        <Typography variant="caption" color="text.secondary">
                          Contribution Trend
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                          {stats.contributionTrend === 'up' ? (
                            <TrendingUp sx={{ color: 'success.main' }} />
                          ) : stats.contributionTrend === 'down' ? (
                            <TrendingDown sx={{ color: 'error.main' }} />
                          ) : (
                            <TrendingFlat sx={{ color: 'warning.main' }} />
                          )}
                          <Typography variant="h6" fontWeight={700}>
                            {stats.contributionTrend.toUpperCase()}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          Based on recent activity
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ borderRadius: 3, bgcolor: alpha(theme.palette.warning.main, 0.02) }}>
                    <CardContent>
                      <Stack spacing={1}>
                        <Typography variant="caption" color="text.secondary">
                          Last Payment
                        </Typography>
                        <Typography variant="h6" fontWeight={700}>
                          {stats.lastContributionDate ? formatRelativeDate(stats.lastContributionDate) : 'N/A'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {stats.lastContributionDate ? formatDate(stats.lastContributionDate) : 'No payments yet'}
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ borderRadius: 3, bgcolor: alpha(theme.palette.info.main, 0.02) }}>
                    <CardContent>
                      <Stack spacing={1}>
                        <Typography variant="caption" color="text.secondary">
                          Member Value Score
                        </Typography>
                        <Typography variant="h6" fontWeight={700}>
                          {advancedStats.memberValueScore}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Based on contributions & compliance
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Collapse>
          )}
        </Box>
      </Slide>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column - Member Details */}
        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            {/* Contact Information Card */}
            <Card sx={{ borderRadius: 3 }}>
              <CardHeader
                title={
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" fontWeight={600}>
                      Contact Information
                    </Typography>
                    <IconButton size="small" onClick={() => toggleSection('contact')}>
                      {expandedSections.contact ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Stack>
                }
                avatar={
                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                    <ContactMail />
                  </Avatar>
                }
              />
              <Collapse in={expandedSections.contact}>
                <CardContent>
                  <List dense disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon>
                        <Email sx={{ color: 'text.secondary' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography variant="body2">{member.email || 'N/A'}</Typography>
                            <IconButton size="small" onClick={() => copyToClipboard(member.email)}>
                              <ContentCopy fontSize="small" />
                            </IconButton>
                          </Stack>
                        }
                        secondary="Email Address"
                      />
                    </ListItem>
                    <Divider component="li" sx={{ my: 1 }} />
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon>
                        <Phone sx={{ color: 'text.secondary' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography variant="body2">{member.phone || 'N/A'}</Typography>
                            {member.phone && (
                              <IconButton size="small" onClick={() => copyToClipboard(member.phone)}>
                                <ContentCopy fontSize="small" />
                              </IconButton>
                            )}
                          </Stack>
                        }
                        secondary="Phone Number"
                      />
                    </ListItem>
                    <Divider component="li" sx={{ my: 1 }} />
                    {member.joinedAt && (
                      <>
                        <ListItem sx={{ px: 0 }}>
                          <ListItemIcon>
                            <CalendarToday sx={{ color: 'text.secondary' }} />
                          </ListItemIcon>
                          <ListItemText 
                            primary={formatDate(member.joinedAt)}
                            secondary="Joined Date"
                          />
                        </ListItem>
                        <Divider component="li" sx={{ my: 1 }} />
                      </>
                    )}
                    {member.address && (
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon>
                          <Home sx={{ color: 'text.secondary' }} />
                        </ListItemIcon>
                        <ListItemText 
                          primary={member.address}
                          secondary="Address"
                        />
                      </ListItem>
                    )}
                    {member.notes && (
                      <>
                        <Divider component="li" sx={{ my: 1 }} />
                        <ListItem sx={{ px: 0 }}>
                          <ListItemIcon>
                            <Description sx={{ color: 'text.secondary' }} />
                          </ListItemIcon>
                          <ListItemText 
                            primary={member.notes}
                            secondary="Notes"
                          />
                        </ListItem>
                      </>
                    )}
                  </List>
                </CardContent>
              </Collapse>
            </Card>

            {/* Bank Accounts Card */}
            <Card sx={{ borderRadius: 3 }}>
              <CardHeader
                title={
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" fontWeight={600}>
                      Bank Accounts ({bankAccounts.length})
                    </Typography>
                    <IconButton size="small" onClick={() => toggleSection('accounts')}>
                      {expandedSections.accounts ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Stack>
                }
                avatar={
                  <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1) }}>
                    <AccountBalance />
                  </Avatar>
                }
                action={
                  <IconButton size="small" onClick={() => setAddBankAccountDialog(true)}>
                    <Add />
                  </IconButton>
                }
              />
              <Collapse in={expandedSections.accounts}>
                <CardContent>
                  {bankAccounts.length > 0 ? (
                    <Stack spacing={2}>
                      {bankAccounts.map((account, index) => (
                        <Paper 
                          key={account.id || index} 
                          sx={{ 
                            p: 2, 
                            borderRadius: 2,
                            borderLeft: `3px solid ${account.isActive ? theme.palette.success.main : theme.palette.grey[400]}`,
                            bgcolor: account.isPrimary ? alpha(theme.palette.primary.main, 0.05) : 'transparent'
                          }}
                        >
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {account.bankName || 'Unknown Bank'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {account.accountType || 'Account'} • {account.accountNumberMasked || '••••••••'}
                              </Typography>
                            </Box>
                            <Stack direction="row" spacing={1}>
                              {account.isPrimary && (
                                <Chip label="Primary" size="small" color="primary" />
                              )}
                              <Chip
                                label={account.isActive ? 'Active' : 'Inactive'}
                                size="small"
                                color={account.isActive ? 'success' : 'default'}
                              />
                            </Stack>
                          </Stack>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <AccountBalanceWallet sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        No bank accounts registered
                      </Typography>
                    </Box>
                  )}
                  <Button
                    fullWidth
                    startIcon={<Add />}
                    onClick={() => setAddBankAccountDialog(true)}
                    sx={{ mt: 2, borderRadius: 2 }}
                  >
                    Add Bank Account
                  </Button>
                </CardContent>
              </Collapse>
            </Card>

            {/* Quick Actions Card */}
            <Card sx={{ borderRadius: 3 }}>
              <CardHeader
                title="Quick Actions"
                avatar={
                  <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1) }}>
                    <FlashOn />
                  </Avatar>
                }
              />
              <CardContent>
                <Stack spacing={2}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<AttachMoney />}
                    onClick={() => setAddContributionDialog(true)}
                    sx={{ borderRadius: 2 }}
                  >
                    Add Contribution
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<AccountBalance />}
                    onClick={() => setAddBankAccountDialog(true)}
                    sx={{ borderRadius: 2 }}
                  >
                    Add Bank Account
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Receipt />}
                    onClick={() => setGenerateInvoiceDialog(true)}
                    sx={{ borderRadius: 2 }}
                  >
                    Generate Invoice
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Description />}
                    onClick={exportMemberData}
                    disabled={exportLoading}
                    sx={{ borderRadius: 2 }}
                  >
                    {exportLoading ? 'Exporting...' : 'Export Data'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Right Column - Tabs Content */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={activeTab}
                onChange={(e, newValue) => setActiveTab(newValue)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  '& .MuiTab-root': {
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '0.95rem',
                    minHeight: 60,
                    '&.Mui-selected': {
                      color: theme.palette.primary.main,
                    }
                  }
                }}
              >
                <Tab 
                  value="overview"
                  icon={<Visibility />} 
                  iconPosition="start"
                  label={`Overview`}
                />
                <Tab 
                  value="contributions"
                  icon={<Payment />} 
                  iconPosition="start"
                  label={`Contributions (${contributions.length})`}
                />
                <Tab 
                  value="accounts"
                  icon={<AccountBalance />} 
                  iconPosition="start"
                  label={`Bank Accounts (${bankAccounts.length})`}
                />
                <Tab 
                  value="invoices"
                  icon={<Receipt />} 
                  iconPosition="start"
                  label={`Invoices (${invoices.length})`}
                />
                <Tab 
                  value="analytics"
                  icon={<Analytics />} 
                  iconPosition="start"
                  label="Analytics"
                />
                <Tab 
                  value="documents"
                  icon={<Description />} 
                  iconPosition="start"
                  label="Documents"
                />
              </Tabs>
            </Box>

            {/* Tab Content */}
            <Box sx={{ p: 3 }}>
              {activeTab === 'overview' && (
                <Fade in={activeTab === 'overview'}>
                  <Box>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      Member Overview
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Comprehensive overview of {member.firstName}'s activity, contributions, and financial status.
                    </Typography>
                    
                    <Grid container spacing={3}>
                      {/* Recent Contributions */}
                      <Grid item xs={12} md={6}>
                        <Card variant="outlined" sx={{ borderRadius: 2 }}>
                          <CardHeader
                            title={
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Typography variant="subtitle2" fontWeight={600}>
                                  Recent Contributions
                                </Typography>
                                <Button
                                  size="small"
                                  onClick={() => setActiveTab('contributions')}
                                  endIcon={<ArrowForward />}
                                >
                                  View All
                                </Button>
                              </Stack>
                            }
                          />
                          <CardContent sx={{ pt: 0 }}>
                            {contributions.slice(0, 5).map((contribution, index) => (
                              <Paper 
                                key={contribution.id || index} 
                                sx={{ 
                                  p: 2, 
                                  mb: 1, 
                                  borderRadius: 2,
                                  borderLeft: `3px solid ${theme.palette.primary.main}`,
                                }}
                              >
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                  <Box>
                                    <Typography variant="body2" fontWeight={500}>
                                      {formatDate(contribution.date || contribution.createdAt)}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {contribution.description || 'No description'}
                                    </Typography>
                                  </Box>
                                  <Typography variant="body1" fontWeight={700} color="primary">
                                    {formatCurrency(contribution.amount)}
                                  </Typography>
                                </Stack>
                              </Paper>
                            ))}
                            {contributions.length === 0 ? (
                              <Box sx={{ textAlign: 'center', py: 3 }}>
                                <AttachMoney sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                                <Typography variant="body2" color="text.secondary">
                                  No contributions yet
                                </Typography>
                              </Box>
                            ) : null}
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      {/* Recent Invoices */}
                      <Grid item xs={12} md={6}>
                        <Card variant="outlined" sx={{ borderRadius: 2 }}>
                          <CardHeader
                            title={
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Typography variant="subtitle2" fontWeight={600}>
                                  Recent Invoices
                                </Typography>
                                <Button
                                  size="small"
                                  onClick={() => setActiveTab('invoices')}
                                  endIcon={<ArrowForward />}
                                >
                                  View All
                                </Button>
                              </Stack>
                            }
                          />
                          <CardContent sx={{ pt: 0 }}>
                            {invoices.slice(0, 5).map((invoice, index) => (
                              <Paper 
                                key={invoice.id || index} 
                                sx={{ 
                                  p: 2, 
                                  mb: 1, 
                                  borderRadius: 2,
                                  borderLeft: `3px solid ${
                                    invoice.balance > 0 
                                      ? theme.palette.warning.main 
                                      : theme.palette.success.main
                                  }`
                                }}
                              >
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                  <Box>
                                    <Typography variant="body2" fontWeight={500}>
                                      {invoice.invoiceNumber || `INV-${index + 1}`}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      Due: {formatDate(invoice.dueDateUtc || invoice.createdAt)}
                                    </Typography>
                                  </Box>
                                  <Box sx={{ textAlign: 'right' }}>
                                    <Typography variant="body1" fontWeight={700}>
                                      {formatCurrency(invoice.balance || invoice.totalAmount)}
                                    </Typography>
                                    <Chip
                                      label={invoice.status || 'unknown'}
                                      color={getStatusColor(invoice.status)}
                                      size="small"
                                      sx={{ mt: 0.5 }}
                                    />
                                  </Box>
                                </Stack>
                              </Paper>
                            ))}
                            {invoices.length === 0 ? (
                              <Box sx={{ textAlign: 'center', py: 3 }}>
                                <Receipt sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                                <Typography variant="body2" color="text.secondary">
                                  No invoices yet
                                </Typography>
                              </Box>
                            ) : null}
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>

                    {/* Activity Timeline */}
                    <Card variant="outlined" sx={{ borderRadius: 2, mt: 3 }}>
                      <CardHeader
                        title={
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="subtitle2" fontWeight={600}>
                              Recent Activity
                            </Typography>
                            <IconButton size="small" onClick={() => toggleSection('recentActivity')}>
                              {expandedSections.recentActivity ? <ExpandLess /> : <ExpandMore />}
                            </IconButton>
                          </Stack>
                        }
                      />
                      <Collapse in={expandedSections.recentActivity}>
                        <CardContent sx={{ pt: 0 }}>
                          <List dense>
                            {[
                              { type: 'joined', date: member.joinedAt, description: 'Member joined' },
                              ...contributions.slice(0, 5).map(c => ({
                                type: 'contribution',
                                date: c.date || c.createdAt,
                                description: `Contribution: ${formatCurrency(c.amount)}`,
                                amount: c.amount
                              })),
                              ...invoices.slice(0, 3).map(i => ({
                                type: 'invoice',
                                date: i.createdAt,
                                description: `Invoice generated: ${formatCurrency(i.totalAmount)}`,
                                status: i.status
                              }))
                            ]
                              .filter(item => item.date)
                              .sort((a, b) => new Date(b.date) - new Date(a.date))
                              .slice(0, 10)
                              .map((item, index) => (
                                <ListItem key={index} sx={{ px: 0 }}>
                                  <ListItemAvatar>
                                    <Avatar sx={{ 
                                      width: 32, 
                                      height: 32,
                                      bgcolor: item.type === 'joined' ? 'success.light' : 
                                               item.type === 'contribution' ? 'primary.light' : 
                                               'warning.light'
                                    }}>
                                      {item.type === 'joined' ? <Person /> :
                                       item.type === 'contribution' ? <AttachMoney /> :
                                       <Receipt />}
                                    </Avatar>
                                  </ListItemAvatar>
                                  <ListItemText
                                    primary={item.description}
                                    secondary={formatRelativeDate(item.date)}
                                  />
                                  <Typography variant="caption" color="text.secondary">
                                    {formatDate(item.date, true)}
                                  </Typography>
                                </ListItem>
                              ))
                            }
                          </List>
                        </CardContent>
                      </Collapse>
                    </Card>
                  </Box>
                </Fade>
              )}

              {activeTab === 'contributions' && (
                <Fade in={activeTab === 'contributions'}>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                      <Box>
                        <Typography variant="h6" fontWeight={600}>
                          Contribution History
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total: {formatCurrency(stats.totalContributions)} • Average: {formatCurrency(stats.averageContribution)}
                        </Typography>
                      </Box>
                      <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => setAddContributionDialog(true)}
                        sx={{ borderRadius: 2 }}
                      >
                        Add Contribution
                      </Button>
                    </Stack>
                    
                    {contributions.length > 0 ? (
                      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                        <Table>
                          <TableHead sx={{ bgcolor: 'grey.50' }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Reference</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Method</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                              <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {contributions.map((contribution, index) => (
                              <TableRow 
                                key={contribution.id || index} 
                                hover
                                sx={{ '&:hover': { bgcolor: 'action.hover' } }}
                              >
                                <TableCell>
                                  <Typography variant="body2" fontWeight={500}>
                                    {formatDate(contribution.date || contribution.createdAt)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2" fontFamily="monospace">
                                    {contribution.reference || `CONT-${index + 1}`}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body1" fontWeight={700} color="primary">
                                    {formatCurrency(contribution.amount)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={contribution.paymentMethod || 'Unknown'}
                                    size="small"
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={contribution.category || 'General'}
                                    size="small"
                                    color="primary"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={contribution.status || 'completed'}
                                    color={getStatusColor(contribution.status)}
                                    size="small"
                                  />
                                </TableCell>
                                <TableCell align="right">
                                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                                    <Tooltip title="View Details">
                                      <IconButton size="small">
                                        <Visibility fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Download Receipt">
                                      <IconButton size="small">
                                        <Download fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  </Stack>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 6 }}>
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
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                          Start recording contributions for this member
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<Add />}
                          onClick={() => setAddContributionDialog(true)}
                          sx={{ borderRadius: 2 }}
                        >
                          Add First Contribution
                        </Button>
                      </Box>
                    )}
                  </Box>
                </Fade>
              )}

              {activeTab === 'accounts' && (
                <Fade in={activeTab === 'accounts'}>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                      <Typography variant="h6" fontWeight={600}>
                        Bank Accounts
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => setAddBankAccountDialog(true)}
                        sx={{ borderRadius: 2 }}
                      >
                        Add Bank Account
                      </Button>
                    </Stack>
                    
                    {bankAccounts.length > 0 ? (
                      <Grid container spacing={2}>
                        {bankAccounts.map((account, index) => (
                          <Grid item xs={12} key={account.id || index}>
                            <Card sx={{ 
                              borderRadius: 2,
                              borderLeft: `4px solid ${account.isActive ? theme.palette.success.main : theme.palette.grey[400]}`,
                              bgcolor: account.isPrimary ? alpha(theme.palette.primary.main, 0.05) : 'transparent'
                            }}>
                              <CardContent>
                                <Grid container alignItems="center" spacing={2}>
                                  <Grid item xs={12} sm={8}>
                                    <Stack spacing={1}>
                                      <Stack direction="row" spacing={2} alignItems="center">
                                        <AccountBalanceWallet sx={{ color: 'primary.main' }} />
                                        <Typography variant="h6" fontWeight={600}>
                                          {account.bankName || 'Bank Account'}
                                        </Typography>
                                        {account.isPrimary && (
                                          <Chip label="Primary" size="small" color="primary" />
                                        )}
                                      </Stack>
                                      <Stack direction="row" spacing={3} flexWrap="wrap">
                                        <Box>
                                          <Typography variant="caption" color="text.secondary">
                                            Account Holder
                                          </Typography>
                                          <Typography variant="body2">
                                            {account.accountHolderName || member.firstName + ' ' + member.lastName}
                                          </Typography>
                                        </Box>
                                        <Box>
                                          <Typography variant="caption" color="text.secondary">
                                            Account Number
                                          </Typography>
                                          <Typography variant="body2" fontFamily="monospace">
                                            {account.accountNumberMasked || '•••• •••• ••••'}
                                          </Typography>
                                        </Box>
                                        <Box>
                                          <Typography variant="caption" color="text.secondary">
                                            Account Type
                                          </Typography>
                                          <Typography variant="body2">
                                            {account.accountType || 'Savings'}
                                          </Typography>
                                        </Box>
                                        {account.branchCode && (
                                          <Box>
                                            <Typography variant="caption" color="text.secondary">
                                              Branch Code
                                            </Typography>
                                            <Typography variant="body2">
                                              {account.branchCode}
                                            </Typography>
                                          </Box>
                                        )}
                                      </Stack>
                                    </Stack>
                                  </Grid>
                                  <Grid item xs={12} sm={4}>
                                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                                      <Chip
                                        label={account.isActive ? 'Active' : 'Inactive'}
                                        color={account.isActive ? 'success' : 'default'}
                                      />
                                      <IconButton>
                                        <MoreVert />
                                      </IconButton>
                                    </Stack>
                                  </Grid>
                                </Grid>
                              </CardContent>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 6 }}>
                        <Avatar sx={{ 
                          width: 80, 
                          height: 80, 
                          bgcolor: 'primary.light',
                          color: 'primary.main',
                          mb: 2,
                          mx: 'auto'
                        }}>
                          <AccountBalance sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                          No bank accounts registered
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                          Add a bank account for easy contributions
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<Add />}
                          onClick={() => setAddBankAccountDialog(true)}
                          sx={{ borderRadius: 2 }}
                        >
                          Add Bank Account
                        </Button>
                      </Box>
                    )}
                  </Box>
                </Fade>
              )}

              {activeTab === 'invoices' && (
                <Fade in={activeTab === 'invoices'}>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                      <Typography variant="h6" fontWeight={600}>
                        Invoice History
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => setGenerateInvoiceDialog(true)}
                        sx={{ borderRadius: 2 }}
                      >
                        Generate Invoice
                      </Button>
                    </Stack>
                    
                    {invoices.length > 0 ? (
                      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                        <Table>
                          <TableHead sx={{ bgcolor: 'grey.50' }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 700 }}>Invoice #</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Due Date</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Total Amount</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Amount Paid</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Balance</TableCell>
                              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                              <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {invoices.map((invoice, index) => (
                              <TableRow key={invoice.id || index} hover>
                                <TableCell>
                                  <Typography variant="body2" fontWeight={500}>
                                    {invoice.invoiceNumber || `INV-${index + 1}`}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2">
                                    {formatDate(invoice.createdAt)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2">
                                    {formatDate(invoice.dueDateUtc || invoice.dueDate)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body1" fontWeight={700}>
                                    {formatCurrency(invoice.totalAmount)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body1" color="success.main">
                                    {formatCurrency(invoice.amountPaid || 0)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography 
                                    variant="body1" 
                                    fontWeight={700}
                                    color={(invoice.balance || invoice.totalAmount) > 0 ? 'error.main' : 'success.main'}
                                  >
                                    {formatCurrency(invoice.balance || invoice.totalAmount)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={invoice.status || 'pending'}
                                    color={getStatusColor(invoice.status)}
                                    size="small"
                                  />
                                </TableCell>
                                <TableCell align="right">
                                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                                    <Tooltip title="View Invoice">
                                      <IconButton size="small">
                                        <Visibility fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Download PDF">
                                      <IconButton size="small">
                                        <Download fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    {(invoice.balance || invoice.totalAmount) > 0 && (
                                      <Button
                                        variant="contained"
                                        size="small"
                                        startIcon={<Payment />}
                                        sx={{ borderRadius: 1 }}
                                      >
                                        Pay Now
                                      </Button>
                                    )}
                                  </Stack>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 6 }}>
                        <Avatar sx={{ 
                          width: 80, 
                          height: 80, 
                          bgcolor: 'primary.light',
                          color: 'primary.main',
                          mb: 2,
                          mx: 'auto'
                        }}>
                          <Receipt sx={{ fontSize: 40 }} />
                        </Avatar>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                          No invoices found
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                          Generate invoices for member contributions
                        </Typography>
                        <Button
                          variant="contained"
                          startIcon={<Add />}
                          onClick={() => setGenerateInvoiceDialog(true)}
                          sx={{ borderRadius: 2 }}
                        >
                          Generate First Invoice
                        </Button>
                      </Box>
                    )}
                  </Box>
                </Fade>
              )}

              {activeTab === 'analytics' && (
                <Fade in={activeTab === 'analytics'}>
                  <Box>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      Member Analytics
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Insights and trends for {member.firstName}'s financial activity and contribution patterns.
                    </Typography>
                    
                    <Grid container spacing={3}>
                      {/* Financial Health Score */}
                      <Grid item xs={12} md={6}>
                        <Card sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                          <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                            Financial Health Score
                          </Typography>
                          <Stack spacing={2}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <CircularProgress 
                                variant="determinate" 
                                value={advancedStats.financialHealthScore} 
                                size={80}
                                thickness={4}
                                sx={{ 
                                  color: advancedStats.financialHealthScore >= 80 ? 'success.main' :
                                         advancedStats.financialHealthScore >= 60 ? 'warning.main' : 'error.main'
                                }}
                              />
                              <Box>
                                <Typography variant="h3" fontWeight={800}>
                                  {advancedStats.financialHealthScore}
                                  <Typography component="span" variant="h6" color="text.secondary">
                                    /100
                                  </Typography>
                                </Typography>
                                <Chip
                                  label={advancedStats.riskLevel.toUpperCase()}
                                  color={advancedStats.riskLevel === 'low' ? 'success' : 
                                         advancedStats.riskLevel === 'medium' ? 'warning' : 'error'}
                                  size="small"
                                />
                              </Box>
                            </Box>
                            <Stack spacing={1}>
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  Payment Compliance
                                </Typography>
                                <LinearProgress 
                                  variant="determinate" 
                                  value={stats.paymentCompliance}
                                  sx={{ 
                                    height: 6, 
                                    borderRadius: 3,
                                    mt: 0.5
                                  }}
                                />
                              </Box>
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  Contribution Consistency
                                </Typography>
                                <LinearProgress 
                                  variant="determinate" 
                                  value={(contributions.length / Math.max(1, advancedStats.totalMonthsActive)) * 100}
                                  sx={{ 
                                    height: 6, 
                                    borderRadius: 3,
                                    mt: 0.5
                                  }}
                                />
                              </Box>
                            </Stack>
                          </Stack>
                        </Card>
                      </Grid>
                      
                      {/* Contribution Trends */}
                      <Grid item xs={12} md={6}>
                        <Card sx={{ p: 3, borderRadius: 2, height: '100%' }}>
                          <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                            Contribution Trends
                          </Typography>
                          <Stack spacing={3}>
                            <Box>
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Typography variant="body2">
                                  Monthly Average
                                </Typography>
                                <Typography variant="h6" fontWeight={700}>
                                  {formatCurrency(stats.monthlyAverage)}
                                </Typography>
                              </Stack>
                              <LinearProgress 
                                variant="determinate" 
                                value={Math.min((stats.monthlyAverage / 5000) * 100, 100)}
                                sx={{ 
                                  mt: 1, 
                                  height: 8, 
                                  borderRadius: 4,
                                  bgcolor: 'primary.light',
                                  '& .MuiLinearProgress-bar': {
                                    bgcolor: 'primary.main'
                                  }
                                }}
                              />
                            </Box>
                            
                            <Box>
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Typography variant="body2">
                                  Contribution Frequency
                                </Typography>
                                <Chip
                                  label={stats.contributionFrequency}
                                  size="small"
                                  color="primary"
                                />
                              </Stack>
                            </Box>
                            
                            <Box>
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Typography variant="body2">
                                  Last Contribution
                                </Typography>
                                <Typography variant="body2" fontWeight={600}>
                                  {stats.lastContributionDate ? formatRelativeDate(stats.lastContributionDate) : 'N/A'}
                                </Typography>
                              </Stack>
                            </Box>
                            
                            <Box>
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Typography variant="body2">
                                  Predicted Next Contribution
                                </Typography>
                                <Typography variant="body2" fontWeight={600}>
                                  {advancedStats.predictedNextContribution ? 
                                    formatDate(advancedStats.predictedNextContribution) : 'N/A'}
                                </Typography>
                              </Stack>
                            </Box>
                          </Stack>
                        </Card>
                      </Grid>
                      
                      {/* Payment Patterns */}
                      <Grid item xs={12}>
                        <Card sx={{ p: 3, borderRadius: 2 }}>
                          <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                            Payment Patterns
                          </Typography>
                          <Grid container spacing={3}>
                            <Grid item xs={12} sm={4}>
                              <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2, bgcolor: 'success.light' }}>
                                <CheckCircle sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                                <Typography variant="h4" fontWeight={800} color="success.main">
                                  {advancedStats.paymentPattern.onTime || 0}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  On-time Payments
                                </Typography>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2, bgcolor: 'warning.light' }}>
                                <Warning sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                                <Typography variant="h4" fontWeight={800} color="warning.main">
                                  {advancedStats.paymentPattern.late || 0}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Late Payments
                                </Typography>
                              </Paper>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2, bgcolor: 'info.light' }}>
                                <TrendingUp sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
                                <Typography variant="h4" fontWeight={800} color="info.main">
                                  {advancedStats.paymentPattern.early || 0}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Early Payments
                                </Typography>
                              </Paper>
                            </Grid>
                          </Grid>
                        </Card>
                      </Grid>
                    </Grid>
                  </Box>
                </Fade>
              )}

              {activeTab === 'documents' && (
                <Fade in={activeTab === 'documents'}>
                  <Box>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      Documents & Reports
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Access and download member documents, reports, and statements.
                    </Typography>
                    
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6} md={4}>
                        <Card sx={{ p: 3, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                          <Description sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                          <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                            Contribution Statement
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Download detailed contribution history
                          </Typography>
                          <Button
                            variant="outlined"
                            startIcon={<Download />}
                            fullWidth
                            sx={{ borderRadius: 2 }}
                          >
                            Download PDF
                          </Button>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} sm={6} md={4}>
                        <Card sx={{ p: 3, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                          <ReceiptLong sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                          <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                            Invoice History
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            All invoices and payment records
                          </Typography>
                          <Button
                            variant="outlined"
                            startIcon={<Download />}
                            fullWidth
                            sx={{ borderRadius: 2 }}
                          >
                            Download PDF
                          </Button>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} sm={6} md={4}>
                        <Card sx={{ p: 3, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                          <Summarize sx={{ fontSize: 48, color: 'info.main', mb: 2 }} />
                          <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                            Full Member Report
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Complete member profile and history
                          </Typography>
                          <Button
                            variant="outlined"
                            startIcon={<Download />}
                            onClick={exportMemberData}
                            disabled={exportLoading}
                            fullWidth
                            sx={{ borderRadius: 2 }}
                          >
                            {exportLoading ? 'Exporting...' : 'Export JSON'}
                          </Button>
                        </Card>
                      </Grid>
                    </Grid>
                  </Box>
                </Fade>
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Speed Dial */}
      <SpeedDial
        ariaLabel="Member Actions"
        sx={{
          position: 'fixed',
          bottom: 32,
          right: 32,
          '& .MuiSpeedDial-fab': {
            width: 56,
            height: 56,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }
        }}
        icon={<SpeedDialIcon />}
        open={speedDialOpen}
        onOpen={() => setSpeedDialOpen(true)}
        onClose={() => setSpeedDialOpen(false)}
      >
        {speedDialActions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={action.action}
            FabProps={{
              sx: {
                bgcolor: 'background.paper',
                color: 'text.primary',
                '&:hover': {
                  bgcolor: 'primary.main',
                  color: 'white',
                }
              }
            }}
          />
        ))}
      </SpeedDial>

      {/* More Actions Menu */}
      <Menu
        anchorEl={moreMenuAnchor}
        open={Boolean(moreMenuAnchor)}
        onClose={() => setMoreMenuAnchor(null)}
        PaperProps={{ 
          sx: { 
            borderRadius: 3, 
            minWidth: 200,
            boxShadow: theme.shadows[3]
          } 
        }}
      >
        <MenuItem onClick={() => navigate(`/members/${id}/edit`)}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Edit Profile" />
        </MenuItem>
        <MenuItem onClick={exportMemberData} disabled={exportLoading}>
          <ListItemIcon>
            <Download fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={exportLoading ? 'Exporting...' : 'Export Data'} />
        </MenuItem>
        <MenuItem onClick={() => window.print()}>
          <ListItemIcon>
            <Print fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Print Profile" />
        </MenuItem>
        <MenuItem>
          <ListItemIcon>
            <Share fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Share Profile" />
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => setDeleteDialog(true)}>
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText primary="Delete Member" />
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        PaperProps={{ sx: { borderRadius: 3, maxWidth: 500 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: 'error.main' }}>
          <Warning sx={{ mr: 1, verticalAlign: 'middle' }} />
          Delete Member
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            <AlertTitle>Warning: Irreversible Action</AlertTitle>
            This action cannot be undone. All member data including contributions, invoices, and history will be permanently deleted.
          </Alert>
          <Typography sx={{ mb: 2 }}>
            Are you sure you want to delete <strong>{member.firstName} {member.lastName}</strong>?
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This will delete:
          </Typography>
          <List dense>
            <ListItem sx={{ px: 0 }}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <People fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Member profile and all associated data" />
            </ListItem>
            <ListItem sx={{ px: 0 }}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <AttachMoney fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={`${contributions.length} contribution records`} />
            </ListItem>
            <ListItem sx={{ px: 0 }}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <Receipt fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={`${invoices.length} invoice records`} />
            </ListItem>
            <ListItem sx={{ px: 0 }}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <AccountBalance fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={`${bankAccounts.length} bank account records`} />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setDeleteDialog(false)}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteMember}
            color="error"
            variant="contained"
            startIcon={<Delete />}
            sx={{ borderRadius: 2 }}
          >
            Delete Member
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Contribution Dialog */}
      <Dialog
        open={addContributionDialog}
        onClose={() => setAddContributionDialog(false)}
        PaperProps={{ sx: { borderRadius: 3 } }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Add Contribution
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <TextField
              label="Amount *"
              type="number"
              value={newContribution.amount}
              onChange={(e) => setNewContribution({...newContribution, amount: e.target.value})}
              InputProps={{
                startAdornment: <InputAdornment position="start">R</InputAdornment>,
              }}
              fullWidth
              required
            />
            <TextField
              label="Date *"
              type="date"
              value={newContribution.date}
              onChange={(e) => setNewContribution({...newContribution, date: e.target.value})}
              InputLabelProps={{ shrink: true }}
              fullWidth
              required
            />
            <TextField
              label="Reference"
              value={newContribution.reference}
              onChange={(e) => setNewContribution({...newContribution, reference: e.target.value})}
              fullWidth
              helperText="Leave blank for auto-generated reference"
            />
            <TextField
              label="Payment Method"
              select
              value={newContribution.paymentMethod}
              onChange={(e) => setNewContribution({...newContribution, paymentMethod: e.target.value})}
              fullWidth
            >
              <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
              <MenuItem value="cash">Cash</MenuItem>
              <MenuItem value="credit_card">Credit Card</MenuItem>
              <MenuItem value="debit_order">Debit Order</MenuItem>
              <MenuItem value="eft">EFT</MenuItem>
              <MenuItem value="mobile_money">Mobile Money</MenuItem>
            </TextField>
            <TextField
              label="Category"
              select
              value={newContribution.category}
              onChange={(e) => setNewContribution({...newContribution, category: e.target.value})}
              fullWidth
            >
              <MenuItem value="monthly">Monthly Contribution</MenuItem>
              <MenuItem value="special">Special Contribution</MenuItem>
              <MenuItem value="loan_repayment">Loan Repayment</MenuItem>
              <MenuItem value="fine">Fine</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>
            <TextField
              label="Description"
              value={newContribution.description}
              onChange={(e) => setNewContribution({...newContribution, description: e.target.value})}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Notes (Optional)"
              value={newContribution.notes}
              onChange={(e) => setNewContribution({...newContribution, notes: e.target.value})}
              fullWidth
              multiline
              rows={3}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setAddContributionDialog(false)}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddContribution}
            variant="contained"
            startIcon={<Add />}
            disabled={!newContribution.amount || !newContribution.date}
            sx={{ borderRadius: 2 }}
          >
            Add Contribution
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Bank Account Dialog */}
      <Dialog
        open={addBankAccountDialog}
        onClose={() => setAddBankAccountDialog(false)}
        PaperProps={{ sx: { borderRadius: 3 } }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Add Bank Account
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <TextField
              label="Bank Name *"
              value={newBankAccount.bankName}
              onChange={(e) => setNewBankAccount({...newBankAccount, bankName: e.target.value})}
              fullWidth
              required
            />
            <TextField
              label="Account Holder Name *"
              value={newBankAccount.accountHolderName}
              onChange={(e) => setNewBankAccount({...newBankAccount, accountHolderName: e.target.value})}
              fullWidth
              required
            />
            <TextField
              label="Account Number *"
              value={newBankAccount.accountNumber}
              onChange={(e) => setNewBankAccount({...newBankAccount, accountNumber: e.target.value})}
              fullWidth
              required
              type="number"
            />
            <TextField
              label="Account Type"
              select
              value={newBankAccount.accountType}
              onChange={(e) => setNewBankAccount({...newBankAccount, accountType: e.target.value})}
              fullWidth
            >
              <MenuItem value="savings">Savings Account</MenuItem>
              <MenuItem value="checking">Checking Account</MenuItem>
              <MenuItem value="current">Current Account</MenuItem>
              <MenuItem value="business">Business Account</MenuItem>
            </TextField>
            <TextField
              label="Branch Code"
              value={newBankAccount.branchCode}
              onChange={(e) => setNewBankAccount({...newBankAccount, branchCode: e.target.value})}
              fullWidth
            />
            <FormGroup>
              <FormControlLabel
                control={
                  <Switch
                    checked={newBankAccount.isActive}
                    onChange={(e) => setNewBankAccount({...newBankAccount, isActive: e.target.checked})}
                  />
                }
                label="Active Account"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={newBankAccount.isPrimary}
                    onChange={(e) => setNewBankAccount({...newBankAccount, isPrimary: e.target.checked})}
                  />
                }
                label="Set as Primary Account"
              />
            </FormGroup>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setAddBankAccountDialog(false)}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddBankAccount}
            variant="contained"
            startIcon={<Add />}
            disabled={!newBankAccount.bankName || !newBankAccount.accountHolderName || !newBankAccount.accountNumber}
            sx={{ borderRadius: 2 }}
          >
            Add Bank Account
          </Button>
        </DialogActions>
      </Dialog>

      {/* Generate Invoice Dialog */}
      <Dialog
        open={generateInvoiceDialog}
        onClose={() => setGenerateInvoiceDialog(false)}
        PaperProps={{ sx: { borderRadius: 3 } }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Generate Invoice
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Generate a new invoice for {member.firstName} {member.lastName}
          </Typography>
          <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
            This feature is under development. Invoices will be generated based on contribution history and outstanding amounts.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setGenerateInvoiceDialog(false)}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGenerateInvoice}
            variant="contained"
            startIcon={<Receipt />}
            sx={{ borderRadius: 2 }}
          >
            Generate Invoice
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MemberProfile;