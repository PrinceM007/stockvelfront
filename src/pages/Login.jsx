import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
  Fade,
  Zoom,
  useTheme,
  alpha,
  InputAdornment,
  IconButton,
  Divider,
  FormControlLabel,
  Checkbox,
  Snackbar,
  Card,
  CardContent,
  Chip,
  Tooltip,
  LinearProgress,
  Stack,
  Slide,
  Stepper,
  Step,
  StepLabel,
  StepConnector,
  stepConnectorClasses,
  styled,
} from '@mui/material';
import {
  LockOutlined,
  PersonOutlined,
  Visibility,
  VisibilityOff,
  Security,
  AccountBalance,
  VerifiedUser,
  CheckCircle,
  Error as ErrorIcon,
  TrendingUp,
  Star,
  ArrowForward,
  Email,
  Phone,
  Badge,
  Group,
  Dashboard,
  Settings,
  Help,
  Business,
  AdminPanelSettings,
  ArrowBack,
  Key,
  QRCode,
  Smartphone,
  Email as EmailIcon,
  Message,
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';
import authService from '../services/auth.service';

// Animations
const float = keyframes`
  0% { transform: translateY(0px) rotate(0deg); }
  25% { transform: translateY(-15px) rotate(2deg); }
  50% { transform: translateY(0px) rotate(0deg); }
  75% { transform: translateY(15px) rotate(-2deg); }
  100% { transform: translateY(0px) rotate(0deg); }
`;

const gradientFlow = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const slideUp = keyframes`
  from { 
    opacity: 0; 
    transform: translateY(40px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
`;

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4); }
  70% { box-shadow: 0 0 0 15px rgba(102, 126, 234, 0); }
  100% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0); }
