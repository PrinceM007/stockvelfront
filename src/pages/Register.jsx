import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid,
  Avatar,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  InputAdornment,
  IconButton,
  Divider,
  Snackbar,
  alpha,
  useTheme,
  StepConnector,
  stepConnectorClasses,
  styled,
  Tooltip,
  Chip,
  LinearProgress,
  Fade,
  Zoom,
  Slide,
  MobileStepper,
  useMediaQuery,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Switch,
  FormControlLabel,
  Collapse,
  RadioGroup,
  Radio,
  FormLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
} from '@mui/material';
import {
  LockOutlined,
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  BadgeOutlined,
  GroupAdd,
  VerifiedUser,
  CheckCircle,
  Error as ErrorIcon,
  ArrowForward,
  ArrowBack,
  Visibility,
  VisibilityOff,
  Security,
  AccountBalance,
  Description,
  AttachMoney,
  Percent,
  CalendarToday,
  Business,
  AdminPanelSettings,
  Rule,
  Save,
  Info,
  Warning,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  Check,
  ExpandMore,
  Settings,
  TrendingUp,
  TrendingDown,
  Help,
  Receipt,
  MonetizationOn,
  Timer,
  Gavel,
  Share,
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';
import authService from '../services/auth.service';

// Animations
const slideUp = keyframes`
  from { 
    opacity: 0; 
    transform: translateY(30px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
`;

const shimmer = keyframes`
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
`;

const CustomConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 22,
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[800] : '#eaeaf0',
    borderRadius: 1,
    [`&.${stepConnectorClasses.active}`]: {
      backgroundImage: 'linear-gradient(136deg, #667eea 0%, #764ba2 100%)',
    },
    [`&.${stepConnectorClasses.completed}`]: {
      backgroundImage: 'linear-gradient(136deg, #667eea 0%, #764ba2 100%)',
    },
  },
}));

const steps = [
  { 
    label: 'Stokvel Details', 
    icon: <Business />,
    description: 'Basic information about your stokvel',
    color: '#667eea',
  },
  { 
    label: 'Admin Account', 
    icon: <AdminPanelSettings />,
    description: 'Create the administrator account',
    color: '#764ba2',
  },
  { 
    label: 'Business Rules', 
    icon: <Rule />,
    description: 'Configure your stokvel rules',
    color: '#f46b45',
  },
];

