import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { membersService } from '../../services/members.service';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  CircularProgress,
  Box,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  InputAdornment,
  IconButton,
  Breadcrumbs,
  Link,
  Divider,
  Chip,
  Avatar,
  alpha,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  ArrowBack,
  Add,
  Email,
  Phone,
  Person,
  Check,
  ContentCopy,
  Dashboard as DashboardIcon,
  People,
  AccountCircle,
  Security,
  VerifiedUser,
  GroupAdd,
  Send,
  QrCode,
  Download,
  Print,
  Share,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { format } from 'date-fns';

const RegisterMember = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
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
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const [showCredentials, setShowCredentials] = useState(false);
  const currentUserGroupId = localStorage.getItem('currentGroupId') || 'default-group';

  // Pre-fill groupId
  useEffect(() => {
    if (currentUserGroupId && !formData.groupId) {
      setFormData(prev => ({
        ...prev,
        groupId: currentUserGroupId,
        username: prev.username || prev.email?.split('@')[0] || ''
      }));
    }
  }, [currentUserGroupId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Auto-generate username from email
    if (name === 'email' && !formData.username) {
      const username = value.split('@')[0];
      setFormData(prev => ({
        ...prev,
        username: username || ''
      }));
    }
  };

  const generateTempPassword = () => {
    const length = 12;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    setFormData(prev => ({
      ...prev,
      password: password
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate required fields
      const requiredFields = ['firstName', 'lastName', 'email', 'username', 'password', 'groupId'];
      const missingFields = requiredFields.filter(field => !formData[field]?.trim());
      
      if (missingFields.length > 0) {
        throw new Error(`Please fill in all required fields: ${missingFields.join(', ')}`);
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        throw new Error('Please enter a valid email address');
      }

      // Validate password strength
      if (formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      const result = await membersService.createMember(formData);
      
      // Save to local storage as backup
      const registrationRecord = {
        id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...formData,
        registeredAt: new Date().toISOString(),
        totalContributions: 0,
        isLocalRecord: true,
        source: 'registration_form'
      };
      
      const existing = JSON.parse(localStorage.getItem('stokvels_recent_member_registrations_v2') || '[]');
      const updated = [registrationRecord, ...existing].slice(0, 100);
      localStorage.setItem('stokvels_recent_member_registrations_v2', JSON.stringify(updated));
      
      setSuccess({
        ...formData,
        message: 'Registration successful! User can now log in.',
        localRecord: registrationRecord,
        apiResponse: result,
        timestamp: new Date().toISOString()
      });
      
      setShowCredentials(true);
      
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.userMessage || err.detail || err.message || 'Failed to register member');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const resetForm = () => {
    setFormData({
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
    setError('');
    setSuccess(null);
    setShowCredentials(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'PPpp');
  };

  const MemberAvatar = ({ firstName, lastName, email }) => {
    const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 
                     email?.[0]?.toUpperCase() || '?';
    
    return (
      <Avatar 
        sx={{ 
          bgcolor: theme.palette.primary.main,
          width: 80,
          height: 80,
          fontSize: 32,
          fontWeight: 800,
        }}
      >
        {initials}
      </Avatar>
    );
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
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
          <GroupAdd sx={{ mr: 0.5, fontSize: 20 }} />
          Register Member
        </Typography>
      </Breadcrumbs>

      {/* Header */}
      <Paper sx={{ mb: 4, p: 3, borderRadius: 2, bgcolor: 'primary.main', color: 'white' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" component="h1" fontWeight={800}>
              📝 Register New Member
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Add a new member to your stokvel group
            </Typography>
          </Box>
          
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => navigate('/members')}
            sx={{ 
              bgcolor: 'white',
              color: 'primary.main',
              '&:hover': { bgcolor: 'grey.100' },
              fontWeight: 600,
            }}
          >
            Back to Members
          </Button>
        </Stack>
      </Paper>

      {/* Success Dialog */}
      <Dialog
        open={showCredentials}
        onClose={() => {}}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={700}>
            ✅ Registration Successful
          </Typography>
        </DialogTitle>
        <DialogContent>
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
                <Stack direction="row" spacing={3} alignItems="center" sx={{ mb: 3 }}>
                  <MemberAvatar {...formData} />
                  <Box>
                    <Typography variant="h5" fontWeight={700}>
                      {formData.firstName} {formData.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formData.email}
                    </Typography>
                    <Chip
                      label={formData.role}
                      size="small"
                      color="primary"
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </Stack>

                <Typography variant="h6" gutterBottom color="primary" fontWeight={600}>
                  Member Credentials
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Share these credentials with the new member.
                </Typography>
                
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Email
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body1" sx={{ flexGrow: 1 }}>
                        {formData.email}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => copyToClipboard(formData.email, 'email')}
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
                          {formData.username}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(formData.username, 'username')}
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
                          {formData.password}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(formData.password, 'password')}
                        >
                          {copiedField === 'password' ? <Check fontSize="small" /> : <ContentCopy fontSize="small" />}
                        </IconButton>
                      </Box>
                    </Box>
                  </Box>
                  
                  <Alert severity="info">
                    <Typography variant="body2">
                      This registration has been saved to your browser's localStorage.
                    </Typography>
                  </Alert>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            variant="outlined"
            onClick={() => {
              setShowCredentials(false);
              navigate('/members');
            }}
            sx={{ borderRadius: 2 }}
          >
            Back to Members
          </Button>
          <Button 
            variant="contained"
            onClick={() => {
              resetForm();
              setShowCredentials(false);
            }}
            sx={{ borderRadius: 2 }}
          >
            Add Another Member
          </Button>
        </DialogActions>
      </Dialog>

      {/* Registration Form */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                Member Information
              </Typography>
              
              {error && (
                <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                  {error}
                </Alert>
              )}
              
              <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="First Name *"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      disabled={loading}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Last Name *"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      disabled={loading}
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Email Address *"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={loading}
                      required
                      helperText="Used for communication and login"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone Number"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Username *"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      disabled={loading}
                      required
                      helperText="For login purposes"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={9}>
                    <TextField
                      fullWidth
                      label="Password *"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      disabled={loading}
                      required
                      helperText="Minimum 6 characters"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={3}>
                    <Button
                      variant="outlined"
                      onClick={generateTempPassword}
                      disabled={loading}
                      fullWidth
                      sx={{ height: '56px' }}
                    >
                      Generate
                    </Button>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Group ID *"
                      name="groupId"
                      value={formData.groupId}
                      onChange={handleChange}
                      disabled={loading}
                      required
                      helperText="Stokvel group identifier"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth disabled={loading}>
                      <InputLabel>Role *</InputLabel>
                      <Select
                        name="role"
                        value={formData.role}
                        label="Role"
                        onChange={handleChange}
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
                      label="Address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      disabled={loading}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Occupation"
                      name="occupation"
                      value={formData.occupation}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Date of Birth"
                      name="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      disabled={loading}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Notes"
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      disabled={loading}
                      multiline
                      rows={3}
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          name="isActive"
                          checked={formData.isActive}
                          onChange={handleChange}
                          disabled={loading}
                        />
                      }
                      label="Active Member"
                    />
                  </Grid>
                </Grid>
                
                <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => navigate('/members')}
                    disabled={loading}
                    sx={{ borderRadius: 2 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <Add />}
                    sx={{ borderRadius: 2 }}
                  >
                    {loading ? 'Registering...' : 'Register Member'}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            {/* Quick Tips Card */}
            <Card sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  💡 Quick Tips
                </Typography>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={600}>
                      Required Fields
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      All fields marked with * are required
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={600}>
                      Password Security
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Use the Generate button for a strong password
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={600}>
                      Username
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Auto-generated from email if left empty
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
            
            {/* Preview Card */}
            <Card sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  👤 Member Preview
                </Typography>
                <Stack spacing={2} alignItems="center" sx={{ mt: 2 }}>
                  <MemberAvatar {...formData} />
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" fontWeight={600}>
                      {formData.firstName || 'First'} {formData.lastName || 'Last'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formData.email || 'email@example.com'}
                    </Typography>
                    <Chip
                      label={formData.role || 'Member'}
                      size="small"
                      color="primary"
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};

export default RegisterMember;