`;

const shimmer = keyframes`
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
`;

// Custom styled components
const LoginStepConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 22,
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[800] : '#eaeaf0',
    borderRadius: 1,
  },
}));

const steps = [
  { label: 'Credentials', icon: <PersonOutlined /> },
  { label: 'Verification', icon: <Security /> },
  { label: 'Access', icon: <VerifiedUser /> },
];

const Login = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false,
  });
  const [twoFactorData, setTwoFactorData] = useState({
    username: '',
    code: '',
    deliveryMethod: 'email', // 'email' or 'sms'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [tempToken, setTempToken] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formFocus, setFormFocus] = useState('');
  const [activeFeature, setActiveFeature] = useState(0);
  const [resendTimer, setResendTimer] = useState(0);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [userRole, setUserRole] = useState(null);
  const [showPlatformAdmin, setShowPlatformAdmin] = useState(false);
  
  const navigate = useNavigate();
  const theme = useTheme();

  // Check if already logged in
  useEffect(() => {
    if (authService.isAuthenticated()) {
      const redirectTo = authService.isPlatformAdmin() ? '/admin' : '/dashboard';
      navigate(redirectTo, { replace: true });
    }
  }, [navigate]);

  // Auto-rotate features
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Resend timer countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Lock timer countdown
  useEffect(() => {
    if (lockTimer > 0) {
      const timer = setTimeout(() => setLockTimer(lockTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else if (lockTimer === 0 && isLocked) {
      setIsLocked(false);
      setLoginAttempts(0);
    }
  }, [lockTimer, isLocked]);

  const features = [
    {
      icon: <Security fontSize="large" />,
      title: 'Bank-Level Security',
      desc: '256-bit encryption with 2FA protection',
      color: '#11998e',
      gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      stats: 'ISO 27001 Certified',
    },
    {
      icon: <AccountBalance fontSize="large" />,
      title: 'Smart Management',
      desc: 'Automated tracking of contributions and loans',
      color: '#f46b45',
      gradient: 'linear-gradient(135deg, #f46b45 0%, #eea849 100%)',
      stats: 'Real-time updates',
    },
    {
      icon: <VerifiedUser fontSize="large" />,
      title: 'Verified Trust',
      desc: 'Blockchain-verified audit trails',
      color: '#834d9b',
      gradient: 'linear-gradient(135deg, #834d9b 0%, #d04ed6 100%)',
      stats: 'Immutable Records',
    },
    {
      icon: <Dashboard fontSize="large" />,
      title: 'Interactive Dashboard',
      desc: 'Comprehensive analytics and reporting',
      color: '#ee5a24',
      gradient: 'linear-gradient(135deg, #ee5a24 0%, #f79f1f 100%)',
      stats: 'Live Charts',
    },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (activeStep === 1) {
      setTwoFactorData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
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
    
    if (error) setError('');
  };

  const handleBlur = (field) => {
    if (!formData[field] && field !== 'rememberMe') {
      setValidationErrors(prev => ({
        ...prev,
        [field]: `${field.charAt(0).toUpperCase() + field.slice(1)} is required`,
      }));
    }
  };

  const validateLoginForm = () => {
    const errors = {};
    
    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    return errors;
  };

  const validate2FAForm = () => {
    const errors = {};
    
    if (!twoFactorData.code.trim()) {
      errors.code = 'Verification code is required';
    } else if (!/^\d{6}$/.test(twoFactorData.code)) {
      errors.code = 'Code must be 6 digits';
    }
    
    return errors;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Check if account is locked
    if (isLocked) {
      setError(`Too many failed attempts. Please wait ${lockTimer} seconds.`);
      return;
    }

    // Validate form
    const errors = validateLoginForm();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Track login attempts
      setLoginAttempts(prev => prev + 1);

      const result = await authService.login({
        username: formData.username.trim(),
        password: formData.password,
      });

      // Reset login attempts on success
      setLoginAttempts(0);

      if (result.requiresTwoFactor) {
        // Store temp token and move to 2FA step
        setTempToken(result.tempToken);
        setTwoFactorData(prev => ({
          ...prev,
          username: formData.username,
        }));
        setActiveStep(1);
        setSuccessMessage('📧 Verification code sent to your email');
        setShowSuccess(true);
        setResendTimer(60); // Start 60s resend timer
      } else if (result.success) {
        // Login successful
        setActiveStep(2);
        setSuccessMessage('✅ Login successful! Redirecting...');
        setShowSuccess(true);
        
        // Get user role for redirect
        const user = await authService.getCurrentUser();
        setUserRole(user?.roles?.[0]);
        
        setTimeout(() => {
          const redirectTo = authService.isPlatformAdmin() ? '/admin' : '/dashboard';
          navigate(redirectTo, { replace: true });
        }, 1500);
      }
    } catch (err) {
      console.error('Login error:', err);
      
      // Handle specific error messages
      let errorMessage = err.message || 'Login failed';
      
      if (err.message.includes('locked')) {
        setIsLocked(true);
        setLockTimer(300); // 5 minutes lock
        errorMessage = 'Account locked due to too many attempts. Please try again in 5 minutes.';
      } else if (err.message.includes('Invalid username')) {
        errorMessage = 'Invalid username or password';
      } else if (err.message.includes('not found')) {
        errorMessage = 'User not found';
      } else if (err.message.includes('Network error')) {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      setError(errorMessage);
      
      // If too many attempts, show warning
      if (loginAttempts >= 4) {
        setError('Too many failed attempts. Account will be locked temporarily.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handle2FAVerification = async (e) => {
    e.preventDefault();
    
    // Validate 2FA code
    const errors = validate2FAForm();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await authService.verify2FA(tempToken, {
        username: twoFactorData.username,
        code: twoFactorData.code,
      });

      if (result.success) {
        setActiveStep(2);
        setSuccessMessage('✅ Verification successful! Redirecting...');
        setShowSuccess(true);
        
        // Get user role for redirect
        const user = await authService.getCurrentUser();
        setUserRole(user?.roles?.[0]);
        
        setTimeout(() => {
          const redirectTo = authService.isPlatformAdmin() ? '/admin' : '/dashboard';
          navigate(redirectTo, { replace: true });
        }, 1500);
      }
    } catch (err) {
      console.error('2FA verification error:', err);
      
      let errorMessage = err.message || 'Invalid verification code';
      if (err.message.includes('expired')) {
        errorMessage = 'Verification code expired. Please request a new one.';
      } else if (err.message.includes('Invalid')) {
        errorMessage = 'Invalid verification code. Please try again.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendTimer > 0) return;
    
    setLoading(true);
    try {
      await authService.initiate2FA({
        username: formData.username,
        password: formData.password,
      });
      
      setResendTimer(60);
      setSuccessMessage('📧 New verification code sent!');
      setShowSuccess(true);
    } catch (err) {
      setError('Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlatformAdminToggle = () => {
    setShowPlatformAdmin(!showPlatformAdmin);
    setFormData({ username: '', password: '', rememberMe: false });
    setError('');
    setValidationErrors({});
  };

  const handleBackToLogin = () => {
    setActiveStep(0);
    setTwoFactorData({ username: '', code: '', deliveryMethod: 'email' });
    setTempToken(null);
    setError('');
    setValidationErrors({});
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Fade in timeout={500}>
            <Box component="form" onSubmit={handleLogin} noValidate>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Platform Admin Toggle */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
                  <Button
                    size="small"
                    onClick={handlePlatformAdminToggle}
                    sx={{
                      color: showPlatformAdmin ? theme.palette.warning.main : 'text.secondary',
                      '&:hover': {
                        background: alpha(theme.palette.warning.main, 0.1),
                      },
                    }}
                    startIcon={<AdminPanelSettings />}
                  >
                    {showPlatformAdmin ? 'Admin Mode' : 'Platform Admin?'}
                  </Button>
                </Box>

                {/* Username Field */}
                <TextField
                  fullWidth
                  label={showPlatformAdmin ? "Admin Username" : "Username or Email"}
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  onFocus={() => setFormFocus('username')}
                  onBlur={() => handleBlur('username')}
                  required
                  disabled={loading}
                  error={!!validationErrors.username}
                  helperText={validationErrors.username}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        {showPlatformAdmin ? (
                          <AdminPanelSettings 
                            color={formFocus === 'username' ? 'warning' : 'action'}
                          />
                        ) : (
                          <PersonOutlined 
                            color={formFocus === 'username' ? 'primary' : 'action'}
                          />
                        )}
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      transition: 'all 0.3s',
                      bgcolor: formFocus === 'username' ? alpha(features[activeFeature].color, 0.02) : 'transparent',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: `0 8px 20px ${alpha(features[activeFeature].color, 0.15)}`,
                      },
                    },
                  }}
                />

                {/* Password Field */}
                <Box>
                  <TextField
                    fullWidth
                    label="Password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFormFocus('password')}
                    onBlur={() => handleBlur('password')}
                    required
                    disabled={loading}
                    error={!!validationErrors.password}
                    helperText={validationErrors.password}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined 
                            color={formFocus === 'password' ? 'primary' : 'action'}
                          />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            disabled={loading}
                            size="small"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 3,
                        transition: 'all 0.3s',
                        bgcolor: formFocus === 'password' ? alpha(features[activeFeature].color, 0.02) : 'transparent',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: `0 8px 20px ${alpha(features[activeFeature].color, 0.15)}`,
                        },
                      },
                    }}
                  />
                  
                  {/* Password strength indicator */}
                  {formData.password && (
                    <Box sx={{ mt: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min((formData.password.length / 12) * 100, 100)}
                        color={formData.password.length < 6 ? 'error' : 
                               formData.password.length < 8 ? 'warning' : 'success'}
                        sx={{
                          height: 4,
                          borderRadius: 2,
                          bgcolor: alpha(theme.palette.grey[500], 0.2),
                        }}
                      />
                    </Box>
                  )}
                </Box>

                {/* Remember Me and Forgot Password */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleChange}
                        color="primary"
                        disabled={loading}
                        sx={{
                          color: features[activeFeature].color,
                          '&.Mui-checked': {
                            color: features[activeFeature].color,
                          },
                        }}
                      />
                    }
                    label="Remember me"
                  />
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => navigate('/forgot-password')}
                    sx={{
                      color: 'text.secondary',
                      '&:hover': {
                        color: 'primary.main',
                      },
                    }}
                  >
                    Forgot Password?
                  </Button>
                </Box>
              </Box>

              {/* Submit Button */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading || isLocked}
                endIcon={!loading && <ArrowForward />}
                sx={{
                  mt: 4,
                  mb: 3,
                  py: 1.8,
                  borderRadius: 3,
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  background: showPlatformAdmin 
                    ? 'linear-gradient(135deg, #f46b45 0%, #eea849 100%)'
                    : features[activeFeature].gradient,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  textTransform: 'none',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover:not(:disabled)': {
                    transform: 'translateY(-3px)',
                    boxShadow: `0 20px 40px ${alpha(features[activeFeature].color, 0.4)}`,
                    '&::before': {
                      transform: 'translateX(100%)',
                    },
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                    transform: 'translateX(-100%)',
                    transition: 'transform 0.6s',
                  },
                }}
              >
                {loading ? (
                  <CircularProgress size={26} color="inherit" />
                ) : isLocked ? (
                  `Locked (${lockTimer}s)`
                ) : showPlatformAdmin ? (
                  'Admin Sign In'
                ) : (
                  'Sign In to Dashboard'
                )}
              </Button>

              {loading && (
                <LinearProgress 
                  sx={{ 
                    mt: 1, 
                    borderRadius: 3,
                    background: alpha(features[activeFeature].color, 0.1),
                    '& .MuiLinearProgress-bar': {
                      background: features[activeFeature].gradient,
                    }
                  }} 
                />
              )}
            </Box>
          </Fade>
        );

      case 1:
        return (
          <Fade in timeout={500}>
            <Box component="form" onSubmit={handle2FAVerification} noValidate>
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: alpha(theme.palette.warning.main, 0.1),
                    color: theme.palette.warning.main,
                    margin: '0 auto 16px',
                    animation: `${pulse} 2s infinite`,
                  }}
                >
                  <Security sx={{ fontSize: 40 }} />
                </Avatar>
                <Typography variant="h5" fontWeight={800} gutterBottom>
                  Two-Factor Authentication
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Enter the 6-digit code sent to your email
                </Typography>
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  <EmailIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                  {twoFactorData.username}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Delivery Method Selector */}
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 2 }}>
                  <Button
                    variant={twoFactorData.deliveryMethod === 'email' ? 'contained' : 'outlined'}
                    size="small"
                    onClick={() => setTwoFactorData(prev => ({ ...prev, deliveryMethod: 'email' }))}
                    startIcon={<EmailIcon />}
                    sx={{ borderRadius: 2 }}
                  >
                    Email
                  </Button>
                  <Button
                    variant={twoFactorData.deliveryMethod === 'sms' ? 'contained' : 'outlined'}
                    size="small"
                    onClick={() => setTwoFactorData(prev => ({ ...prev, deliveryMethod: 'sms' }))}
                    startIcon={<Message />}
                    sx={{ borderRadius: 2 }}
                    disabled
                  >
                    SMS (Coming Soon)
                  </Button>
                </Box>

                {/* 2FA Code Input */}
                <TextField
                  fullWidth
                  label="Verification Code"
                  name="code"
                  value={twoFactorData.code}
                  onChange={handleChange}
                  onFocus={() => setFormFocus('code')}
                  required
                  disabled={loading}
                  error={!!validationErrors.code}
                  helperText={validationErrors.code || 'Enter the 6-digit code'}
                  inputProps={{ 
                    maxLength: 6,
                    pattern: '[0-9]*',
                    inputMode: 'numeric',
                    style: { fontSize: '24px', letterSpacing: '8px', textAlign: 'center' }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Key color="warning" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      transition: 'all 0.3s',
                      bgcolor: formFocus === 'code' ? alpha(theme.palette.warning.main, 0.02) : 'transparent',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: `0 8px 20px ${alpha(theme.palette.warning.main, 0.15)}`,
                      },
                    },
                  }}
                />

                {/* Resend Code */}
                <Box sx={{ textAlign: 'center' }}>
                  <Button
                    variant="text"
                    onClick={handleResendCode}
                    disabled={resendTimer > 0 || loading}
                    size="small"
                  >
                    {resendTimer > 0 ? `Resend code in ${resendTimer}s` : 'Resend code'}
                  </Button>
                </Box>

                {/* Backup Codes Link */}
                <Typography variant="caption" color="text.secondary" align="center">
                  Lost access?{' '}
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => navigate('/recovery-codes')}
                    sx={{ textTransform: 'none' }}
                  >
                    Use backup codes
                  </Button>
                </Typography>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                endIcon={!loading && <VerifiedUser />}
                sx={{
                  mt: 4,
                  py: 1.8,
                  borderRadius: 3,
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: '0 20px 40px rgba(102, 126, 234, 0.4)',
                  },
                }}
              >
                {loading ? <CircularProgress size={26} color="inherit" /> : 'Verify & Sign In'}
              </Button>

              <Button
                fullWidth
                variant="text"
                onClick={handleBackToLogin}
                disabled={loading}
                startIcon={<ArrowBack />}
                sx={{ mt: 2 }}
              >
                Back to Login
              </Button>
            </Box>
          </Fade>
        );

      case 2:
        return (
          <Zoom in timeout={500}>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  bgcolor: alpha(theme.palette.success.main, 0.1),
                  color: theme.palette.success.main,
                  margin: '0 auto 24px',
                  animation: `${pulse} 2s infinite`,
                }}
              >
                <CheckCircle sx={{ fontSize: 60 }} />
              </Avatar>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                Welcome Back!
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                {userRole ? `Signed in as ${userRole}` : 'Authentication successful'}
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
        p: { xs: 2, sm: 3 },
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

      {/* Floating Orbs */}
      {features.map((feature, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: 300 + i * 50,
            height: 300 + i * 50,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(feature.color, 0.05)} 0%, transparent 70%)`,
            top: `${10 + i * 15}%`,
            left: `${5 + i * 20}%`,
            animation: `${float} ${15 + i * 2}s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
            filter: 'blur(40px)',
            zIndex: 0,
          }}
        />
      ))}

      <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
        <Grid container spacing={{ xs: 4, lg: 6 }} alignItems="center">
          {/* Left side - Features Carousel */}
          <Grid item xs={12} lg={7}>
            <Fade in timeout={1000}>
              <Box>
                {/* Brand Header */}
                <Slide direction="right" in timeout={800}>
                  <Box sx={{ mb: 6 }}>
                    <Typography
                      variant="h1"
                      sx={{
                        fontSize: { xs: '3rem', md: '4.5rem' },
                        fontWeight: 900,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f46b45 100%)',
                        backgroundSize: '200% 200%',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        color: 'transparent',
                        mb: 2,
                        lineHeight: 1.1,
                        animation: `${gradientFlow} 8s ease infinite`,
                      }}
                    >
                      StockCoop
                    </Typography>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 300,
                        color: '#ffffff',
                        mb: 3,
                        fontSize: { xs: '1.5rem', md: '2rem' },
                        maxWidth: 600,
                        lineHeight: 1.4,
                        textShadow: '0 2px 10px rgba(0,0,0,0.3)',
                      }}
                    >
                      The Future of Cooperative Finance
                    </Typography>
                    
                    {/* Trust Indicators */}
                    <Stack direction="row" spacing={2} sx={{ mb: 4, flexWrap: 'wrap' }}>
                      <Chip
                        icon={<VerifiedUser />}
                        label="ISO 27001 Certified"
                        sx={{
                          background: alpha('#38ef7d', 0.15),
                          color: '#38ef7d',
                          fontWeight: 600,
                          border: `1px solid ${alpha('#38ef7d', 0.3)}`,
                          backdropFilter: 'blur(10px)',
                        }}
                      />
                      <Chip
                        icon={<TrendingUp />}
                        label="10,000+ Users"
                        sx={{
                          background: alpha('#eea849', 0.15),
                          color: '#eea849',
                          fontWeight: 600,
                          border: `1px solid ${alpha('#eea849', 0.3)}`,
                          backdropFilter: 'blur(10px)',
                        }}
                      />
                      <Chip
                        icon={<Star />}
                        label="4.9/5 Rating"
                        sx={{
                          background: alpha('#d04ed6', 0.15),
                          color: '#d04ed6',
                          fontWeight: 600,
                          border: `1px solid ${alpha('#d04ed6', 0.3)}`,
                          backdropFilter: 'blur(10px)',
                        }}
                      />
                    </Stack>
                  </Box>
                </Slide>

                {/* Animated Feature Cards */}
                <Box sx={{ maxWidth: 600 }}>
                  {features.map((feature, index) => (
                    <Zoom
                      key={index}
                      in={activeFeature === index}
                      timeout={500}
                      style={{ transitionDelay: activeFeature === index ? '200ms' : '0ms' }}
                    >
                      <Card
                        sx={{
                          position: activeFeature === index ? 'relative' : 'absolute',
                          opacity: activeFeature === index ? 1 : 0,
                          visibility: activeFeature === index ? 'visible' : 'hidden',
                          width: '100%',
                          mb: 3,
                          borderRadius: 4,
                          background: 'rgba(255, 255, 255, 0.08)',
                          backdropFilter: 'blur(20px)',
                          border: `1px solid ${alpha('#ffffff', 0.1)}`,
                          transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                          cursor: 'pointer',
                          transform: activeFeature === index ? 'translateX(0) scale(1)' : 'translateX(20px) scale(0.95)',
                          '&:hover': {
                            transform: 'translateY(-4px) scale(1.02)',
                            background: alpha(feature.color, 0.15),
                            borderColor: alpha(feature.color, 0.3),
                          },
                        }}
                        onClick={() => setActiveFeature(index)}
                      >
                        <CardContent sx={{ p: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <Avatar
                              sx={{
                                width: 70,
                                height: 70,
                                background: feature.gradient,
                                color: 'white',
                                animation: activeFeature === index ? `${pulse} 2s infinite` : 'none',
                                boxShadow: `0 8px 32px ${alpha(feature.color, 0.3)}`,
                              }}
                            >
                              {feature.icon}
                            </Avatar>
                            <Box sx={{ flex: 1 }}>
                              <Typography
                                variant="h5"
                                sx={{
                                  fontWeight: 700,
                                  color: '#ffffff',
                                  mb: 1,
                                }}
                              >
                                {feature.title}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  color: alpha('#ffffff', 0.8),
                                  lineHeight: 1.6,
                                  mb: 1,
                                }}
                              >
                                {feature.desc}
                              </Typography>
                              <Chip
                                label={feature.stats}
                                size="small"
                                sx={{
                                  background: alpha(feature.color, 0.2),
                                  color: feature.color,
                                  fontWeight: 600,
                                }}
                              />
                            </Box>
                            {activeFeature === index && (
                              <ArrowForward sx={{ color: feature.color, fontSize: 28 }} />
                            )}
                          </Box>
                        </CardContent>
                      </Card>
                    </Zoom>
                  ))}
                </Box>

                {/* Feature Indicators */}
                <Stack direction="row" spacing={1} sx={{ mt: 4, justifyContent: 'center' }}>
                  {features.map((_, index) => (
                    <Box
                      key={index}
                      onClick={() => setActiveFeature(index)}
                      sx={{
                        width: 40,
                        height: 4,
                        borderRadius: 2,
                        background: activeFeature === index 
                          ? 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)'
                          : alpha('#ffffff', 0.2),
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        '&:hover': {
                          background: alpha('#667eea', 0.5),
                        },
                      }}
                    />
                  ))}
                </Stack>

                {/* Stats Overview */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                    gap: 3,
                    mt: 6,
                    p: 3,
                    borderRadius: 4,
                    background: alpha('#ffffff', 0.03),
                    border: `1px solid ${alpha('#ffffff', 0.05)}`,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" fontWeight={800} sx={{ color: '#667eea' }}>
                      500+
                    </Typography>
                    <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.7) }}>
                      Active Stokvels
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" fontWeight={800} sx={{ color: '#38ef7d' }}>
                      R50M+
                    </Typography>
                    <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.7) }}>
                      Managed Funds
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" fontWeight={800} sx={{ color: '#d04ed6' }}>
                      99.9%
                    </Typography>
                    <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.7) }}>
                      Uptime SLA
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Fade>
          </Grid>

          {/* Right side - Login Form */}
          <Grid item xs={12} lg={5}>
            <Zoom in timeout={800}>
              <Paper
                elevation={24}
                sx={{
                  p: { xs: 3, sm: 4, md: 5 },
                  borderRadius: 4,
                  background: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(20px)',
                  border: `1px solid ${alpha('#ffffff', 0.2)}`,
                  boxShadow: `
                    0 25px 50px -12px rgba(0, 0, 0, 0.5),
                    inset 0 1px 1px ${alpha('#ffffff', 0.3)}
                  `,
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: activeStep === 1 
                      ? 'linear-gradient(90deg, #f46b45 0%, #eea849 100%)'
                      : features[activeFeature].gradient,
                    animation: `${gradientFlow} 3s ease infinite`,
                    backgroundSize: '200% 200%',
                  },
                }}
              >
                {/* Form Header */}
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <Box
                    sx={{
                      width: 100,
                      height: 100,
                      borderRadius: '50%',
                      background: activeStep === 1 
                        ? 'linear-gradient(135deg, #f46b45 0%, #eea849 100%)'
                        : features[activeFeature].gradient,
                      margin: '0 auto 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      animation: `${pulse} 3s ease-in-out infinite`,
                      boxShadow: `0 12px 40px ${alpha(features[activeFeature].color, 0.4)}`,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 80,
                        height: 80,
                        bgcolor: 'white',
                        color: activeStep === 1 ? '#f46b45' : features[activeFeature].color,
                      }}
                    >
                      {activeStep === 0 && <LockOutlined sx={{ fontSize: 40 }} />}
                      {activeStep === 1 && <Security sx={{ fontSize: 40 }} />}
                      {activeStep === 2 && <CheckCircle sx={{ fontSize: 40 }} />}
                    </Avatar>
                  </Box>
                  
                  {activeStep === 0 && (
                    <>
                      <Typography variant="h3" fontWeight={800} gutterBottom>
                        {showPlatformAdmin ? 'Admin Access' : 'Welcome Back'}
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 300, mx: 'auto' }}>
                        {showPlatformAdmin 
                          ? 'Platform administrator secure access'
                          : 'Sign in to access your financial dashboard'
                        }
                      </Typography>
                    </>
                  )}
                </Box>

                {/* Stepper */}
                <Stepper 
                  activeStep={activeStep} 
                  connector={<LoginStepConnector />}
                  sx={{ mb: 4 }}
                >
                  {steps.map((step, index) => (
                    <Step key={step.label}>
                      <StepLabel
                        StepIconComponent={() => (
                          <Avatar
                            sx={{
                              width: 32,
                              height: 32,
                              bgcolor: activeStep >= index 
                                ? (activeStep === 1 && index === 1 ? theme.palette.warning.main : theme.palette.primary.main)
                                : alpha(theme.palette.grey[500], 0.2),
                              color: activeStep >= index ? 'white' : theme.palette.grey[500],
                            }}
                          >
                            {step.icon}
                          </Avatar>
                        )}
                      >
                        <Typography variant="caption" fontWeight={600}>
                          {step.label}
                        </Typography>
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>

                {/* Error Alert */}
                {error && (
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

                {/* Registration Link (only show on step 0) */}
                {activeStep === 0 && !showPlatformAdmin && (
                  <>
                    <Divider sx={{ my: 4 }}>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          px: 2, 
                          bgcolor: 'background.paper',
                          color: 'text.secondary',
                          fontWeight: 500,
                        }}
                      >
                        New to StockCoop?
                      </Typography>
                    </Divider>

                    <Box sx={{ textAlign: 'center' }}>
                      <Button
                        variant="outlined"
                        onClick={() => navigate('/register')}
                        disabled={loading}
                        startIcon={<VerifiedUser />}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 600,
                          py: 1.2,
                          px: 3,
                          borderRadius: 3,
                          borderColor: alpha(features[activeFeature].color, 0.3),
                          color: features[activeFeature].color,
                          '&:hover': {
                            borderColor: features[activeFeature].color,
                            background: alpha(features[activeFeature].color, 0.04),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 8px 20px ${alpha(features[activeFeature].color, 0.2)}`,
                          },
                        }}
                      >
                        Create a New Stokvel
                      </Button>
                    </Box>
                  </>
                )}

                {/* Security Footer */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    mt: 4,
                    pt: 3,
                    borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  }}
                >
                  <Security sx={{ fontSize: 16, color: features[activeFeature].color }} />
                  <Typography variant="caption" color="text.secondary">
                    256-bit SSL • 2FA Enabled • ISO 27001 Certified
                  </Typography>
                </Box>
              </Paper>
            </Zoom>
          </Grid>
        </Grid>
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
          onClose={() => setShowSuccess(false)}
          icon={<CheckCircle sx={{ fontSize: 24 }} />}
          sx={{ 
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
            backdropFilter: 'blur(10px)',
            background: 'rgba(255, 255, 255, 0.95)',
            minWidth: 300,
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

export default Login;