const Register = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordFeedback, setPasswordFeedback] = useState('');
  const [showAdvancedRules, setShowAdvancedRules] = useState(false);
  const [estimatedMonthlyFees, setEstimatedMonthlyFees] = useState(0);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [rulesExpanded, setRulesExpanded] = useState({
    contributions: true,
    fees: false,
    loans: false,
    penalties: false,
  });
  
  const [formData, setFormData] = useState({
    // Stokvel Details
    tenantName: '',
    tenantDescription: '',
    
    // Admin Account
    adminUsername: '',
    adminPassword: '',
    adminFirstName: '',
    adminLastName: '',
    adminEmail: '',
    adminPhone: '',
    
    // Business Rules
    contributionRule: {
      amount: 1000,
      dueDayOfMonth: 1,
      cycle: 1, // 1 = Monthly
    },
    adminFeeRule: {
      percentage: 2.5,
      fixedAmount: 0,
      chargeTiming: 1, // 1 = Arrears
      isActive: true,
    },
    loanRule: {
      monthlyInterestRate: 1.5,
      accrualMethod: 1, // 1 = Simple
      disallowNewLoanIfOutstanding: true,
      disallowIfDelinquent: true,
    },
    penaltyRule: {
      fixedAmount: 50,
      percentage: 5,
      graceDays: 7,
      isActive: true,
    },
    distributionSetting: {
      defaultDescription: 'Monthly Distribution',
      defaultBenefitAmount: 0,
    },
  });
  
  const [validationErrors, setValidationErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Check password strength
  useEffect(() => {
    if (formData.adminPassword) {
      const password = formData.adminPassword;
      let strength = 0;
      let feedback = '';
      
      // Length checks
      if (password.length >= 8) strength += 20;
      if (password.length >= 12) strength += 10;
      
      // Character variety checks
      if (/[a-z]/.test(password)) strength += 15;
      if (/[A-Z]/.test(password)) strength += 15;
      if (/[0-9]/.test(password)) strength += 15;
      if (/[^a-zA-Z0-9]/.test(password)) strength += 15;
      
      // Additional complexity
      if (/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(password)) strength += 10;
      
      if (strength < 30) feedback = 'Weak';
      else if (strength < 50) feedback = 'Fair';
      else if (strength < 70) feedback = 'Good';
      else if (strength < 85) feedback = 'Strong';
      else feedback = 'Very Strong';
      
      setPasswordStrength(Math.min(strength, 100));
      setPasswordFeedback(feedback);
    } else {
      setPasswordStrength(0);
      setPasswordFeedback('');
    }
  }, [formData.adminPassword]);

  // Calculate estimated monthly fees
  useEffect(() => {
    const contributionTotal = formData.contributionRule.amount || 0;
    const percentageFee = (contributionTotal * (formData.adminFeeRule.percentage || 0)) / 100;
    const totalFee = percentageFee + (formData.adminFeeRule.fixedAmount || 0);
    setEstimatedMonthlyFees(totalFee);
  }, [formData.contributionRule.amount, formData.adminFeeRule.percentage, formData.adminFeeRule.fixedAmount]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle nested objects
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    // Mark field as touched
    setTouchedFields(prev => ({
      ...prev,
      [name]: true,
    }));
    
    if (error) setError('');
  };

  const handleBlur = (field) => {
    setTouchedFields(prev => ({
      ...prev,
      [field]: true,
    }));
  };

  const validateStep = (step) => {
    const errors = {};
    
    if (step === 0) {
      if (!formData.tenantName.trim()) {
        errors.tenantName = 'Stokvel name is required';
      } else if (formData.tenantName.length < 3) {
        errors.tenantName = 'Stokvel name must be at least 3 characters';
      } else if (formData.tenantName.length > 50) {
        errors.tenantName = 'Stokvel name must be less than 50 characters';
      } else if (!/^[a-zA-Z0-9\s-]+$/.test(formData.tenantName)) {
        errors.tenantName = 'Stokvel name can only contain letters, numbers, spaces, and hyphens';
      }
      
      if (formData.tenantDescription && formData.tenantDescription.length > 500) {
        errors.tenantDescription = 'Description must be less than 500 characters';
      }
    }
    
    if (step === 1) {
      if (!formData.adminUsername.trim()) {
        errors.adminUsername = 'Username is required';
      } else if (formData.adminUsername.length < 3) {
        errors.adminUsername = 'Username must be at least 3 characters';
      } else if (formData.adminUsername.length > 20) {
        errors.adminUsername = 'Username must be less than 20 characters';
      } else if (!/^[a-zA-Z0-9_]+$/.test(formData.adminUsername)) {
        errors.adminUsername = 'Username can only contain letters, numbers, and underscores';
      }
      
      if (!formData.adminPassword) {
        errors.adminPassword = 'Password is required';
      } else if (formData.adminPassword.length < 8) {
        errors.adminPassword = 'Password must be at least 8 characters';
      } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.adminPassword)) {
        errors.adminPassword = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
      }
      
      if (!confirmPassword) {
        errors.confirmPassword = 'Please confirm your password';
      } else if (confirmPassword !== formData.adminPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
      
      if (!formData.adminFirstName.trim()) {
        errors.adminFirstName = 'First name is required';
      } else if (formData.adminFirstName.length < 2) {
        errors.adminFirstName = 'First name must be at least 2 characters';
      } else if (!/^[a-zA-Z\s-]+$/.test(formData.adminFirstName)) {
        errors.adminFirstName = 'First name can only contain letters, spaces, and hyphens';
      }
      
      if (!formData.adminLastName.trim()) {
        errors.adminLastName = 'Last name is required';
      } else if (formData.adminLastName.length < 2) {
        errors.adminLastName = 'Last name must be at least 2 characters';
      } else if (!/^[a-zA-Z\s-]+$/.test(formData.adminLastName)) {
        errors.adminLastName = 'Last name can only contain letters, spaces, and hyphens';
      }
      
      if (!formData.adminEmail.trim()) {
        errors.adminEmail = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.adminEmail)) {
        errors.adminEmail = 'Invalid email format';
      }
      
      if (formData.adminPhone && !/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(formData.adminPhone)) {
        errors.adminPhone = 'Invalid phone number format';
      }
    }
    
    if (step === 2) {
      if (formData.contributionRule.amount <= 0) {
        errors['contributionRule.amount'] = 'Contribution amount must be greater than 0';
      } else if (formData.contributionRule.amount > 100000) {
        errors['contributionRule.amount'] = 'Contribution amount cannot exceed R100,000';
      }
      
      if (formData.contributionRule.dueDayOfMonth < 1 || formData.contributionRule.dueDayOfMonth > 28) {
        errors['contributionRule.dueDayOfMonth'] = 'Due day must be between 1 and 28';
      }
      
      if (formData.adminFeeRule.percentage < 0 || formData.adminFeeRule.percentage > 20) {
        errors['adminFeeRule.percentage'] = 'Percentage must be between 0 and 20%';
      }
      
      if (formData.adminFeeRule.fixedAmount < 0 || formData.adminFeeRule.fixedAmount > 1000) {
        errors['adminFeeRule.fixedAmount'] = 'Fixed amount must be between 0 and R1,000';
      }
      
      if (formData.loanRule.monthlyInterestRate < 0 || formData.loanRule.monthlyInterestRate > 5) {
        errors['loanRule.monthlyInterestRate'] = 'Interest rate must be between 0 and 5%';
      }
      
      if (formData.penaltyRule.fixedAmount < 0 || formData.penaltyRule.fixedAmount > 500) {
        errors['penaltyRule.fixedAmount'] = 'Penalty amount must be between 0 and R500';
      }
      
      if (formData.penaltyRule.percentage < 0 || formData.penaltyRule.percentage > 20) {
        errors['penaltyRule.percentage'] = 'Penalty percentage must be between 0 and 20%';
      }
      
      if (formData.penaltyRule.graceDays < 0 || formData.penaltyRule.graceDays > 30) {
        errors['penaltyRule.graceDays'] = 'Grace days must be between 0 and 30';
      }
      
      if (!acceptTerms) {
        errors.acceptTerms = 'You must accept the terms and conditions';
      }
    }
    
    return errors;
  };

  const handleNext = () => {
    const errors = validateStep(activeStep);
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError('Please fix the errors before continuing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    setActiveStep((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    // Validate final step
    const errors = validateStep(2);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError('Please fix the errors before submitting');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Prepare data for API
      const registrationData = {
        tenantName: formData.tenantName,
        tenantDescription: formData.tenantDescription,
        adminUsername: formData.adminUsername,
        adminPassword: formData.adminPassword,
        adminFirstName: formData.adminFirstName,
        adminLastName: formData.adminLastName,
        adminEmail: formData.adminEmail,
        adminPhone: formData.adminPhone || '',
        contributionRule: {
          amount: parseFloat(formData.contributionRule.amount),
          dueDayOfMonth: parseInt(formData.contributionRule.dueDayOfMonth),
          cycle: parseInt(formData.contributionRule.cycle),
        },
        adminFeeRule: {
          percentage: parseFloat(formData.adminFeeRule.percentage),
          fixedAmount: parseFloat(formData.adminFeeRule.fixedAmount),
          chargeTiming: parseInt(formData.adminFeeRule.chargeTiming),
          isActive: formData.adminFeeRule.isActive,
        },
        loanRule: {
          monthlyInterestRate: parseFloat(formData.loanRule.monthlyInterestRate),
          accrualMethod: parseInt(formData.loanRule.accrualMethod),
          disallowNewLoanIfOutstanding: formData.loanRule.disallowNewLoanIfOutstanding,
          disallowIfDelinquent: formData.loanRule.disallowIfDelinquent,
        },
        penaltyRule: {
          fixedAmount: parseFloat(formData.penaltyRule.fixedAmount),
          percentage: parseFloat(formData.penaltyRule.percentage),
          graceDays: parseInt(formData.penaltyRule.graceDays),
          isActive: formData.penaltyRule.isActive,
        },
        distributionSetting: {
          defaultDescription: formData.distributionSetting.defaultDescription,
          defaultBenefitAmount: parseFloat(formData.distributionSetting.defaultBenefitAmount),
        },
      };
      
      const result = await authService.register(registrationData);
      
      if (result.success) {
        setActiveStep(3); // Success step
        setSuccessMessage('🎉 Stokvel created successfully! Redirecting to dashboard...');
        setShowSuccess(true);
        
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 2000);
      }
    } catch (err) {
      console.error('Registration error:', err);
      
      // Handle specific error messages
      let errorMessage = err.message || 'Registration failed';
      
      if (err.message?.includes('already exists')) {
        errorMessage = 'A stokvel with this name already exists. Please choose a different name.';
      } else if (err.message?.includes('username')) {
        errorMessage = 'Username is already taken. Please choose a different username.';
      } else if (err.message?.includes('email')) {
        errorMessage = 'Email is already registered. Please use a different email.';
      } else if (err.message?.includes('Network error')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      
      setError(errorMessage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  const getFieldError = (fieldName) => {
    return validationErrors[fieldName] || '';
  };

  const isFieldTouched = (fieldName) => {
    return touchedFields[fieldName] || false;
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 30) return 'error';
    if (passwordStrength < 50) return 'warning';
    if (passwordStrength < 70) return 'info';
    if (passwordStrength < 85) return 'primary';
    return 'success';
  };

  const getPasswordRequirements = () => {
    const password = formData.adminPassword || '';
    return [
      { label: 'At least 8 characters', met: password.length >= 8 },
      { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
      { label: 'Lowercase letter', met: /[a-z]/.test(password) },
      { label: 'Number', met: /[0-9]/.test(password) },
      { label: 'Special character', met: /[^a-zA-Z0-9]/.test(password) },
    ];
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Fade in timeout={500}>
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: steps[0].color }}>
                Tell us about your Stokvel
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                This information will be used to create your stokvel profile and will be visible to members
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Stokvel Name"
                    name="tenantName"
                    value={formData.tenantName}
                    onChange={handleChange}
                    onBlur={() => handleBlur('tenantName')}
                    required
                    error={isFieldTouched('tenantName') && !!getFieldError('tenantName')}
                    helperText={isFieldTouched('tenantName') && getFieldError('tenantName')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Business sx={{ color: steps[0].color }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    Choose a unique name for your stokvel (e.g., "Sunshine Savings Club")
                  </Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="tenantDescription"
                    value={formData.tenantDescription}
                    onChange={handleChange}
                    multiline
                    rows={3}
                    error={!!getFieldError('tenantDescription')}
                    helperText={getFieldError('tenantDescription') || 'Brief description of your stokvel (optional)'}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Description color="action" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Card variant="outlined" sx={{ 
                    p: 2, 
                    borderRadius: 2,
                    bgcolor: alpha(steps[0].color, 0.02),
                    borderColor: alpha(steps[0].color, 0.2),
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Info color="info" />
                      <Typography variant="body2" color="text.secondary">
                        Your stokvel will be created with default rules. You can customize these in the next step.
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          </Fade>
        );
        
      case 1:
        return (
          <Fade in timeout={500}>
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: steps[1].color }}>
                Create Admin Account
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                This will be the administrator account for your stokvel with full management permissions
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Username"
                    name="adminUsername"
                    value={formData.adminUsername}
                    onChange={handleChange}
                    onBlur={() => handleBlur('adminUsername')}
                    required
                    error={isFieldTouched('adminUsername') && !!getFieldError('adminUsername')}
                    helperText={isFieldTouched('adminUsername') && getFieldError('adminUsername')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlined sx={{ color: steps[1].color }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="adminEmail"
                    type="email"
                    value={formData.adminEmail}
                    onChange={handleChange}
                    onBlur={() => handleBlur('adminEmail')}
                    required
                    error={isFieldTouched('adminEmail') && !!getFieldError('adminEmail')}
                    helperText={isFieldTouched('adminEmail') && getFieldError('adminEmail')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlined sx={{ color: steps[1].color }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="First Name"
                    name="adminFirstName"
                    value={formData.adminFirstName}
                    onChange={handleChange}
                    onBlur={() => handleBlur('adminFirstName')}
                    required
                    error={isFieldTouched('adminFirstName') && !!getFieldError('adminFirstName')}
                    helperText={isFieldTouched('adminFirstName') && getFieldError('adminFirstName')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <BadgeOutlined color="action" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Last Name"
                    name="adminLastName"
                    value={formData.adminLastName}
                    onChange={handleChange}
                    onBlur={() => handleBlur('adminLastName')}
                    required
                    error={isFieldTouched('adminLastName') && !!getFieldError('adminLastName')}
                    helperText={isFieldTouched('adminLastName') && getFieldError('adminLastName')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <BadgeOutlined color="action" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Phone Number (Optional)"
                    name="adminPhone"
                    value={formData.adminPhone}
                    onChange={handleChange}
                    onBlur={() => handleBlur('adminPhone')}
                    error={isFieldTouched('adminPhone') && !!getFieldError('adminPhone')}
                    helperText={isFieldTouched('adminPhone') && (getFieldError('adminPhone') || 'For SMS notifications')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneOutlined color="action" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Password"
                    name="adminPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.adminPassword}
                    onChange={handleChange}
                    onBlur={() => handleBlur('adminPassword')}
                    required
                    error={isFieldTouched('adminPassword') && !!getFieldError('adminPassword')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={{ color: steps[1].color }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                  
                  {/* Password strength meter */}
                  {formData.adminPassword && (
                    <Box sx={{ mt: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="caption" fontWeight={600}>
                          Password Strength
                        </Typography>
                        <Chip
                          label={passwordFeedback}
                          size="small"
                          color={getPasswordStrengthColor()}
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={passwordStrength}
                        color={getPasswordStrengthColor()}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          bgcolor: alpha(theme.palette.grey[500], 0.2),
                          mb: 2,
                        }}
                      />
                      
                      {/* Password requirements */}
                      <Grid container spacing={1}>
                        {getPasswordRequirements().map((req, index) => (
                          <Grid item xs={12} sm={6} key={index}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {req.met ? (
                                <CheckCircle sx={{ fontSize: 16, color: 'success.main' }} />
                              ) : (
                                <ErrorIcon sx={{ fontSize: 16, color: 'error.main' }} />
                              )}
                              <Typography variant="caption" color={req.met ? 'success.main' : 'text.secondary'}>
                                {req.label}
                              </Typography>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    </Box>
                  )}
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Confirm Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onBlur={() => handleBlur('confirmPassword')}
                    required
                    error={isFieldTouched('confirmPassword') && !!getFieldError('confirmPassword')}
                    helperText={isFieldTouched('confirmPassword') && getFieldError('confirmPassword')}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={{ color: steps[1].color }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            edge="end"
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          </Fade>
        );
        
      case 2:
        return (
          <Fade in timeout={500}>
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: steps[2].color }}>
                Configure Business Rules
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                Set up the default rules for your stokvel. These can be changed later.
              </Typography>

              {/* Contribution Rules */}
              <Accordion 
                expanded={rulesExpanded.contributions}
                onChange={() => setRulesExpanded(prev => ({ ...prev, contributions: !prev.contributions }))}
                sx={{ 
                  mb: 2,
                  borderRadius: 2,
                  '&:before': { display: 'none' },
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: alpha(steps[2].color, 0.1), color: steps[2].color }}>
                      <AttachMoney />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Contribution Rules
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Set member contribution amounts and schedule
                      </Typography>
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Monthly Contribution Amount"
                        name="contributionRule.amount"
                        type="number"
                        value={formData.contributionRule.amount}
                        onChange={handleChange}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        error={!!getFieldError('contributionRule.amount')}
                        helperText={getFieldError('contributionRule.amount') || 'Amount each member contributes monthly'}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Due Day of Month"
                        name="contributionRule.dueDayOfMonth"
                        type="number"
                        value={formData.contributionRule.dueDayOfMonth}
                        onChange={handleChange}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <CalendarToday fontSize="small" />
                            </InputAdornment>
                          ),
                        }}
                        error={!!getFieldError('contributionRule.dueDayOfMonth')}
                        helperText={getFieldError('contributionRule.dueDayOfMonth') || 'Day of month (1-28)'}
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>

              {/* Admin Fee Rules */}
              <Accordion 
                expanded={rulesExpanded.fees}
                onChange={() => setRulesExpanded(prev => ({ ...prev, fees: !prev.fees }))}
                sx={{ 
                  mb: 2,
                  borderRadius: 2,
                  '&:before': { display: 'none' },
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: alpha(steps[2].color, 0.1), color: steps[2].color }}>
                      <Receipt />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Admin Fee Rules
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Configure administration fees
                      </Typography>
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Percentage Fee"
                        name="adminFeeRule.percentage"
                        type="number"
                        value={formData.adminFeeRule.percentage}
                        onChange={handleChange}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">%</InputAdornment>,
                        }}
                        error={!!getFieldError('adminFeeRule.percentage')}
                        helperText="Percentage of contribution"
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Fixed Fee"
                        name="adminFeeRule.fixedAmount"
                        type="number"
                        value={formData.adminFeeRule.fixedAmount}
                        onChange={handleChange}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        error={!!getFieldError('adminFeeRule.fixedAmount')}
                        helperText="Fixed amount per contribution"
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <FormControl fullWidth>
                        <InputLabel>Charge Timing</InputLabel>
                        <Select
                          name="adminFeeRule.chargeTiming"
                          value={formData.adminFeeRule.chargeTiming}
                          onChange={handleChange}
                          label="Charge Timing"
                        >
                          <MenuItem value={1}>Arrears (End of month)</MenuItem>
                          <MenuItem value={0}>Advance (Start of month)</MenuItem>
                        </Select>
                        <FormHelperText>When to charge the fee</FormHelperText>
                      </FormControl>
                    </Grid>
                  </Grid>

                  {/* Fee Preview */}
                  <Card sx={{ mt: 2, p: 2, bgcolor: alpha(steps[2].color, 0.02) }}>
                    <Typography variant="body2" fontWeight={600} gutterBottom>
                      Estimated Monthly Fee per Member:
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color={steps[2].color}>
                      R {estimatedMonthlyFees.toFixed(2)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Based on contribution amount of R{formData.contributionRule.amount}
                    </Typography>
                  </Card>
                </AccordionDetails>
              </Accordion>

              {/* Loan Rules */}
              <Accordion 
                expanded={rulesExpanded.loans}
                onChange={() => setRulesExpanded(prev => ({ ...prev, loans: !prev.loans }))}
                sx={{ 
                  mb: 2,
                  borderRadius: 2,
                  '&:before': { display: 'none' },
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: alpha(steps[2].color, 0.1), color: steps[2].color }}>
                      <MonetizationOn />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Loan Rules
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Configure lending terms and conditions
                      </Typography>
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Monthly Interest Rate"
                        name="loanRule.monthlyInterestRate"
                        type="number"
                        value={formData.loanRule.monthlyInterestRate}
                        onChange={handleChange}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">%</InputAdornment>,
                        }}
                        error={!!getFieldError('loanRule.monthlyInterestRate')}
                        helperText="Interest rate per month"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>Accrual Method</InputLabel>
                        <Select
                          name="loanRule.accrualMethod"
                          value={formData.loanRule.accrualMethod}
                          onChange={handleChange}
                          label="Accrual Method"
                        >
                          <MenuItem value={1}>Simple Interest</MenuItem>
                          <MenuItem value={2}>Compound Interest</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            name="loanRule.disallowNewLoanIfOutstanding"
                            checked={formData.loanRule.disallowNewLoanIfOutstanding}
                            onChange={handleChange}
                            color="primary"
                          />
                        }
                        label="Disallow new loans if member has outstanding loans"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            name="loanRule.disallowIfDelinquent"
                            checked={formData.loanRule.disallowIfDelinquent}
                            onChange={handleChange}
                            color="primary"
                          />
                        }
                        label="Disallow loans if member is delinquent on contributions"
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>

              {/* Penalty Rules */}
              <Accordion 
                expanded={rulesExpanded.penalties}
                onChange={() => setRulesExpanded(prev => ({ ...prev, penalties: !prev.penalties }))}
                sx={{ 
                  mb: 3,
                  borderRadius: 2,
                  '&:before': { display: 'none' },
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
              >
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: alpha(steps[2].color, 0.1), color: steps[2].color }}>
                      <Gavel />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Penalty Rules
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Configure late payment penalties
                      </Typography>
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Fixed Penalty"
                        name="penaltyRule.fixedAmount"
                        type="number"
                        value={formData.penaltyRule.fixedAmount}
                        onChange={handleChange}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        error={!!getFieldError('penaltyRule.fixedAmount')}
                        helperText="Fixed penalty amount"
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Percentage Penalty"
                        name="penaltyRule.percentage"
                        type="number"
                        value={formData.penaltyRule.percentage}
                        onChange={handleChange}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">%</InputAdornment>,
                        }}
                        error={!!getFieldError('penaltyRule.percentage')}
                        helperText="Percentage of contribution"
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Grace Days"
                        name="penaltyRule.graceDays"
                        type="number"
                        value={formData.penaltyRule.graceDays}
                        onChange={handleChange}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Timer fontSize="small" />
                            </InputAdornment>
                          ),
                        }}
                        error={!!getFieldError('penaltyRule.graceDays')}
                        helperText="Days before penalties apply"
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>

              {/* Advanced Rules Toggle */}
              <Box sx={{ mb: 3 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showAdvancedRules}
                      onChange={(e) => setShowAdvancedRules(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Show Advanced Rules"
                />
              </Box>

              <Collapse in={showAdvancedRules}>
                <Card sx={{ p: 3, mb: 3, bgcolor: alpha(steps[2].color, 0.02) }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Distribution Settings
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Default Distribution Description"
                        name="distributionSetting.defaultDescription"
                        value={formData.distributionSetting.defaultDescription}
                        onChange={handleChange}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Default Benefit Amount"
                        name="distributionSetting.defaultBenefitAmount"
                        type="number"
                        value={formData.distributionSetting.defaultBenefitAmount}
                        onChange={handleChange}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">R</InputAdornment>,
                        }}
                        helperText="Default amount for distributions (0 = calculated from available funds)"
                      />
                    </Grid>
                  </Grid>
                </Card>
              </Collapse>

              {/* Terms and Conditions */}
              <Card sx={{ p: 3, mb: 2, bgcolor: alpha(theme.palette.info.main, 0.02) }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      color="primary"
                      sx={{
                        color: steps[2].color,
                        '&.Mui-checked': { color: steps[2].color },
                      }}
                    />
                  }
                  label={
                    <Typography variant="body2">
                      I agree to the{' '}
                      <Button variant="text" size="small" sx={{ p: 0, minWidth: 'auto' }}>
                        Terms and Conditions
                      </Button>{' '}
                      and{' '}
                      <Button variant="text" size="small" sx={{ p: 0, minWidth: 'auto' }}>
                        Privacy Policy
                      </Button>
                    </Typography>
                  }
                />
                {validationErrors.acceptTerms && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                    {validationErrors.acceptTerms}
                  </Typography>
                )}
              </Card>
            </Box>
          </Fade>
        );
        
      case 3:
        return (
          <Zoom in timeout={500}>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  bgcolor: alpha(theme.palette.success.main, 0.1),
                  color: theme.palette.success.main,
                  margin: '0 auto 24px',
                  animation: `${pulse} 2s infinite`,
                }}
              >
                <CheckCircle sx={{ fontSize: 80 }} />
              </Avatar>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                Stokvel Created Successfully!
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Your stokvel "{formData.tenantName}" has been created and you're now logged in as administrator.
              </Typography>
              <CircularProgress size={30} sx={{ mt: 2 }} />
              <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                Redirecting to dashboard...
              </Typography>
            </Box>
          </Zoom>
        );
        
      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `
          radial-gradient(circle at 10% 20%, ${alpha('#667eea', 0.15)} 0%, transparent 30%),
          radial-gradient(circle at 90% 80%, ${alpha('#764ba2', 0.15)} 0%, transparent 30%),
          linear-gradient(135deg, #0a1929 0%, #0d1b2a 50%, #1a2b3c 100%)
        `,
        position: 'relative',
        overflow: 'hidden',
        py: 4,
      }}
    >
      {/* Animated Background Grid */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(${alpha('#fff', 0.02)} 1px, transparent 1px),
            linear-gradient(90deg, ${alpha('#fff', 0.02)} 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          animation: `${shimmer} 20s linear infinite`,
        }}
      />

      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={24}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            background: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
            animation: `${slideUp} 0.5s ease-out`,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: `linear-gradient(90deg, ${steps.map(s => s.color).join(', ')})`,
              backgroundSize: '300% 300%',
              animation: `${shimmer} 3s ease infinite`,
            },
          }}
        >
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                width: 90,
                height: 90,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                margin: '0 auto 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: `${pulse} 3s ease-in-out infinite`,
                boxShadow: '0 12px 40px rgba(102, 126, 234, 0.4)',
              }}
            >
              <Avatar
                sx={{
                  width: 70,
                  height: 70,
                  bgcolor: 'white',
                  color: '#667eea',
                }}
              >
                <GroupAdd sx={{ fontSize: 40 }} />
              </Avatar>
            </Box>
            <Typography variant="h4" fontWeight={800} gutterBottom>
              {activeStep === 3 ? 'Welcome to StockCoop!' : 'Create Your Stokvel'}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {activeStep === 3 
                ? 'Your stokvel is ready to go!' 
                : 'Join 500+ groups managing their finances with StockCoop'
              }
            </Typography>
          </Box>

          {/* Stepper - Hide on success step */}
          {activeStep < 3 && (
            <>
              {isMobile ? (
                <MobileStepper
                  variant="progress"
                  steps={steps.length}
                  position="static"
                  activeStep={activeStep}
                  sx={{
                    mb: 4,
                    bgcolor: 'transparent',
                    '& .MuiMobileStepper-progress': {
                      width: '100%',
                      height: 8,
                      borderRadius: 4,
                    },
                  }}
                  nextButton={
                    <Button
                      size="small"
                      onClick={handleNext}
                      disabled={activeStep === steps.length - 1 || loading}
                    >
                      Next
                      <KeyboardArrowRight />
                    </Button>
                  }
                  backButton={
                    <Button
                      size="small"
                      onClick={handleBack}
                      disabled={activeStep === 0 || loading}
                    >
                      <KeyboardArrowLeft />
                      Back
                    </Button>
                  }
                />
              ) : (
                <Stepper
                  activeStep={activeStep}
                  connector={<CustomConnector />}
                  alternativeLabel
                  sx={{ mb: 4 }}
                >
                  {steps.map((step, index) => (
                    <Step key={step.label}>
                      <StepLabel
                        StepIconComponent={() => (
                          <Avatar
                            sx={{
                              width: 40,
                              height: 40,
                              bgcolor: activeStep >= index ? step.color : alpha(step.color, 0.2),
                              color: activeStep >= index ? 'white' : step.color,
                              transition: 'all 0.3s',
                            }}
                          >
                            {activeStep > index ? <Check /> : step.icon}
                          </Avatar>
                        )}
                      >
                        <Typography variant="body2" fontWeight={600}>
                          {step.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {step.description}
                        </Typography>
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>
              )}
            </>
          )}

          {/* Error Alert */}
          {error && activeStep < 3 && (
            <Fade in timeout={300}>
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 3, 
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'error.main',
                  background: alpha(theme.palette.error.main, 0.1),
                }} 
                onClose={() => setError('')}
                icon={<ErrorIcon />}
              >
                <Typography fontWeight={600}>{error}</Typography>
              </Alert>
            </Fade>
          )}

          {/* Step Content */}
          {getStepContent(activeStep)}

          {/* Navigation Buttons - Hide on success step */}
          {activeStep < 3 && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                variant="outlined"
                onClick={handleBack}
                disabled={activeStep === 0 || loading}
                startIcon={<ArrowBack />}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                }}
              >
                Back
              </Button>
              
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={loading || !acceptTerms}
                  endIcon={loading ? <CircularProgress size={20} /> : <Save />}
                  sx={{
                    borderRadius: 2,
                    px: 4,
                    py: 1,
                    background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
                    '&:hover:not(:disabled)': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.4)',
                    },
                  }}
                >
                  {loading ? 'Creating...' : 'Create Stokvel'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={loading}
                  endIcon={<ArrowForward />}
                  sx={{
                    borderRadius: 2,
                    px: 4,
                    py: 1,
                    background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
                    '&:hover:not(:disabled)': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.4)',
                    },
                  }}
                >
                  Next
                </Button>
              )}
            </Box>
          )}

          {/* Login Link - Hide on success step */}
          {activeStep < 3 && (
            <>
              <Divider sx={{ my: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  Already have a stokvel?
                </Typography>
              </Divider>

              <Box sx={{ textAlign: 'center' }}>
                <Button
                  variant="text"
                  onClick={() => navigate('/login')}
                  sx={{
                    color: 'primary.main',
                    fontWeight: 600,
                    '&:hover': {
                      background: alpha(theme.palette.primary.main, 0.05),
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Sign in to existing account
                </Button>
              </Box>
            </>
          )}
        </Paper>
      </Container>

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={4000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          severity="success" 
          icon={<CheckCircle sx={{ fontSize: 24 }} />}
          sx={{ 
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
            backdropFilter: 'blur(10px)',
            background: 'rgba(255, 255, 255, 0.95)',
          }}
        >
          <Typography fontWeight={700}>
            {successMessage}
          </Typography>
        </Alert>
      </Snackbar>

      {/* Help Button */}
      <Tooltip title="Need help?" arrow>
        <IconButton
          onClick={() => navigate('/help')}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            bgcolor: 'background.paper',
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            '&:hover': {
              bgcolor: 'primary.main',
              color: 'white',
              transform: 'scale(1.1)',
            },
            transition: 'all 0.3s',
            zIndex: 1000,
          }}
        >
          <Help />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default Register;