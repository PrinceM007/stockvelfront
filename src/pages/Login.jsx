import React, { useState, useRef, useEffect } from 'react';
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
} from '@mui/material';
import {
  LockOutlined,
  PersonOutlined,
  GroupsOutlined,
  Visibility,
  VisibilityOff,
  Security,
  AccountBalance,
  VerifiedUser,
  CheckCircle,
  Error as ErrorIcon,
  TrendingUp,
  Shield,
  AutoGraph,
  RocketLaunch,
  Star,
  FlashOn,
  ArrowForward,
  EmojiEvents,
  Whatshot,
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';
import authService from '../services/auth.service';

// Animations
const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
  100% { transform: translateY(0px); }
`;

const gradientFlow = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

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
  0% { 
    box-shadow: 0 0 0 0 rgba(25, 118, 210, 0.4);
    transform: scale(1);
  }
  70% { 
    box-shadow: 0 0 0 15px rgba(25, 118, 210, 0);
    transform: scale(1.02);
  }
  100% { 
    box-shadow: 0 0 0 0 rgba(25, 118, 210, 0);
    transform: scale(1);
  }
`;

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    groupId: '',
    rememberMe: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formFocus, setFormFocus] = useState('');
  const navigate = useNavigate();
  const theme = useTheme();
  const formRef = useRef(null);

  // Check if already logged in on component mount
  useEffect(() => {
    const checkAuth = () => {
      try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          if (user?.token) {
            // Token exists, navigate to dashboard
            console.log('✅ User already logged in, redirecting to dashboard');
            navigate('/dashboard', { replace: true });
          }
        }
      } catch (err) {
        console.error('Error checking auth status:', err);
        localStorage.removeItem('user'); // Clear invalid data
      }
    };

    checkAuth();
  }, [navigate]);

  const steps = [
    { 
      icon: <Security fontSize="large" />, 
      title: 'Bank-Level Security', 
      desc: 'Military-grade encryption for your financial data',
      color: '#11998e',
      gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    },
    { 
      icon: <AccountBalance fontSize="large" />, 
      title: 'Smart Management', 
      desc: 'Automated tracking of contributions and distributions',
      color: '#f46b45',
      gradient: 'linear-gradient(135deg, #f46b45 0%, #eea849 100%)',
    },
    { 
      icon: <VerifiedUser fontSize="large" />, 
      title: 'Verified Trust', 
      desc: 'Transparent audit trails for all transactions',
      color: '#834d9b',
      gradient: 'linear-gradient(135deg, #834d9b 0%, #d04ed6 100%)',
    },
  ];

  const handleStepChange = (index) => {
    setActiveStep(index);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setValidationErrors({});

    // Client-side validation
    const errors = {};
    
    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    } else if (formData.username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    if (isRegister) {
      if (!formData.groupId.trim()) {
        errors.groupId = 'Group ID is required for registration';
      } else if (formData.groupId.trim().length < 6) {
        errors.groupId = 'Group ID must be at least 6 characters';
      }
    } else {
      if (formData.groupId.trim() && formData.groupId.trim().length < 6) {
        errors.groupId = 'Group ID must be at least 6 characters if provided';
      }
    }
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setLoading(false);
      return;
    }

    try {
      const payload = {
        Username: formData.username.trim(),
        Password: formData.password,
      };
      
      // Only include GroupId if it has a value
      if (formData.groupId && formData.groupId.trim()) {
        payload.GroupId = formData.groupId.trim();
      }
      
      // For registration, include Role
      if (isRegister) {
        payload.Role = "User";
        
        // Registration
        console.log('📤 Registering with payload:', payload);
        const registerResponse = await authService.register(payload);
        console.log('✅ Registration response:', registerResponse);
        
        setSuccessMessage('🎉 Registration successful! Please login with your credentials.');
        setShowSuccess(true);
        
        // Clear form and switch to login mode
        setFormData({
          username: formData.username, // Keep username for convenience
          password: '',
          groupId: '',
          rememberMe: false,
        });
        setIsRegister(false);
        
      } else {
        // Login
        console.log('📤 Logging in with payload:', payload);
        const loginResponse = await authService.login(payload);
        console.log('✅ Login response:', loginResponse);
        
        // Store user info in localStorage
        const userData = {
          username: formData.username,
          groupId: loginResponse.groupId || formData.groupId || 'default',
          role: loginResponse.role || 'User',
          token: loginResponse.token,
          expiresAt: loginResponse.expiresAtUtc || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours if not provided
        };
        
        localStorage.setItem('user', JSON.stringify(userData));
        console.log('💾 User data saved to localStorage:', userData);
        
        setSuccessMessage('✅ Login successful! Redirecting to dashboard...');
        setShowSuccess(true);
        
        // Use setTimeout to ensure state updates before navigation
        setTimeout(() => {
          console.log('🚀 Navigating to dashboard...');
          navigate('/dashboard', { replace: true });
        }, 500);
      }
    } catch (err) {
      console.error('🔴 Auth error:', err);
      
      // Handle different error types
      if (err?.response) {
        // Server responded with error
        const { status, data } = err.response;
        
        if (status === 400) {
          if (data?.errors) {
            // ASP.NET Core ModelState errors
            const backendErrors = data.errors;
            const formattedErrors = {};
            
            Object.keys(backendErrors).forEach(key => {
              const fieldName = key.toLowerCase()
                .replace('username', 'username')
                .replace('password', 'password')
                .replace('groupid', 'groupId');
              formattedErrors[fieldName] = backendErrors[key].join(', ');
            });
            
            setValidationErrors(formattedErrors);
            setError('Please fix the validation errors below.');
          } else if (data?.detail) {
            setError(data.detail);
          } else {
            setError('Validation error. Please check your input.');
          }
        } else if (status === 401) {
          setError('Invalid username or password.');
        } else if (status === 404) {
          setError('User not found.');
        } else if (status === 409) {
          setError('Username already exists. Please choose another one.');
        } else {
          setError(`Server error: ${status}. Please try again.`);
        }
      } else if (err?.request) {
        // Request was made but no response
        setError('Network error. Please check your connection.');
      } else if (err?.message) {
        // Other errors
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      if (!isRegister) {
        setLoading(false);
      }
    }
  };

  const handleToggleMode = () => {
    setIsRegister(!isRegister);
    setError('');
    setValidationErrors({});
    setFormData({
      username: '',
      password: '',
      groupId: '',
      rememberMe: false,
    });
  };

  const getFieldError = (fieldName) => {
    return validationErrors[fieldName] || '';
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `
          radial-gradient(ellipse at 20% 20%, ${alpha('#667eea', 0.08)} 0%, transparent 50%),
          radial-gradient(ellipse at 80% 80%, ${alpha('#764ba2', 0.06)} 0%, transparent 50%),
          radial-gradient(ellipse at 40% 60%, ${alpha('#11998e', 0.05)} 0%, transparent 50%),
          linear-gradient(165deg, #0a1929 0%, #0d1b2a 30%, #1a2b3c 100%)
        `,
        position: 'relative',
        overflow: 'hidden',
        p: { xs: 2, sm: 3 },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23ffffff' fill-opacity='0.02' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          opacity: 0.3,
        },
      }}
    >
      {/* Animated Background Elements */}
      {[...Array(3)].map((_, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: 300 + i * 100,
            height: 300 + i * 100,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(steps[activeStep].color, 0.05)} 0%, transparent 70%)`,
            top: `${20 + i * 20}%`,
            left: `${10 + i * 15}%`,
            animation: `${float} ${20 + i * 5}s ease-in-out infinite`,
            animationDelay: `${i * 2}s`,
            filter: 'blur(40px)',
          }}
        />
      ))}

      <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
        <Grid container spacing={{ xs: 4, lg: 8 }} alignItems="center">
          {/* Left side - Features */}
          <Grid item xs={12} lg={7}>
            <Fade in timeout={1000}>
              <Box sx={{ animation: `${slideUp} 0.8s ease-out` }}>
                {/* Brand Header */}
                <Box sx={{ mb: 6 }}>
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '2.8rem', md: '4rem' },
                      fontWeight: 900,
                      background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      color: 'transparent',
                      mb: 2,
                      lineHeight: 1.1,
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
                    }}
                  >
                    Modern Stokvel Management Platform
                  </Typography>
                  
                  {/* Trust Badges */}
                  <Stack direction="row" spacing={2} sx={{ mb: 4, flexWrap: 'wrap' }}>
                    <Chip
                      icon={<VerifiedUser />}
                      label="Secure Platform"
                      size="small"
                      sx={{
                        background: alpha('#38ef7d', 0.1),
                        color: '#38ef7d',
                        fontWeight: 600,
                        mb: 1,
                      }}
                    />
                    <Chip
                      icon={<TrendingUp />}
                      label="Proven Results"
                      size="small"
                      sx={{
                        background: alpha('#eea849', 0.1),
                        color: '#eea849',
                        fontWeight: 600,
                        mb: 1,
                      }}
                    />
                    <Chip
                      icon={<Star />}
                      label="4.9/5 Rating"
                      size="small"
                      sx={{
                        background: alpha('#d04ed6', 0.1),
                        color: '#d04ed6',
                        fontWeight: 600,
                        mb: 1,
                      }}
                    />
                  </Stack>
                </Box>

                {/* Feature Steps */}
                <Box sx={{ maxWidth: 600 }}>
                  {steps.map((step, index) => (
                    <Card
                      key={index}
                      sx={{
                        mb: 3,
                        borderRadius: 4,
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${alpha('#ffffff', 0.1)}`,
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        cursor: 'pointer',
                        opacity: activeStep === index ? 1 : 0.6,
                        transform: activeStep === index ? 'translateX(8px)' : 'none',
                        '&:hover': {
                          transform: 'translateY(-4px) translateX(8px)',
                          background: alpha(step.color, 0.1),
                          borderColor: alpha(step.color, 0.3),
                        },
                      }}
                      onClick={() => handleStepChange(index)}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Avatar
                            sx={{
                              width: 64,
                              height: 64,
                              background: step.gradient,
                              color: 'white',
                              animation: activeStep === index ? `${pulse} 2s infinite` : 'none',
                              boxShadow: `0 8px 32px ${alpha(step.color, 0.3)}`,
                            }}
                          >
                            {step.icon}
                          </Avatar>
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="h5"
                              sx={{
                                fontWeight: 700,
                                color: '#ffffff',
                                mb: 1,
                                fontSize: '1.5rem',
                              }}
                            >
                              {step.title}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                color: alpha('#ffffff', 0.7),
                                lineHeight: 1.6,
                              }}
                            >
                              {step.desc}
                            </Typography>
                          </Box>
                          {activeStep === index && (
                            <ArrowForward sx={{ color: step.color, fontSize: 24 }} />
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>

                {/* Stats */}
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
                  }}
                >
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" fontWeight={800} color="primary">
                      500+
                    </Typography>
                    <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.6) }}>
                      Active Groups
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" fontWeight={800} color="success.main">
                      R50M+
                    </Typography>
                    <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.6) }}>
                      Managed Assets
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" fontWeight={800} color="secondary.main">
                      99.9%
                    </Typography>
                    <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.6) }}>
                      Uptime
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
                ref={formRef}
                elevation={0}
                sx={{
                  p: { xs: 3, sm: 4, md: 5 },
                  borderRadius: 4,
                  background: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${alpha('#ffffff', 0.2)}`,
                  boxShadow: `
                    0 32px 64px rgba(0, 0, 0, 0.12),
                    inset 0 1px 0 0 ${alpha('#ffffff', 0.6)}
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
                    background: steps[activeStep].gradient,
                    zIndex: 1,
                  },
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: `linear-gradient(45deg, transparent 70%, ${alpha(steps[activeStep].color, 0.03)} 100%)`,
                    pointerEvents: 'none',
                  },
                }}
              >
                {/* Form Header */}
                <Box sx={{ textAlign: 'center', mb: 4, position: 'relative' }}>
                  <Box
                    sx={{
                      width: 100,
                      height: 100,
                      borderRadius: '50%',
                      background: steps[activeStep].gradient,
                      margin: '0 auto 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      animation: `${pulse} 3s ease-in-out infinite`,
                      boxShadow: `0 12px 40px ${alpha(steps[activeStep].color, 0.3)}`,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 80,
                        height: 80,
                        bgcolor: 'white',
                        color: steps[activeStep].color,
                      }}
                    >
                      {isRegister ? <VerifiedUser sx={{ fontSize: 40 }} /> : <LockOutlined sx={{ fontSize: 40 }} />}
                    </Avatar>
                  </Box>
                  <Typography variant="h3" fontWeight={800} gutterBottom>
                    {isRegister ? 'Create Account' : 'Welcome Back'}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 300, mx: 'auto' }}>
                    {isRegister
                      ? 'Start your cooperative journey today'
                      : 'Access your financial dashboard'}
                  </Typography>
                </Box>

                {error && (
                  <Alert 
                    severity="error" 
                    sx={{ 
                      mb: 3, 
                      borderRadius: 2,
                      animation: `${slideUp} 0.3s ease-out`,
                      border: '1px solid',
                      borderColor: 'error.main',
                      background: alpha(theme.palette.error.main, 0.05),
                    }} 
                    onClose={() => setError('')}
                    icon={<ErrorIcon />}
                  >
                    <Typography fontWeight={600}>{error}</Typography>
                  </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {/* Username Field */}
                    <TextField
                      fullWidth
                      label="Username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      onFocus={() => setFormFocus('username')}
                      onBlur={() => setFormFocus('')}
                      required
                      disabled={loading}
                      error={!!getFieldError('username')}
                      helperText={getFieldError('username') || 'Minimum 3 characters'}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonOutlined 
                              color={formFocus === 'username' ? 'primary' : 'action'}
                              sx={{ 
                                transition: 'all 0.3s',
                                transform: formFocus === 'username' ? 'scale(1.2)' : 'none'
                              }}
                            />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          transition: 'all 0.3s',
                          bgcolor: formFocus === 'username' ? alpha(steps[activeStep].color, 0.02) : 'transparent',
                          borderColor: formFocus === 'username' ? steps[activeStep].color : undefined,
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: formFocus === 'username' 
                              ? `0 8px 24px ${alpha(steps[activeStep].color, 0.1)}`
                              : '0 4px 12px rgba(0,0,0,0.05)',
                          },
                        },
                      }}
                    />

                    {/* Password Field */}
                    <TextField
                      fullWidth
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      onFocus={() => setFormFocus('password')}
                      onBlur={() => setFormFocus('')}
                      required
                      disabled={loading}
                      error={!!getFieldError('password')}
                      helperText={getFieldError('password') || 'Minimum 6 characters'}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlined 
                              color={formFocus === 'password' ? 'primary' : 'action'}
                              sx={{ 
                                transition: 'all 0.3s',
                                transform: formFocus === 'password' ? 'scale(1.2)' : 'none'
                              }}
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
                              sx={{
                                color: formFocus === 'password' ? steps[activeStep].color : 'inherit',
                              }}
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
                          bgcolor: formFocus === 'password' ? alpha(steps[activeStep].color, 0.02) : 'transparent',
                          borderColor: formFocus === 'password' ? steps[activeStep].color : undefined,
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: formFocus === 'password' 
                              ? `0 8px 24px ${alpha(steps[activeStep].color, 0.1)}`
                              : '0 4px 12px rgba(0,0,0,0.05)',
                          },
                        },
                      }}
                    />

                    {/* Group ID Field */}
                    <TextField
                      fullWidth
                      label="Group ID"
                      name="groupId"
                      value={formData.groupId}
                      onChange={handleChange}
                      onFocus={() => setFormFocus('groupId')}
                      onBlur={() => setFormFocus('')}
                      required={isRegister}
                      disabled={loading}
                      error={!!getFieldError('groupId')}
                      helperText={
                        getFieldError('groupId') || 
                        (isRegister 
                          ? 'Required for registration (6+ characters)' 
                          : 'Optional for login (6+ characters if provided)')
                      }
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <GroupsOutlined 
                              color={formFocus === 'groupId' ? 'primary' : 'action'}
                              sx={{ 
                                transition: 'all 0.3s',
                                transform: formFocus === 'groupId' ? 'scale(1.2)' : 'none'
                              }}
                            />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          transition: 'all 0.3s',
                          bgcolor: formFocus === 'groupId' ? alpha(steps[activeStep].color, 0.02) : 'transparent',
                          borderColor: formFocus === 'groupId' ? steps[activeStep].color : undefined,
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: formFocus === 'groupId' 
                              ? `0 8px 24px ${alpha(steps[activeStep].color, 0.1)}`
                              : '0 4px 12px rgba(0,0,0,0.05)',
                          },
                        },
                      }}
                    />

                    {/* Remember Me */}
                    {!isRegister && (
                      <FormControlLabel
                        control={
                          <Checkbox
                            name="rememberMe"
                            checked={formData.rememberMe}
                            onChange={handleChange}
                            color="primary"
                            disabled={loading}
                            sx={{
                              color: steps[activeStep].color,
                              '&.Mui-checked': {
                                color: steps[activeStep].color,
                              },
                            }}
                          />
                        }
                        label="Keep me signed in for 30 days"
                        sx={{ mt: 1 }}
                      />
                    )}
                  </Box>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    disabled={loading}
                    endIcon={!loading && <ArrowForward />}
                    sx={{
                      mt: 4,
                      mb: 3,
                      py: 1.8,
                      borderRadius: 3,
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      background: steps[activeStep].gradient,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      textTransform: 'none',
                      letterSpacing: '0.5px',
                      position: 'relative',
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: `0 20px 40px ${alpha(steps[activeStep].color, 0.4)}`,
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
                    ) : isRegister ? (
                      'Create Account'
                    ) : (
                      'Sign In to Dashboard'
                    )}
                  </Button>

                  {loading && (
                    <LinearProgress 
                      sx={{ 
                        mt: 1, 
                        borderRadius: 3,
                        background: alpha(steps[activeStep].color, 0.1),
                        '& .MuiLinearProgress-bar': {
                          background: steps[activeStep].gradient,
                        }
                      }} 
                    />
                  )}
                </Box>

                <Divider sx={{ my: 4, position: 'relative' }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      px: 2, 
                      bgcolor: 'background.paper',
                      color: 'text.secondary',
                      fontWeight: 500,
                    }}
                  >
                    Quick Access
                  </Typography>
                </Divider>

                {/* Mode Toggle */}
                <Box sx={{ textAlign: 'center' }}>
                  <Button
                    variant="outlined"
                    onClick={handleToggleMode}
                    disabled={loading}
                    startIcon={isRegister ? <LockOutlined /> : <VerifiedUser />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      py: 1.2,
                      px: 3,
                      borderRadius: 3,
                      borderColor: alpha(steps[activeStep].color, 0.3),
                      color: steps[activeStep].color,
                      '&:hover': {
                        borderColor: steps[activeStep].color,
                        background: alpha(steps[activeStep].color, 0.04),
                        transform: 'translateY(-1px)',
                        boxShadow: `0 8px 16px ${alpha(steps[activeStep].color, 0.1)}`,
                      },
                    }}
                  >
                    {isRegister
                      ? 'Already have an account? Sign in'
                      : "Don't have an account? Sign up"}
                  </Button>
                </Box>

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
                  <Security sx={{ fontSize: 16, color: steps[activeStep].color }} />
                  <Typography variant="caption" color="text.secondary">
                    Protected by 256-bit SSL • GDPR Compliant • ISO 27001 Certified
                  </Typography>
                </Box>
              </Paper>
            </Zoom>
          </Grid>
        </Grid>
      </Container>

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
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
            border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
            backdropFilter: 'blur(10px)',
            background: 'rgba(255, 255, 255, 0.95)',
            minWidth: 300,
          }}
        >
          <Typography fontWeight={700} gutterBottom>
            {successMessage.includes('🎉') ? 'Welcome Aboard!' : 'Access Granted!'}
          </Typography>
          <Typography variant="body2">
            {successMessage}
          </Typography>
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Login;