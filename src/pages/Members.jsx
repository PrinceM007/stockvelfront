/* eslint-disable react-hooks/rules-of-hooks */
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
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
  Pagination,
  Stack,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip,
  Avatar,
  Grid,
  Snackbar,
  Fade,
  Grow,
  useTheme,
  useMediaQuery,
  alpha,
  Switch,
  FormControlLabel,
  Menu,
  MenuItem as MuiMenuItem,
  LinearProgress,
  CardHeader,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemAvatar,
  Collapse,
  CardActions,
  Breadcrumbs,
  Link,
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  People,
  ContentCopy,
  Check,
  BugReport,
  ExpandMore,
  Refresh,
  Download,
  Storage,
  PersonAdd,
  PersonRemove,
  Groups,
  Sort,
  MoreVert,
  Info,
  CheckCircle,
  Error as ErrorIcon,
  Mail as EmailIcon,
  Phone as PhoneIcon,
  GroupAdd,
  VerifiedUser,
  TrendingUp,
  Storage as StorageIcon,
  Analytics,
  QrCode,
  WhatsApp,
  DeleteForever,
  FilterList,
  ViewList,
  GridView,
  Dashboard as DashboardIcon,
  ErrorOutline,
  Warning,
  CrisisAlert,
  TaskAlt,
  PendingActions,
  HourglassEmpty,
  AccountCircle,
  ContactPage,
} from '@mui/icons-material';
import { membersService } from '../services/members.service';
import { format, parseISO, isWithinInterval, subDays, formatDistanceToNow } from 'date-fns';
import { Link as RouterLink } from 'react-router-dom';

