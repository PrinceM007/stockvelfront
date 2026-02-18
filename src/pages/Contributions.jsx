import React, { useState, useEffect, useCallback } from 'react';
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
  Divider,
  useTheme,
  useMediaQuery,
  Checkbox,
  TablePagination,
  Snackbar,
} from '@mui/material';
import {
  Add,
  Search,
  Visibility,
  Download,
  FilterList,
  AttachMoney,
  TrendingUp,
  People,
  AccountBalance,
  CalendarToday,
  Receipt,
  Print,
  FileDownload,
  CheckCircle,
  Error as ErrorIcon,
  Warning,
  Refresh,
  DateRange,
  TrendingDown,
  AccessTime,
  Today,
  Close,
  ArrowUpward,
  ArrowDownward,
} from '@mui/icons-material';
import { contributionsService } from '../services/contributions.service';
import { membersService } from '../services/members.service';
import { format, subMonths, eachMonthOfInterval, parseISO } from 'date-fns';

const Contributions = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // State Management
  const [contributions, setContributions] = useState([]);
  const [members, setMembers] = useState([]);
  const [filteredContributions, setFilteredContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  
  // Filter State
  const [filter, setFilter] = useState({
    memberId: '',
    search: '',
    sortBy: 'newest',
    dateRange: {
      start: subMonths(new Date(), 3).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0],
    },
  });
  
  // UI State
  const [openDialog, setOpenDialog] = useState(false);
  const [bulkDialog, setBulkDialog] = useState(false);
  const [exportDialog, setExportDialog] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  
  // Data State
  const [newContribution, setNewContribution] = useState({
    memberId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  
  const [selectedContributions, setSelectedContributions] = useState([]);
  const [selectedContribution, setSelectedContribution] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    thisMonth: 0,
    thisYear: 0,
    lastMonth: 0,
    monthlyTrend: [],
    topContributors: [],
  });
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [bulkAction, setBulkAction] = useState('');

  // Local storage key for recent registrations
  const RECENT_REGISTRATIONS_KEY = 'stokvels_recent_member_registrations_v2';

  // Effects
  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (contributions.length > 0 && members.length > 0) {
      applyFilters();
    }
  }, [contributions, filter, members]);

  useEffect(() => {
    calculateStats();
  }, [filteredContributions]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  // Fetch all data - contributions and members
  const fetchAllData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchContributions(),
        fetchMembers(),
      ]);
    } catch (err) {
      console.error('Fetch all data error:', err);
      showSnackbar('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchContributions = async (silent = false) => {
    try {
      if (!silent) {
        setRefreshing(true);
      }
      
      console.log('📋 Fetching contributions...');
      
      // Use the service to get contributions
      const data = await contributionsService.getContributions();
      
      // The service returns an array directly
      let contributionsArray = [];
      if (Array.isArray(data)) {
        contributionsArray = data;
      } else if (data && typeof data === 'object') {
        // Handle different response formats
        if (Array.isArray(data.items)) {
          contributionsArray = data.items;
        } else if (Array.isArray(data.contributions)) {
          contributionsArray = data.contributions;
        } else if (Array.isArray(data.data)) {
          contributionsArray = data.data;
        }
      }
      
      console.log('✅ Processed contributions:', contributionsArray.length);
      setContributions(contributionsArray);
      
    } catch (err) {
      console.error('❌ Fetch contributions error:', err);
      setError('Failed to fetch contributions');
      setContributions([]);
      showSnackbar('Failed to load contributions', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  const fetchMembers = async () => {
    try {
      console.log('📋 Fetching members for contributions...');
      
      // Get members from API with pagination
      const params = {
        page: 1,
        pageSize: 1000,
        search: '',
      };
      
      const apiData = await membersService.getMembers(params);
      
      // Handle API response format - your API returns { items: [], page, pageSize, totalCount }
      let apiMembersArray = [];
      if (apiData && typeof apiData === 'object') {
        if (Array.isArray(apiData.items)) {
          apiMembersArray = apiData.items;
        } else if (Array.isArray(apiData)) {
          apiMembersArray = apiData;
        }
      }
      
      // Load recent registrations from localStorage as fallback
      let localMembersArray = [];
      try {
        const saved = localStorage.getItem(RECENT_REGISTRATIONS_KEY);
        if (saved) {
          localMembersArray = JSON.parse(saved);
          if (!Array.isArray(localMembersArray)) {
            localMembersArray = [];
          }
        }
      } catch (error) {
        console.error('Error loading recent registrations:', error);
        localMembersArray = [];
      }
      
      // Combine and deduplicate members
      const allMembers = [...apiMembersArray, ...localMembersArray];
      const uniqueMembers = [];
      const seenIds = new Set();
      
      allMembers.forEach(member => {
        const memberId = member.id || member._id || member.memberId;
        if (memberId && !seenIds.has(memberId)) {
          seenIds.add(memberId);
          uniqueMembers.push({ ...member, id: memberId });
        }
      });
      
      console.log('✅ Total unique members:', uniqueMembers.length);
      setMembers(uniqueMembers);
      
    } catch (err) {
      console.error('❌ Failed to fetch members:', err);
      // Fallback to local storage
      try {
        const saved = localStorage.getItem(RECENT_REGISTRATIONS_KEY);
        if (saved) {
          const localMembers = JSON.parse(saved);
          if (Array.isArray(localMembers)) {
            setMembers(localMembers);
            showSnackbar('Using local member data', 'info');
          }
        }
      } catch (localError) {
        console.error('Failed to load local members:', localError);
        setMembers([]);
      }
    }
  };

  const applyFilters = () => {
    let filtered = [...contributions];
    
    // Search filter
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filtered = filtered.filter(c => {
        const member = members.find(m => m.id === c.memberId);
        const memberName = member ? `${member.firstName || ''} ${member.lastName || ''}`.toLowerCase() : '';
        return (
          memberName.includes(searchLower) ||
          (c.notes && c.notes.toLowerCase().includes(searchLower))
        );
      });
    }
    
    // Member filter
    if (filter.memberId) {
      filtered = filtered.filter(c => c.memberId === filter.memberId);
    }
    
    // Date range filter
    if (filter.dateRange.start && filter.dateRange.end) {
      filtered = filtered.filter(c => {
        if (!c.date && !c.paidAtUtc) return false;
        const date = new Date(c.date || c.paidAtUtc);
        const start = new Date(filter.dateRange.start);
        const end = new Date(filter.dateRange.end);
        end.setHours(23, 59, 59, 999); // Include entire end day
        return date >= start && date <= end;
      });
    }
    
    // Sorting
    filtered.sort((a, b) => {
      const dateA = new Date(a.date || a.paidAtUtc || 0);
      const dateB = new Date(b.date || b.paidAtUtc || 0);
      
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
          const nameA = memberA ? `${memberA.firstName || ''} ${memberA.lastName || ''}`.toLowerCase() : '';
          const nameB = memberB ? `${memberB.firstName || ''} ${memberB.lastName || ''}`.toLowerCase() : '';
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
      if (!c.date && !c.paidAtUtc) return total;
      const date = new Date(c.date || c.paidAtUtc);
      if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
        return total + (c.amount || 0);
      }
      return total;
    }, 0);
    
    const thisYearTotal = filteredContributions.reduce((total, c) => {
      if (!c.date && !c.paidAtUtc) return total;
      const date = new Date(c.date || c.paidAtUtc);
      if (date.getFullYear() === currentYear) {
        return total + (c.amount || 0);
      }
      return total;
    }, 0);
    
    const lastMonthTotal = filteredContributions.reduce((total, c) => {
      if (!c.date && !c.paidAtUtc) return total;
      const date = new Date(c.date || c.paidAtUtc);
      if (date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear) {
        return total + (c.amount || 0);
      }
      return total;
    }, 0);
    
    // Calculate top contributors
    const contributionsByMember = {};
    filteredContributions.forEach(c => {
      if (c.memberId) {
        if (!contributionsByMember[c.memberId]) {
          contributionsByMember[c.memberId] = 0;
        }
        contributionsByMember[c.memberId] += c.amount || 0;
      }
    });
    
    const topContributors = Object.entries(contributionsByMember)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([memberId, amount]) => {
        const member = members.find(m => m.id === memberId);
        return {
          memberId,
          name: member ? `${member.firstName || ''} ${member.lastName || ''}`.trim() || 'Unknown' : 'Unknown',
          amount,
          avatar: getMemberAvatar(memberId),
        };
      });
    
    // Calculate monthly trend
    const last6Months = eachMonthOfInterval({
      start: subMonths(new Date(), 5),
      end: new Date()
    }).reverse();
    
    const monthlyTrend = last6Months.map(month => {
      const monthTotal = filteredContributions.reduce((total, c) => {
        if (!c.date && !c.paidAtUtc) return total;
        const date = new Date(c.date || c.paidAtUtc);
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
    
    setStats({
      total: filteredContributions.reduce((total, c) => total + (c.amount || 0), 0),
      thisMonth: thisMonthTotal,
      thisYear: thisYearTotal,
      lastMonth: lastMonthTotal,
      monthlyTrend,
      topContributors,
    });
  }, [filteredContributions, members]);

  const handleCreateContribution = async () => {
    try {
      if (!newContribution.memberId || !newContribution.amount) {
        showSnackbar('Please select a member and enter an amount', 'warning');
        return;
      }

      // Validate amount
      const amount = parseFloat(newContribution.amount);
      if (isNaN(amount) || amount <= 0) {
        showSnackbar('Please enter a valid positive amount', 'warning');
        return;
      }

      // Get the selected member
      const selectedMember = members.find(m => m.id === newContribution.memberId);
      if (!selectedMember) {
        showSnackbar('Please select a valid member', 'error');
        return;
      }

      const contributionData = {
        memberId: newContribution.memberId,
        amount: amount,
        paidAtUtc: new Date(newContribution.date || new Date()).toISOString(),
        reference: `CONTRIB-${Date.now()}`,
        notes: newContribution.notes || null,
      };

      const isLocalMember = selectedMember.isLocalRecord;
      console.log(`📤 Creating ${isLocalMember ? 'LOCAL' : 'BACKEND'} contribution for:`, 
        `${selectedMember.firstName || ''} ${selectedMember.lastName || ''}`.trim());
      
      const result = await contributionsService.createContribution(contributionData);
      
      // Show appropriate message
      if (result.isLocalRecord) {
        showSnackbar(`✅ Local contribution recorded for ${selectedMember.firstName || ''} ${selectedMember.lastName || ''}! (Saved locally)`, 'info');
      } else {
        showSnackbar(`✅ Contribution recorded for ${selectedMember.firstName || ''} ${selectedMember.lastName || ''}! (Saved to server)`, 'success');
      }
      
      console.log('✅ Contribution created:', result);
      
      // Refresh contributions
      await fetchContributions();
      setOpenDialog(false);
      resetNewContribution();
      
    } catch (err) {
      console.error('❌ Create contribution error:', err);
      showSnackbar(err.message || 'Failed to create contribution', 'error');
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedContributions.length === 0) return;
    
    try {
      switch (bulkAction) {
        case 'export':
          exportSelectedContributions();
          break;
        default:
          showSnackbar('Bulk action not implemented', 'warning');
          break;
      }
      
      setBulkDialog(false);
      setSelectedContributions([]);
      setBulkAction('');
      
    } catch (err) {
      console.error('Bulk action error:', err);
      showSnackbar('Failed to perform bulk action', 'error');
    }
  };

  const exportSelectedContributions = async () => {
    try {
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
          memberId: c.memberId,
          amount: c.amount,
          date: formatDate(c.date || c.paidAtUtc),
          notes: c.notes || ''
        }))
      };
      
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `contributions-export-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      document.body.appendChild(linkElement);
      linkElement.click();
      document.body.removeChild(linkElement);
      
      showSnackbar(`Exported ${contributionsToExport.length} contributions`, 'success');
      
    } catch (err) {
      console.error('Export error:', err);
      showSnackbar('Failed to export contributions', 'error');
    }
  };

  const resetNewContribution = () => {
    setNewContribution({
      memberId: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const getMemberName = (memberId) => {
    const member = members.find(m => m.id === memberId);
    if (!member) {
      // Try to find by other possible ID fields
      const memberAlt = members.find(m => 
        m._id === memberId || m.memberId === memberId
      );
      if (memberAlt) {
        const firstName = memberAlt.firstName || '';
        const lastName = memberAlt.lastName || '';
        const name = `${firstName} ${lastName}`.trim();
        return name || memberAlt.email || memberAlt.username || 'Unknown Member';
      }
      return 'Unknown Member';
    }
    
    const firstName = member.firstName || '';
    const lastName = member.lastName || '';
    const name = `${firstName} ${lastName}`.trim();
    
    return name || member.email || member.username || 'Unknown Member';
  };

  const getMemberAvatar = (memberId) => {
    const member = members.find(m => m.id === memberId);
    if (!member) {
      // Try to find by other possible ID fields
      const memberAlt = members.find(m => 
        m._id === memberId || m.memberId === memberId
      );
      if (memberAlt) {
        const firstName = memberAlt.firstName || '';
        const lastName = memberAlt.lastName || '';
        const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
        return initials || memberAlt.email?.charAt(0).toUpperCase() || '?';
      }
      return '?';
    }
    
    const firstName = member.firstName || '';
    const lastName = member.lastName || '';
    const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    
    return initials || member.email?.charAt(0).toUpperCase() || '?';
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
    
    const isActive = member.isActive !== false;
    
    return (
      <Chip
        label={isActive ? 'Active' : 'Inactive'}
        size="small"
        color={isActive ? 'success' : 'error'}
        icon={isActive ? <CheckCircle fontSize="small" /> : <ErrorIcon fontSize="small" />}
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

  const QuickActionButton = ({ icon, label, onClick, color = 'primary', variant = 'contained', disabled = false }) => {
    const button = (
      <Button
        variant={variant}
        startIcon={icon}
        onClick={onClick}
        disabled={disabled}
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
    );

    if (disabled) {
      return button;
    }

    return (
      <Tooltip title={label}>
        <span>{button}</span>
      </Tooltip>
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
      setSelectedContributions(filteredContributions.map(c => c.id).filter(id => id));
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
        {filter.search || filter.memberId 
          ? 'Try adjusting your filters or search criteria' 
          : 'Start by recording your first contribution to track member payments'}
      </Typography>
      <Stack direction="row" spacing={2} justifyContent="center">
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenDialog(true)}
          disabled={members.length === 0}
          sx={{ borderRadius: 2 }}
        >
          {members.length === 0 ? 'No Members Available' : 'Record First Contribution'}
        </Button>
        {(filter.search || filter.memberId) && (
          <Button
            variant="outlined"
            onClick={() => setFilter({
              memberId: '',
              search: '',
              sortBy: 'newest',
              dateRange: {
                start: subMonths(new Date(), 3).toISOString().split('T')[0],
                end: new Date().toISOString().split('T')[0],
              },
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
        <Stack spacing={2}>
          {stats.topContributors.map((contributor, index) => (
            <Box key={contributor.memberId || index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ 
                bgcolor: getMemberColor(contributor.memberId),
                fontWeight: 'bold'
              }}>
                {contributor.avatar}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={600}>
                  {contributor.name}
                </Typography>
                <Typography variant="body2" color="primary" fontWeight={700}>
                  {formatCurrency(contributor.amount)}
                </Typography>
              </Box>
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
            </Box>
          ))}
          {stats.topContributors.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
              No contributions yet
            </Typography>
          )}
        </Stack>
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
            const maxAmount = stats.monthlyTrend.length > 0 ? 
              Math.max(...stats.monthlyTrend.map(m => m.amount)) : 0;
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
          {stats.monthlyTrend.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
              No trend data available
            </Typography>
          )}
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
                  onClick={() => fetchAllData()}
                  disabled={refreshing}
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
            trend={stats.thisMonth > stats.lastMonth ? 'up' : stats.thisMonth < stats.lastMonth ? 'down' : null}
            subtitle={`${filteredContributions.length} transactions`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="This Month"
            value={stats.thisMonth}
            icon={<CalendarToday />}
            color="success"
            subtitle={`${format(new Date(), 'MMMM yyyy')}`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Members"
            value={members.length}
            icon={<People />}
            color="warning"
            subtitle={`${members.filter(m => m.isActive !== false).length} active`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="This Year"
            value={stats.thisYear}
            icon={<Today />}
            color="info"
            subtitle={`${new Date().getFullYear()}`}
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
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Member</InputLabel>
                    <Select
                      value={filter.memberId}
                      onChange={(e) => setFilter({ ...filter, memberId: e.target.value })}
                      label="Member"
                      sx={{ borderRadius: 2 }}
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
                            <Typography variant="body2">
                              {member.firstName || ''} {member.lastName || ''}
                            </Typography>
                          </Stack>
                        </MenuItem>
                      ))}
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
                              checked={selectedContributions.length === filteredContributions.length && filteredContributions.length > 0}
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
                        <TableCell align="right" sx={{ fontWeight: 700 }}>ACTIONS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredContributions
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((contribution) => (
                        <TableRow 
                          key={contribution.id || Math.random()} 
                          hover 
                          selected={selectedContributions.includes(contribution.id)}
                          sx={{ 
                            '&:hover': { bgcolor: 'action.hover' },
                            transition: 'all 0.2s',
                            cursor: 'pointer'
                          }}
                          onClick={() => contribution.id && toggleContributionSelection(contribution.id)}
                        >
                          <TableCell padding="checkbox">
                            {contribution.id && (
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
                            )}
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
                                  {contribution.id?.substring(0, 8) || 'No ID'}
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
                              {formatDate(contribution.date || contribution.paidAtUtc)}
                            </Typography>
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
          </Stack>
        </Grid>
      </Grid>

      {/* Speed Dial for Mobile Actions */}
      {isMobile && (
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenDialog(true)}
          disabled={members.length === 0}
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            borderRadius: '50%',
            minWidth: 'auto',
            width: 56,
            height: 56,
            boxShadow: 3,
            bgcolor: members.length === 0 ? 'grey.300' : 'primary.main',
            '&:hover': {
              bgcolor: members.length === 0 ? 'grey.300' : 'primary.dark',
            }
          }}
        >
          <Add />
        </Button>
      )}

      {/* Add Contribution Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          resetNewContribution();
        }}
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
                  required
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
                            {member.firstName || ''} {member.lastName || ''}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {member.email || 'No email'}
                          </Typography>
                          {member.isLocalRecord && (
                            <Chip 
                              label="Local" 
                              size="small" 
                              color="warning"
                              sx={{ mt: 0.5 }}
                            />
                          )}
                        </Box>
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
                {members.length === 0 && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    No members found. Add members first.
                  </Typography>
                )}
              </FormControl>

              <TextField
                fullWidth
                type="number"
                label="Amount *"
                value={newContribution.amount}
                onChange={(e) => setNewContribution({ ...newContribution, amount: e.target.value })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">R</InputAdornment>,
                  sx: { borderRadius: 2 },
                  inputProps: { min: 0, step: 0.01 }
                }}
                required
                error={newContribution.amount && parseFloat(newContribution.amount) <= 0}
                helperText={newContribution.amount && parseFloat(newContribution.amount) <= 0 ? "Amount must be positive" : ""}
              />

              <TextField
                fullWidth
                type="date"
                label="Date *"
                value={newContribution.date}
                onChange={(e) => setNewContribution({ ...newContribution, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ borderRadius: 2 }}
              />

              <TextField
                fullWidth
                multiline
                rows={2}
                label="Notes (Optional)"
                value={newContribution.notes}
                onChange={(e) => setNewContribution({ ...newContribution, notes: e.target.value })}
                placeholder="Add any additional notes..."
                sx={{ borderRadius: 2 }}
              />
            </Stack>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => {
              setOpenDialog(false);
              resetNewContribution();
            }} 
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={handleCreateContribution}
            startIcon={<Add />}
            disabled={!newContribution.memberId || !newContribution.amount || parseFloat(newContribution.amount) <= 0}
            sx={{ 
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            Save Contribution
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Action Dialog */}
      <Dialog open={bulkDialog} onClose={() => setBulkDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pt: 2 }}>
          <Typography variant="h6" component="span" fontWeight={600}>
            Bulk Actions ({selectedContributions.length} contributions)
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Action</InputLabel>
              <Select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                label="Action"
              >
                <MenuItem value="export">Export Selected</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setBulkDialog(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={handleBulkAction}
            variant="contained"
            disabled={!bulkAction}
            sx={{ borderRadius: 2 }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={exportDialog} onClose={() => setExportDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pt: 2 }}>
          <Typography variant="h6" component="span" fontWeight={600}>
            Export Contributions
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <Alert severity="info">
              <Typography variant="body2">
                {selectedContributions.length > 0 
                  ? `Exporting ${selectedContributions.length} selected contributions`
                  : `Exporting all ${filteredContributions.length} contributions`
                }
              </Typography>
            </Alert>
            
            <FormControl fullWidth>
              <InputLabel>Export Format</InputLabel>
              <Select defaultValue="json" label="Export Format">
                <MenuItem value="json">JSON</MenuItem>
                <MenuItem value="csv">CSV (Excel)</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setExportDialog(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              exportSelectedContributions();
              setExportDialog(false);
            }}
            variant="contained"
            startIcon={<FileDownload />}
            sx={{ borderRadius: 2 }}
          >
            Export
          </Button>
        </DialogActions>
      </Dialog>

      {/* Details Drawer */}
      {selectedContribution && (
        <Dialog
          open={detailsDrawerOpen}
          onClose={() => setDetailsDrawerOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" fontWeight={700}>
                Contribution Details
              </Typography>
              <IconButton onClick={() => setDetailsDrawerOpen(false)}>
                <Close />
              </IconButton>
            </Stack>
          </DialogTitle>
          <DialogContent>
            <Stack spacing={3}>
              {/* Member Info */}
              <Card sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ 
                      width: 60, 
                      height: 60,
                      bgcolor: getMemberColor(selectedContribution.memberId),
                      fontSize: '1.2rem',
                      fontWeight: 'bold'
                    }}>
                      {getMemberAvatar(selectedContribution.memberId)}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight={700}>
                        {getMemberName(selectedContribution.memberId)}
                      </Typography>
                      {getMemberStatusChip(selectedContribution.memberId)}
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
                        {formatCurrency(selectedContribution.amount || 0)}
                      </Typography>
                    </Box>
                    
                    <Divider />
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">
                        Date
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {formatDate(selectedContribution.date || selectedContribution.paidAtUtc)}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">
                        Contribution ID
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {selectedContribution.id || 'N/A'}
                      </Typography>
                    </Box>
                    
                    {selectedContribution.notes && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Notes
                        </Typography>
                        <Typography variant="body2">
                          {selectedContribution.notes}
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </DialogContent>
        </Dialog>
      )}

      {/* Filter Drawer */}
      <Dialog
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight={700}>
              Advanced Filters
            </Typography>
            <IconButton onClick={() => setFilterDrawerOpen(false)}>
              <Close />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3}>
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
            
            <Button
              variant="outlined"
              onClick={() => setFilter({
                memberId: '',
                search: '',
                sortBy: 'newest',
                dateRange: {
                  start: subMonths(new Date(), 3).toISOString().split('T')[0],
                  end: new Date().toISOString().split('T')[0],
                },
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
        </DialogContent>
      </Dialog>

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

export default Contributions;