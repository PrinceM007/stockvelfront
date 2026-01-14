import React, { useEffect, useState } from 'react';
import { membersService } from '../../services/members.service';
// Dialog components (add these imports at the top)
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

import { Link as RouterLink, useNavigate } from 'react-router-dom';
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
  TextField,
  InputAdornment,
  Tooltip,
  Pagination,
  CardHeader,
  Skeleton,
  Fade,
  Grow,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import {
  Search,
  Edit,
  Delete,
  Visibility,
  People,
  Add,
  MoreVert,
  CheckCircle,
  Error as ErrorIcon,
  Dashboard as DashboardIcon,
  FilterList,
  Sort,
  Refresh,
  Email,
  Phone,
  CalendarToday,
  AttachMoney,
  TrendingUp,
} from '@mui/icons-material';
import { format, parseISO, formatDistanceToNow } from 'date-fns';

const MembersList = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [searchDebounced, setSearchDebounced] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    newThisWeek: 0,
  });
  const [selectedMember, setSelectedMember] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [moreMenuAnchor, setMoreMenuAnchor] = useState(null);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchDebounced(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchMembers();
  }, [page, searchDebounced, filter, sortBy, sortOrder]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {
        page,
        pageSize: 20,
        search: searchDebounced,
        status: filter !== 'all' ? filter : undefined,
        sortBy: `${sortBy}_${sortOrder}`
      };
      
      const data = await membersService.getMembers(params);
      
      // Handle different response formats
      let membersArray = [];
      let totalCount = 0;
      
      if (Array.isArray(data)) {
        membersArray = data;
        totalCount = data.length;
      } else if (data && typeof data === 'object') {
        if (Array.isArray(data.items)) {
          membersArray = data.items;
          totalCount = data.totalCount || data.items.length;
        } else if (Array.isArray(data.members)) {
          membersArray = data.members;
          totalCount = data.total || data.members.length;
        } else if (Array.isArray(data.data)) {
          membersArray = data.data;
          totalCount = data.total || data.data.length;
        } else {
          const arrayKeys = Object.keys(data).filter(key => Array.isArray(data[key]));
          if (arrayKeys.length > 0) {
            membersArray = data[arrayKeys[0]];
            totalCount = membersArray.length;
          }
        }
      }
      
      setMembers(membersArray);
      setTotalPages(Math.ceil((totalCount || 0) / 20));
      
      // Calculate stats
      const activeMembers = membersArray.filter(m => m.isActive).length || 0;
      const inactiveMembers = membersArray.filter(m => !m.isActive).length || 0;
      
      setStats({
        total: totalCount || 0,
        active: activeMembers,
        inactive: inactiveMembers,
        newThisWeek: 0,
      });
      
    } catch (err) {
      console.error('Error fetching members:', err);
      setError(err.message || 'Failed to fetch members');
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (selectedMember) {
      try {
        await membersService.deleteMember(selectedMember.id);
        fetchMembers();
        setDeleteDialog(false);
        setSelectedMember(null);
      } catch (error) {
        alert(error.detail || 'Failed to delete member');
      }
    }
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

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'R 0.00';
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const MemberAvatar = ({ firstName, lastName, email }) => {
    const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 
                     email?.[0]?.toUpperCase() || '?';
    
    return (
      <Avatar 
        sx={{ 
          bgcolor: theme.palette.primary.main,
          width: 40,
          height: 40,
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        {initials}
      </Avatar>
    );
  };

  const StatsCard = ({ title, value, icon, color }) => (
    <Card sx={{ height: '100%', borderRadius: 2 }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar sx={{ 
            bgcolor: alpha(theme.palette[color].main, 0.1), 
            color: theme.palette[color].main,
            width: 48,
            height: 48
          }}>
            {icon}
          </Avatar>
          <Box>
            <Typography variant="h4" fontWeight={800}>
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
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
      <Paper sx={{ mb: 4, p: 3, borderRadius: 2, bgcolor: 'primary.main', color: 'white' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" component="h1" fontWeight={800}>
              👥 Members Directory
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Manage {stats.total} members • {stats.active} active
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/members/register')}
            sx={{ 
              bgcolor: 'white',
              color: 'primary.main',
              '&:hover': { bgcolor: 'grey.100' },
              fontWeight: 600,
            }}
          >
            Add Member
          </Button>
        </Stack>
      </Paper>

      {/* Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <StatsCard 
            title="Total Members"
            value={stats.total}
            icon={<People />}
            color="primary"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatsCard 
            title="Active Members"
            value={stats.active}
            icon={<CheckCircle />}
            color="success"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatsCard 
            title="Inactive Members"
            value={stats.inactive}
            icon={<ErrorIcon />}
            color="error"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatsCard 
            title="New This Week"
            value={stats.newThisWeek}
            icon={<TrendingUp />}
            color="info"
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
                
                <Tooltip title="Refresh">
                  <IconButton
                    onClick={fetchMembers}
                    sx={{ border: '1px solid', borderColor: 'divider' }}
                  >
                    <Refresh />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
          <Button 
            onClick={fetchMembers} 
            sx={{ ml: 2 }}
            size="small"
          >
            Retry
          </Button>
        </Alert>
      )}

      {/* Members Table */}
      <Card sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Loading members...
              </Typography>
            </Box>
          ) : members.length === 0 ? (
            <Box sx={{ p: 8, textAlign: 'center' }}>
              <People sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No members found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {searchDebounced ? 'Try a different search term' : 'Start by adding your first member'}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate('/members/register')}
                sx={{ borderRadius: 2 }}
              >
                Add First Member
              </Button>
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Member</TableCell>
                      <TableCell>Contact</TableCell>
                      <TableCell>Joined</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Contributions</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {members.map((member) => (
                      <TableRow 
                        key={member.id} 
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
                                {member.role || 'Member'}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Stack spacing={0.5}>
                            <Typography variant="body2">
                              {member.email}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {member.phone || 'No phone'}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {formatRelativeDate(member.joinedAt)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(member.joinedAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={member.isActive ? 'Active' : 'Inactive'}
                            size="small"
                            color={member.isActive ? 'success' : 'error'}
                            icon={member.isActive ? <CheckCircle /> : <ErrorIcon />}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {formatCurrency(member.totalContributions)}
                          </Typography>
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
                                  navigate(`/members/${member.id}/edit`);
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

              {/* Pagination */}
              {totalPages > 1 && (
                <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      Showing {members.length} of {stats.total} members
                    </Typography>
                    <Pagination
                      count={totalPages}
                      page={page}
                      onChange={(e, value) => setPage(value)}
                      color="primary"
                      size="medium"
                      showFirstButton
                      showLastButton
                    />
                  </Stack>
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Delete Member
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="body2">
              Are you sure you want to delete {selectedMember?.firstName} {selectedMember?.lastName}? 
              This action cannot be undone.
            </Typography>
          </Alert>
          <Typography variant="body2" color="text.secondary">
            Email: {selectedMember?.email}
          </Typography>
          {selectedMember?.phone && (
            <Typography variant="body2" color="text.secondary">
              Phone: {selectedMember.phone}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setDeleteDialog(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button 
            onClick={handleDelete} 
            color="error" 
            variant="contained"
            sx={{ borderRadius: 2 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};


export default MembersList;