const Members = () => {
  const theme = useTheme ? useTheme() : { 
    palette: {
      primary: { main: '#1976d2', light: '#42a5f5', dark: '#1565c0' },
      secondary: { main: '#9c27b0', light: '#ba68c8', dark: '#7b1fa2' },
      error: { main: '#d32f2f', light: '#ef5350', dark: '#c62828' },
      warning: { main: '#ed6c02', light: '#ff9800', dark: '#e65100' },
      info: { main: '#0288d1', light: '#03a9f4', dark: '#01579b' },
      success: { main: '#2e7d32', light: '#4caf50', dark: '#1b5e20' },
      background: { default: '#f5f5f5', paper: '#ffffff' },
      text: { primary: '#212121', secondary: '#757575' },
      grey: { 50: '#fafafa', 100: '#f5f5f5', 200: '#eeeeee', 500: '#9e9e9e' },
      divider: 'rgba(0, 0, 0, 0.12)',
      action: { hover: 'rgba(0, 0, 0, 0.04)' },
    }
  };
  
  const navigate = useNavigate();
  const isMobile = useMediaQuery ? useMediaQuery('(max-width:600px)') : false;
  const isTablet = useMediaQuery ? useMediaQuery('(max-width:900px)') : false;

  // Main state
  const [members, setMembers] = useState([]);
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [apiError, setApiError] = useState('');
  
  // Pagination & Search
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [searchDebounced, setSearchDebounced] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  
  // Dialogs
  const [openDialog, setOpenDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [bulkDialog, setBulkDialog] = useState(false);
  const [quickActionsMenu, setQuickActionsMenu] = useState(null);
  
  // Selected items
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [bulkAction, setBulkAction] = useState('');
  
  // Add member
  const [newMember, setNewMember] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    groupId: '',
    role: 'Member',
    isActive: true,
    notes: '',
    gender: '',
    dateOfBirth: '',
    occupation: '',
    address: '',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [registrationSuccess, setRegistrationSuccess] = useState(null);
  
  // UI state
  const [copiedField, setCopiedField] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    newThisWeek: 0,
  });
  
  // Local storage key
  const RECENT_REGISTRATIONS_KEY = 'stokvels_recent_member_registrations_v2';
  const currentUserGroupId = localStorage.getItem('currentGroupId') || 'default-group';

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchDebounced(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Initialize
  useEffect(() => {
    console.log('🚀 Members component mounted');
    fetchMembers();
    fetchRecentRegistrations();
    
    // Set up auto-refresh every 2 minutes
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchMembers(true);
      }
    }, 120000);
    
    return () => clearInterval(interval);
  }, []);

  // Fetch data when dependencies change
  useEffect(() => {
    if (page || searchDebounced || filter || sortBy || sortOrder) {
      fetchMembers();
    }
  }, [page, searchDebounced, filter, sortBy, sortOrder]);

  // Apply filters and sorting when data changes
  useEffect(() => {
    if (members.length > 0 || recentRegistrations.length > 0) {
      const allMembers = [...members, ...recentRegistrations];
      applyFiltersAndSorting(allMembers);
    }
  }, [members, recentRegistrations, searchDebounced, filter, sortBy, sortOrder]);

  // Pre-fill groupId
  useEffect(() => {
    if (currentUserGroupId && !newMember.groupId) {
      setNewMember(prev => ({
        ...prev,
        groupId: currentUserGroupId,
        username: prev.email || ''
      }));
    }
  }, [currentUserGroupId]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const fetchMembers = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
        setError('');
        setApiError('');
      } else {
        setRefreshing(true);
      }
      
      console.log('📋 Fetching members from API...', { 
        page, 
        search: searchDebounced,
        filter,
        sortBy,
        sortOrder 
      });
      
      const params = {
        page,
        pageSize: 20,
        search: searchDebounced,
        status: filter !== 'all' ? filter : undefined,
        sortBy: `${sortBy}_${sortOrder}`
      };
      
      const data = await membersService.getMembers(params);
      
      console.log('📊 API Response:', {
        dataType: typeof data,
        isArray: Array.isArray(data),
        data: data
      });
      
      // Handle different response formats
      let membersArray = [];
      let totalCount = 0;
      
      if (Array.isArray(data)) {
        // Response is an array
        membersArray = data;
        totalCount = data.length;
      } else if (data && typeof data === 'object') {
        // Response is an object with items property
        if (Array.isArray(data.items)) {
          membersArray = data.items;
          totalCount = data.totalCount || data.items.length;
        } else if (Array.isArray(data.members)) {
          membersArray = data.members;
          totalCount = data.total || data.members.length;
        } else if (Array.isArray(data.data)) {
          membersArray = data.data;
          totalCount = data.total || data.data.length;
        } else if (data.members && Array.isArray(data.members)) {
          membersArray = data.members;
          totalCount = data.totalCount || data.members.length;
        } else {
          // Try to extract any array from the object
          const arrayKeys = Object.keys(data).filter(key => Array.isArray(data[key]));
          if (arrayKeys.length > 0) {
            membersArray = data[arrayKeys[0]];
            totalCount = membersArray.length;
          }
        }
      }
      
      console.log('✅ Processed members:', {
        count: membersArray.length,
        sample: membersArray[0]
      });
      
      setMembers(membersArray);
      setTotalPages(Math.ceil((totalCount || 0) / 20));
      
    } catch (err) {
      console.error('❌ Fetch members error:', err);
      const errorMessage = err.message || 'Failed to fetch members';
      setApiError(errorMessage);
      showSnackbar(errorMessage, 'error');
      
      // Set empty array to prevent iteration errors
      setMembers([]);
      setFilteredMembers([]);
      
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchRecentRegistrations = useCallback(() => {
    try {
      console.log('🔍 Loading recent registrations from localStorage...');
      const saved = localStorage.getItem(RECENT_REGISTRATIONS_KEY);
      
      if (saved) {
        const registrations = JSON.parse(saved);
        console.log('✅ Loaded registrations:', registrations.length);
        setRecentRegistrations(Array.isArray(registrations) ? registrations : []);
      } else {
        console.log('ℹ️ No registrations found in localStorage');
        setRecentRegistrations([]);
      }
    } catch (error) {
      console.error('❌ Error loading recent registrations:', error);
      setRecentRegistrations([]);
    }
  }, []);

  const applyFiltersAndSorting = (data) => {
    if (!Array.isArray(data)) {
      console.error('❌ applyFiltersAndSorting: data is not an array', data);
      setFilteredMembers([]);
      return;
    }
    
    let filtered = [...data];
    
    // Apply search filter
    if (searchDebounced) {
      const searchLower = searchDebounced.toLowerCase();
      filtered = filtered.filter(member => {
        if (!member) return false;
        return (
          (member.firstName && member.firstName.toLowerCase().includes(searchLower)) ||
          (member.lastName && member.lastName.toLowerCase().includes(searchLower)) ||
          (member.email && member.email.toLowerCase().includes(searchLower)) ||
          (member.phone && member.phone.toLowerCase().includes(searchLower)) ||
          (member.username && member.username.toLowerCase().includes(searchLower)) ||
          (member.role && member.role.toLowerCase().includes(searchLower))
        );
      });
    }
    
    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(member => {
        if (!member) return false;
        return filter === 'active' ? member.isActive : !member.isActive;
      });
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      if (!a || !b) return 0;
      
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          const nameA = `${a.firstName || ''} ${a.lastName || ''}`.toLowerCase().trim();
          const nameB = `${b.firstName || ''} ${b.lastName || ''}`.toLowerCase().trim();
          comparison = nameA.localeCompare(nameB);
          break;
        case 'date':
          const dateA = a.joinedAt ? new Date(a.joinedAt) : a.createdAt ? new Date(a.createdAt) : a.registeredAt ? new Date(a.registeredAt) : new Date(0);
          const dateB = b.joinedAt ? new Date(b.joinedAt) : b.createdAt ? new Date(b.createdAt) : b.registeredAt ? new Date(b.registeredAt) : new Date(0);
          comparison = dateA - dateB;
          break;
        case 'role':
          const roleA = a.role || '';
          const roleB = b.role || '';
          comparison = roleA.localeCompare(roleB);
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === 'desc' ? -comparison : comparison;
    });
    
    console.log('✅ Filtered members:', filtered.length);
    
    // Calculate stats from filtered data (which includes both API and local)
    const totalMembers = filtered.length;
    const activeMembers = filtered.filter(m => m.isActive).length;
    const inactiveMembers = filtered.filter(m => !m.isActive).length;
    const newThisWeek = filtered.filter(m => {
      const dateStr = m.joinedAt || m.createdAt || m.registeredAt;
      if (!dateStr) return false;
      try {
        const joinedDate = parseISO(dateStr);
        const weekAgo = subDays(new Date(), 7);
        return isWithinInterval(joinedDate, { start: weekAgo, end: new Date() });
      } catch {
        return false;
      }
    }).length;
    
    setStats({
      total: totalMembers,
      active: activeMembers,
      inactive: inactiveMembers,
      newThisWeek,
    });
    
    setFilteredMembers(filtered);
  };

  const saveRecentRegistration = useCallback((memberData) => {
    try {
      console.log('💾 Starting to save registration:', memberData);
      
      const registrationRecord = {
        id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        firstName: memberData.firstName || '',
        lastName: memberData.lastName || '',
        email: memberData.email || '',
        phone: memberData.phone || '',
        username: memberData.username || '',
        password: memberData.password || '',
        groupId: memberData.groupId || currentUserGroupId,
        role: memberData.role || 'Member',
        isActive: memberData.isActive !== false,
        notes: memberData.notes || '',
        registeredAt: new Date().toISOString(),
        totalContributions: 0,
        isLocalRecord: true,
        source: 'registration_form'
      };
      
      console.log('📝 Created registration record:', registrationRecord);
      
      // Get existing registrations
      let existing = [];
      try {
        const saved = localStorage.getItem(RECENT_REGISTRATIONS_KEY);
        if (saved) {
          existing = JSON.parse(saved);
          console.log('📂 Found existing registrations:', existing.length);
        }
      } catch (parseError) {
        console.error('❌ Error parsing existing registrations:', parseError);
      }
      
      // Add new registration to beginning
      const updated = [registrationRecord, ...existing].slice(0, 100);
      
      // Save to localStorage
      localStorage.setItem(RECENT_REGISTRATIONS_KEY, JSON.stringify(updated));
      console.log('✅ Saved to localStorage. Total:', updated.length);
      
      setRecentRegistrations(updated);
      return registrationRecord;
      
    } catch (error) {
      console.error('❌ Error in saveRecentRegistration:', error);
      showSnackbar('Warning: Could not save registration locally', 'warning');
      return null;
    }
  }, [currentUserGroupId]);

  const handleAddMember = async () => {
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'username', 'password', 'groupId'];
    const missingFields = requiredFields.filter(field => !newMember[field]?.trim());
    
    if (missingFields.length > 0) {
      setAddError(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newMember.email)) {
      setAddError('Please enter a valid email address');
      return;
    }

    // Validate password strength
    if (newMember.password.length < 6) {
      setAddError('Password must be at least 6 characters long');
      return;
    }

    setAddLoading(true);
    setAddError('');
    setRegistrationSuccess(null);
    setCopiedField(null);

    try {
      console.log('🚀 Creating member with data:', newMember);
      
      // STEP 1: Register via API
      const result = await membersService.createMember(newMember);
      console.log('✅ API registration successful:', result);
      
      // STEP 2: Save to local storage
      const localRecord = saveRecentRegistration(newMember);
      console.log('✅ Local storage save successful:', localRecord);
      
      // STEP 3: Show success message
      setRegistrationSuccess({
        ...newMember,
        message: 'Registration successful! User can now log in.',
        localRecord: localRecord,
        apiResponse: result,
        timestamp: new Date().toISOString()
      });
      
      showSnackbar('Member registered successfully!', 'success');
      
      // STEP 4: Reset form
      setNewMember({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        username: '',
        password: '',
        groupId: currentUserGroupId,
        role: 'Member',
        isActive: true,
        notes: '',
        gender: '',
        dateOfBirth: '',
        occupation: '',
        address: '',
      });
      
      // STEP 5: Refresh data
      fetchMembers();
      
    } catch (err) {
      console.error('❌ Add member error:', err);
      
      let errorMessage = 'Failed to register member';
      
      if (err.userMessage) {
        errorMessage = err.userMessage;
      } else if (err.detail) {
        errorMessage = err.detail;
      } else if (err.message) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      } else if (err.errors) {
        const errorMessages = Object.entries(err.errors)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('; ');
        errorMessage = `Validation errors: ${errorMessages}`;
      }
      
      setAddError(errorMessage);
      showSnackbar(errorMessage, 'error');
      
      // Even if API fails, try to save locally
      try {
        const localRecord = saveRecentRegistration(newMember);
        if (localRecord) {
          showSnackbar('Member saved locally. API registration failed.', 'warning');
        }
      } catch (localError) {
        console.error('Failed to save locally:', localError);
      }
    } finally {
      setAddLoading(false);
    }
  };

  const handleDelete = async () => {
    if (selectedMember) {
      try {
        // Check if it's a local record
        if (selectedMember.isLocalRecord) {
          // Remove from local storage
          const saved = localStorage.getItem(RECENT_REGISTRATIONS_KEY);
          if (saved) {
            const registrations = JSON.parse(saved);
            const updated = registrations.filter(r => r.id !== selectedMember.id);
            localStorage.setItem(RECENT_REGISTRATIONS_KEY, JSON.stringify(updated));
            setRecentRegistrations(updated);
          }
        } else {
          // Delete from API
          await membersService.deleteMember(selectedMember.id);
          fetchMembers();
        }
        
        setDeleteDialog(false);
        setSelectedMember(null);
        showSnackbar('Member deleted successfully', 'success');
      } catch (err) {
        console.error('Delete member error:', err);
        showSnackbar('Failed to delete member', 'error');
      }
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedMembers.length === 0) return;
    
    try {
      switch (bulkAction) {
        case 'activate':
          await Promise.all(
            selectedMembers.map(member => 
              membersService.updateMember(member.id, { isActive: true })
            )
          );
          showSnackbar(`${selectedMembers.length} members activated`, 'success');
          break;
        case 'deactivate':
          await Promise.all(
            selectedMembers.map(member => 
              membersService.updateMember(member.id, { isActive: false })
            )
          );
          showSnackbar(`${selectedMembers.length} members deactivated`, 'success');
          break;
        case 'export':
          exportSelectedMembers();
          return;
        default:
          break;
      }
      
      fetchMembers();
      setBulkDialog(false);
      setSelectedMembers([]);
      setBulkAction('');
      
    } catch (err) {
      console.error('Bulk action error:', err);
      showSnackbar('Failed to perform bulk action', 'error');
    }
  };

  const exportSelectedMembers = () => {
    const membersToExport = selectedMembers.length > 0 
      ? selectedMembers 
      : filteredMembers;
    
    const exportData = {
      exportedAt: new Date().toISOString(),
      total: membersToExport.length,
      members: membersToExport.map(member => ({
        id: member.id,
        firstName: member.firstName,
        lastName: member.lastName,
        email: member.email,
        phone: member.phone,
        username: member.username,
        role: member.role,
        groupId: member.groupId,
        isActive: member.isActive,
        joinedAt: member.joinedAt || member.registeredAt,
        isLocalRecord: member.isLocalRecord || false
      }))
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `members-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
    
    showSnackbar(`Exported ${membersToExport.length} members`, 'success');
    setBulkDialog(false);
  };

  const toggleMemberSelection = (memberId) => {
    setSelectedMembers(prev => {
      if (prev.includes(memberId)) {
        return prev.filter(id => id !== memberId);
      } else {
        return [...prev, memberId];
      }
    });
  };

  const selectAllMembers = () => {
    const allMemberIds = filteredMembers.map(m => m?.id).filter(Boolean);
    if (selectedMembers.length === allMemberIds.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(allMemberIds);
    }
  };

  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewMemberChange = (field) => (e) => {
    const value = field === 'isActive' ? e.target.checked : e.target.value;
    
    if (field === 'email') {
      setNewMember({
        ...newMember,
        email: value,
        username: newMember.username || value.split('@')[0]
      });
    } else {
      setNewMember({
        ...newMember,
        [field]: value
      });
    }
  };

  const resetAddForm = () => {
    setNewMember({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      username: '',
      password: '',
      groupId: currentUserGroupId,
      role: 'Member',
      isActive: true,
      notes: '',
      gender: '',
      dateOfBirth: '',
      occupation: '',
      address: '',
    });
    setAddError('');
    setRegistrationSuccess(null);
    setCopiedField(null);
    setOpenDialog(false);
  };

  const generateTempPassword = () => {
    const length = 12;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    setNewMember({
      ...newMember,
      password: password
    });
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
      showSnackbar(`${field.charAt(0).toUpperCase() + field.slice(1)} copied to clipboard`, 'success');
    });
  };

  const formatRoleDisplay = (role) => {
    const roleMap = {
      'Member': 'Member',
      'Admin': 'Administrator',
      'Treasurer': 'Treasurer',
      'Chairperson': 'Chairperson',
      'Secretary': 'Secretary'
    };
    return roleMap[role] || role;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(parseISO(dateString), 'PP');
    } catch {
      return dateString;
    }
  };

  const formatRelativeDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
    } catch {
      return dateString;
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'error';
      case 'pending': return 'warning';
      default: return 'default';
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'Admin': return 'error';
      case 'Treasurer': return 'warning';
      case 'Chairperson': return 'info';
      case 'Secretary': return 'secondary';
      default: return 'default';
    }
  };

  const MemberAvatar = ({ firstName, lastName, email, size = 40 }) => {
    const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 
                     email?.[0]?.toUpperCase() || '?';
    
    return (
      <Avatar 
        sx={{ 
          bgcolor: theme.palette.primary.main,
          width: size,
          height: size,
          fontSize: size * 0.35,
          fontWeight: 600,
        }}
      >
        {initials}
      </Avatar>
    );
  };

  const StatsCard = ({ title, value, icon, color, subtitle }) => (
    <Grow in timeout={500}>
      <Card 
        sx={{ 
          height: '100%',
          borderRadius: 2,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          border: '1px solid',
          borderColor: 'divider',
          transition: 'all 0.3s',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          }
        }}
      >
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ 
              bgcolor: alpha(theme.palette[color]?.main || theme.palette.primary.main, 0.1), 
              color: theme.palette[color]?.main || theme.palette.primary.main,
              width: 48,
              height: 48
            }}>
              {icon}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" fontWeight={800} color="text.primary">
                {value}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="caption" color="text.secondary">
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Grow>
  );

  const MemberCard = ({ member }) => (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        avatar={<MemberAvatar {...member} />}
        action={
          <IconButton>
            <MoreVert />
          </IconButton>
        }
        title={`${member.firstName || ''} ${member.lastName || ''}`}
        subheader={member.role}
      />
      <CardContent>
        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary">
            {member.email}
          </Typography>
          {member.phone && (
            <Typography variant="body2" color="text.secondary">
              {member.phone}
            </Typography>
          )}
          <Chip
            label={member.isActive ? 'Active' : 'Inactive'}
            size="small"
            color={member.isActive ? 'success' : 'error'}
            icon={member.isActive ? <CheckCircle /> : <ErrorIcon />}
          />
          {member.isLocalRecord && (
            <Chip
              label="Local"
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
        </Stack>
      </CardContent>
      <CardActions>
        <Button size="small" onClick={() => navigate(`/members/${member.id}`)}>
          View
        </Button>
        <Button size="small" onClick={() => navigate(`/members/${member.id}?edit=true`)}>
          Edit
        </Button>
      </CardActions>
    </Card>
  );

  const quickActions = [
    {
      icon: <QrCode />,
      name: 'Generate QR Code',
      color: 'primary',
      action: () => showSnackbar('QR Code generation coming soon!', 'info')
    },
    {
      icon: <EmailIcon />,
      name: 'Send Email',
      color: 'info',
      action: () => showSnackbar('Email feature coming soon!', 'info')
    },
    {
      icon: <WhatsApp />,
      name: 'Send WhatsApp',
      color: 'success',
      action: () => showSnackbar('WhatsApp integration coming soon!', 'info')
    },
    {
      icon: <GroupAdd />,
      name: 'Invite Members',
      color: 'warning',
      action: () => navigate('/members/invite')
    },
  ];

  const renderContent = () => {
    if (loading && !refreshing) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
          <CircularProgress />
        </Box>
      );
    }

    const displayMembers = filteredMembers.length > 0 ? filteredMembers : [];
    
    if (displayMembers.length === 0) {
      return (
        <Card sx={{ p: 8, textAlign: 'center' }}>
          <Groups sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No members found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {searchDebounced ? 'Try a different search term' : 'Start by adding your first member'}
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
            sx={{ borderRadius: 2 }}
          >
            Add First Member
          </Button>
        </Card>
      );
    }

    if (viewMode === 'grid') {
      return (
        <Grid container spacing={2}>
          {displayMembers.map((member, index) => (
            <Grid item xs={12} sm={6} md={4} key={member.id || `member-${index}`}>
              <MemberCard member={member} />
            </Grid>
          ))}
        </Grid>
      );
    }

    return (
      <>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell>Member</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell>Source</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {displayMembers.map((member, index) => (
                <TableRow 
                  key={member.id || `member-${index}`} 
                  hover
                  sx={{
                    '&:hover': { bgcolor: 'action.hover' },
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate(`/members/${member.id}`)}
                >
                  <TableCell>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <MemberAvatar {...member} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {member.firstName} {member.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          @{member.username || 'no-username'}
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
                    <Chip 
                      label={formatRoleDisplay(member.role)} 
                      size="small" 
                      color={getRoleColor(member.role)}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={member.isActive ? 'Active' : 'Inactive'}
                      size="small"
                      color={getStatusColor(member.isActive ? 'active' : 'inactive')}
                      icon={member.isActive ? <CheckCircle /> : <ErrorIcon />}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatRelativeDate(member.joinedAt || member.createdAt || member.registeredAt)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {member.isLocalRecord ? (
                      <Chip
                        label="Local"
                        size="small"
                        color="warning"
                        variant="outlined"
                      />
                    ) : (
                      <Chip
                        label="API"
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end" onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="View Profile">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/members/${member.id}`);
                          }}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/members/${member.id}?edit=true`);
                          }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMember(member);
                            setDeleteDialog(true);
                          }}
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

        {totalPages > 1 && (
          <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                Showing {displayMembers.length} of {stats.total} members
              </Typography>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size={isMobile ? "small" : "medium"}
                showFirstButton
                showLastButton
              />
            </Stack>
          </Box>
        )}
      </>
    );
  };

  return (
    <Box sx={{ 
      p: { xs: 1, sm: 2, md: 3 },
      bgcolor: 'background.default',
      minHeight: '100vh'
    }}>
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
        <Typography color="text.primary" sx={{ display: 'flex', alignItems: 'center' }}>
          <People sx={{ mr: 0.5, fontSize: 20 }} />
          Members
        </Typography>
      </Breadcrumbs>

      {/* Header */}
      <Grow in timeout={500}>
        <Paper
          sx={{
            mb: 3,
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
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
                👥 Members Management
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Manage {stats.total} members • {stats.active} active • {stats.newThisWeek} new this week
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
                  onClick={() => fetchMembers()}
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
              
              <Tooltip title="Quick Actions">
                <IconButton
                  onClick={(e) => setQuickActionsMenu(e.currentTarget)}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                  }}
                >
                  <MoreVert />
                </IconButton>
              </Tooltip>
              
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpenDialog(true)}
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'grey.100' },
                  px: 3,
                  py: 1,
                  borderRadius: 2,
                  fontWeight: 600,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                }}
              >
                Add Member
              </Button>
            </Stack>
          </Stack>
          
          <Stack 
            direction="row" 
            spacing={{ xs: 1, sm: 2 }}
            sx={{ 
              mt: { xs: 2, sm: 3 },
              flexWrap: 'wrap',
              gap: { xs: 1, sm: 2 },
            }}
          >
            <Chip 
              icon={<Groups sx={{ color: 'white' }} />} 
              label={`Total: ${stats.total} Members`}
              variant="filled"
              size="small"
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 600,
              }}
            />
            <Chip 
              icon={<CheckCircle sx={{ color: 'white' }} />} 
              label={`Active: ${stats.active}`}
              variant="filled"
              size="small"
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 600,
              }}
            />
            <Chip 
              icon={<ErrorIcon sx={{ color: 'white' }} />} 
              label={`Inactive: ${stats.inactive}`}
              variant="filled"
              size="small"
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 600,
              }}
            />
            <Chip 
              icon={<TrendingUp sx={{ color: 'white' }} />} 
              label={`New This Week: ${stats.newThisWeek}`}
              variant="filled"
              size="small"
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 600,
              }}
            />
          </Stack>
        </Paper>
      </Grow>

      {/* Stats Overview */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <StatsCard 
            title="Total Members"
            value={stats.total}
            icon={<Groups />}
            color="primary"
            subtitle="All registered members"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatsCard 
            title="Active Members"
            value={stats.active}
            icon={<CheckCircle />}
            color="success"
            subtitle="Currently active"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatsCard 
            title="Inactive"
            value={stats.inactive}
            icon={<ErrorIcon />}
            color="error"
            subtitle="Require attention"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatsCard 
            title="New This Week"
            value={stats.newThisWeek}
            icon={<TrendingUp />}
            color="info"
            subtitle="Recent registrations"
          />
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search members by name, email, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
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
              <Stack direction="row" spacing={1} justifyContent="flex-end" flexWrap="wrap">
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filter}
                    label="Status"
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <MenuItem value="all">All Status</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </Select>
                </FormControl>
                
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Sort By</InputLabel>
                  <Select
                    value={sortBy}
                    label="Sort By"
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <MenuItem value="name">Name</MenuItem>
                    <MenuItem value="date">Join Date</MenuItem>
                    <MenuItem value="role">Role</MenuItem>
                  </Select>
                </FormControl>
                
                <Tooltip title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}>
                  <IconButton
                    onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                    sx={{ border: '1px solid', borderColor: 'divider' }}
                  >
                    <Sort sx={{ 
                      transform: sortOrder === 'desc' ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.3s'
                    }} />
                  </IconButton>
                </Tooltip>

                <Tooltip title={viewMode === 'table' ? 'Grid View' : 'Table View'}>
                  <IconButton
                    onClick={() => setViewMode(prev => prev === 'table' ? 'grid' : 'table')}
                    sx={{ border: '1px solid', borderColor: 'divider' }}
                  >
                    {viewMode === 'table' ? <GridView /> : <ViewList />}
                  </IconButton>
                </Tooltip>
              </Stack>
            </Grid>
          </Grid>
          
          {apiError && (
            <Alert 
              severity="warning" 
              sx={{ 
                mt: 2,
                borderRadius: 2,
              }}
            >
              <Typography variant="body2">
                API Error: {apiError}. Showing locally stored data.
              </Typography>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Content */}
      <Card sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <CardContent sx={{ p: 0 }}>
          {renderContent()}
        </CardContent>
      </Card>

      {/* Quick Actions Menu */}
      <Menu
        anchorEl={quickActionsMenu}
        open={Boolean(quickActionsMenu)}
        onClose={() => setQuickActionsMenu(null)}
        PaperProps={{
          sx: {
            borderRadius: 2,
            minWidth: 200,
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          }
        }}
      >
        {quickActions.map((action) => (
          <MuiMenuItem 
            key={action.name}
            onClick={() => {
              action.action();
              setQuickActionsMenu(null);
            }}
            sx={{ py: 1.5 }}
          >
            <Stack direction="row" alignItems="center" spacing={2}>
              <Box sx={{ 
                width: 32, 
                height: 32, 
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(theme.palette[action.color]?.main || theme.palette.primary.main, 0.1),
                color: theme.palette[action.color]?.main || theme.palette.primary.main,
              }}>
                {action.icon}
              </Box>
              <Typography variant="body2">{action.name}</Typography>
            </Stack>
          </MuiMenuItem>
        ))}
      </Menu>

      {/* Dialogs and Modals */}
      <AddMemberDialog
        open={openDialog}
        onClose={resetAddForm}
        newMember={newMember}
        onNewMemberChange={handleNewMemberChange}
        onGeneratePassword={generateTempPassword}
        onAddMember={handleAddMember}
        addLoading={addLoading}
        addError={addError}
        registrationSuccess={registrationSuccess}
        copiedField={copiedField}
        onCopy={copyToClipboard}
        onResetForm={resetAddForm}
        onViewRegisteredUsers={() => {
          resetAddForm();
          setActiveTab(1);
        }}
        currentUserGroupId={currentUserGroupId}
      />

      <BulkActionDialog
        open={bulkDialog}
        onClose={() => setBulkDialog(false)}
        selectedCount={selectedMembers.length}
        bulkAction={bulkAction}
        onBulkActionChange={setBulkAction}
        onConfirm={handleBulkAction}
      />

      <DeleteConfirmationDialog
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        member={selectedMember}
        onConfirm={handleDelete}
      />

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
const AddMemberDialog = ({
  open,
  onClose,
  newMember,
  onNewMemberChange,
  onGeneratePassword,
  onAddMember,
  addLoading,
  addError,
  registrationSuccess,
  copiedField,
  onCopy,
  onResetForm,
  onViewRegisteredUsers,
  currentUserGroupId
}) => (
  <Dialog
    open={open}
    onClose={onClose}
    maxWidth="md"
    fullWidth
    PaperProps={{ sx: { borderRadius: 3 } }}
  >
    <DialogTitle>
      <Typography variant="h6" fontWeight={700}>
        {registrationSuccess ? '✅ Registration Successful' : 'Register New Member'}
      </Typography>
    </DialogTitle>
    <DialogContent>
      {registrationSuccess ? (
        <RegistrationSuccessContent
          registrationSuccess={registrationSuccess}
          copiedField={copiedField}
          onCopy={onCopy}
          onResetForm={onResetForm}
          onViewRegisteredUsers={onViewRegisteredUsers}
        />
      ) : (
        <AddMemberForm
          newMember={newMember}
          onNewMemberChange={onNewMemberChange}
          onGeneratePassword={onGeneratePassword}
          addError={addError}
          addLoading={addLoading}
          currentUserGroupId={currentUserGroupId}
        />
      )}
    </DialogContent>
    
    {!registrationSuccess && (
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} disabled={addLoading} sx={{ borderRadius: 2 }}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={onAddMember} 
          disabled={addLoading}
          sx={{ borderRadius: 2 }}
        >
          {addLoading ? 'Registering...' : 'Register Member'}
        </Button>
      </DialogActions>
    )}
  </Dialog>
);

const AddMemberForm = ({
  newMember,
  onNewMemberChange,
  onGeneratePassword,
  addError,
  addLoading,
  currentUserGroupId
}) => (
  <>
    {addError && (
      <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
        {addError}
      </Alert>
    )}
    
    <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
      <Typography variant="body2">
        Registering a member creates a user account for login. 
        Credentials will be saved locally in your browser.
      </Typography>
    </Alert>
    
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <TextField 
          fullWidth 
          label="First Name *"
          value={newMember.firstName}
          onChange={onNewMemberChange('firstName')}
          disabled={addLoading}
          required
          sx={{ mb: 2 }}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField 
          fullWidth 
          label="Last Name *"
          value={newMember.lastName}
          onChange={onNewMemberChange('lastName')}
          disabled={addLoading}
          required
          sx={{ mb: 2 }}
        />
      </Grid>
      <Grid item xs={12}>
        <TextField 
          fullWidth 
          label="Email *"
          type="email"
          value={newMember.email}
          onChange={onNewMemberChange('email')}
          disabled={addLoading}
          required
          sx={{ mb: 2 }}
          helperText="Used for communication and as default username"
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField 
          fullWidth 
          label="Phone Number"
          value={newMember.phone}
          onChange={onNewMemberChange('phone')}
          disabled={addLoading}
          sx={{ mb: 2 }}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField 
          fullWidth 
          label="Username *"
          value={newMember.username}
          onChange={onNewMemberChange('username')}
          disabled={addLoading}
          required
          sx={{ mb: 2 }}
          helperText="For login purposes - must be unique"
        />
      </Grid>
      <Grid item xs={12} md={9}>
        <TextField 
          fullWidth 
          label="Password *"
          type="password"
          value={newMember.password}
          onChange={onNewMemberChange('password')}
          disabled={addLoading}
          required
          helperText="Minimum 6 characters"
        />
      </Grid>
      <Grid item xs={12} md={3}>
        <Button 
          variant="outlined" 
          onClick={onGeneratePassword}
          disabled={addLoading}
          fullWidth
          sx={{ height: '56px' }}
        >
          Generate
        </Button>
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField 
          fullWidth 
          label="Group ID *"
          value={newMember.groupId || currentUserGroupId}
          onChange={onNewMemberChange('groupId')}
          disabled={addLoading}
          required
          sx={{ mb: 2 }}
          helperText="The stokvel/group this member belongs to"
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl fullWidth disabled={addLoading}>
          <InputLabel>Role *</InputLabel>
          <Select
            value={newMember.role}
            label="Role"
            onChange={onNewMemberChange('role')}
          >
            <MenuItem value="Member">Member</MenuItem>
            <MenuItem value="Admin">Administrator</MenuItem>
            <MenuItem value="Treasurer">Treasurer</MenuItem>
            <MenuItem value="Chairperson">Chairperson</MenuItem>
            <MenuItem value="Secretary">Secretary</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12}>
        <TextField 
          fullWidth 
          label="Notes (Optional)"
          value={newMember.notes}
          onChange={onNewMemberChange('notes')}
          disabled={addLoading}
          multiline
          rows={2}
          sx={{ mb: 2 }}
        />
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Switch
              checked={newMember.isActive}
              onChange={(e) => onNewMemberChange('isActive')({ target: { value: e.target.checked } })}
              disabled={addLoading}
            />
          }
          label="Active Member"
        />
      </Grid>
    </Grid>
  </>
);

const RegistrationSuccessContent = ({
  registrationSuccess,
  copiedField,
  onCopy,
  onResetForm,
  onViewRegisteredUsers
}) => (
  <Box sx={{ py: 2 }}>
    <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
      <Typography variant="subtitle2">
        Member has been successfully registered!
      </Typography>
      <Typography variant="body2" sx={{ mt: 1 }}>
        The user can now log in with the credentials below.
      </Typography>
    </Alert>
    
    <Card variant="outlined" sx={{ mb: 3, borderRadius: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom color="primary" fontWeight={600}>
          Member Credentials
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Share these credentials with the new member.
        </Typography>
        
        <Stack spacing={3}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Full Name
            </Typography>
            <Typography variant="body1" fontWeight={500}>
              {registrationSuccess.firstName} {registrationSuccess.lastName}
            </Typography>
          </Box>
          
          <Box>
            <Typography variant="caption" color="text.secondary">
              Email
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body1" sx={{ flexGrow: 1 }}>
                {registrationSuccess.email}
              </Typography>
              <IconButton
                size="small"
                onClick={() => onCopy(registrationSuccess.email, 'email')}
              >
                {copiedField === 'email' ? <Check fontSize="small" /> : <ContentCopy fontSize="small" />}
              </IconButton>
            </Box>
          </Box>
          
          <Box sx={{ bgcolor: 'warning.light', p: 2, borderRadius: 2, border: '1px solid', borderColor: 'warning.main' }}>
            <Typography variant="subtitle2" gutterBottom color="warning.dark" fontWeight={600}>
              ⚠️ Login Credentials
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Username
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontFamily: 'monospace', 
                    bgcolor: 'grey.100', 
                    p: 1, 
                    borderRadius: 1,
                    flexGrow: 1 
                  }}
                >
                  {registrationSuccess.username}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => onCopy(registrationSuccess.username, 'username')}
                >
                  {copiedField === 'username' ? <Check fontSize="small" /> : <ContentCopy fontSize="small" />}
                </IconButton>
              </Box>
            </Box>
            
            <Box>
              <Typography variant="caption" color="text.secondary">
                Password
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontFamily: 'monospace', 
                    bgcolor: 'grey.100', 
                    p: 1, 
                    borderRadius: 1,
                    flexGrow: 1 
                  }}
                >
                  {registrationSuccess.password}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => onCopy(registrationSuccess.password, 'password')}
                >
                  {copiedField === 'password' ? <Check fontSize="small" /> : <ContentCopy fontSize="small" />}
                </IconButton>
              </Box>
            </Box>
          </Box>
          
          <Alert severity="info">
            <Typography variant="body2">
              This registration has been saved to your browser's localStorage and will appear in the "Registered Users" tab.
            </Typography>
          </Alert>
        </Stack>
      </CardContent>
    </Card>
    
    <Stack direction="row" spacing={2} justifyContent="flex-end">
      <Button 
        variant="outlined" 
        onClick={onViewRegisteredUsers}
        sx={{ borderRadius: 2 }}
      >
        View Registered Users
      </Button>
      <Button 
        variant="contained" 
        onClick={onResetForm}
        sx={{ borderRadius: 2 }}
      >
        Add Another Member
      </Button>
    </Stack>
  </Box>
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
    <DialogTitle>
      <Typography variant="h6" fontWeight={600}>
        Bulk Actions ({selectedCount} members)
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
            <MenuItem value="activate">Activate Selected</MenuItem>
            <MenuItem value="deactivate">Deactivate Selected</MenuItem>
            <MenuItem value="export">Export Selected</MenuItem>
            <MenuItem value="delete">Delete Selected</MenuItem>
          </Select>
        </FormControl>
        
        {bulkAction === 'delete' && (
          <Alert severity="error">
            <Typography variant="body2">
              This will permanently delete {selectedCount} member{selectedCount !== 1 ? 's' : ''}. 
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

const DeleteConfirmationDialog = ({ open, onClose, member, onConfirm }) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
    <DialogTitle>
      <Typography variant="h6" fontWeight={600}>
        Delete Member
      </Typography>
    </DialogTitle>
    <DialogContent>
      <Alert severity="error" sx={{ mb: 2 }}>
        <Typography variant="body2">
          Are you sure you want to delete {member?.firstName} {member?.lastName}? 
          This action cannot be undone.
        </Typography>
      </Alert>
      <Typography variant="body2" color="text.secondary">
        Email: {member?.email}
      </Typography>
      {member?.phone && (
        <Typography variant="body2" color="text.secondary">
          Phone: {member.phone}
        </Typography>
      )}
      {member?.isLocalRecord && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          <Typography variant="body2">
            This is a locally stored record and will only be removed from your browser.
          </Typography>
        </Alert>
      )}
    </DialogContent>
    <DialogActions sx={{ p: 3, pt: 0 }}>
      <Button onClick={onClose} sx={{ borderRadius: 2 }}>
        Cancel
      </Button>
      <Button 
        onClick={onConfirm} 
        color="error" 
        variant="contained"
        sx={{ borderRadius: 2 }}
      >
        Delete
      </Button>
    </DialogActions>
  </Dialog>
);

export default Members;