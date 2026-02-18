import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  useTheme,
  alpha,
  Avatar,
  Stack,
  Grid,
  Chip,
} from '@mui/material';
import {
  Home,
  ArrowBack,
  Search,
  ErrorOutline,
  SentimentDissatisfied,
  Dashboard,
  Login,
  Help,
} from '@mui/icons-material';
import { keyframes } from '@emotion/react';

// Animations
const float = keyframes`
  0% { transform: translateY(0px) rotate(0deg); }
  25% { transform: translateY(-10px) rotate(2deg); }
  50% { transform: translateY(0px) rotate(0deg); }
  75% { transform: translateY(10px) rotate(-2deg); }
  100% { transform: translateY(0px) rotate(0deg); }
`;

const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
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

const NotFound = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  // Get user authentication status
  const isAuthenticated = localStorage.getItem('access_token') !== null;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.95)} 0%, ${alpha(theme.palette.secondary.dark, 0.95)} 100%)`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Animated Background Elements */}
      {[...Array(6)].map((_, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: 200 + i * 50,
            height: 200 + i * 50,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(theme.palette.primary.light, 0.1)} 0%, transparent 70%)`,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animation: `${float} ${15 + i * 2}s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
            transform: `translate(-50%, -50%)`,
          }}
        />
      ))}

      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={24}
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            animation: `${slideUp} 0.6s ease-out`,
          }}
        >
          {/* Header Section with 404 Graphic */}
          <Box
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              p: { xs: 4, md: 6 },
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.2) 0%, transparent 50%)',
              },
            }}
          >
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                animation: `${pulse} 3s ease-in-out infinite`,
              }}
            >
              <Typography
                variant="h1"
                component="span"
                sx={{
                  fontSize: { xs: '6rem', md: '10rem' },
                  fontWeight: 900,
                  color: 'white',
                  textShadow: '0 10px 20px rgba(0,0,0,0.2)',
                  lineHeight: 1,
                  display: 'block',
                }}
              >
                404
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  color: 'rgba(255,255,255,0.9)',
                  fontWeight: 500,
                  mt: -2,
                }}
              >
                Page Not Found
              </Typography>
            </Box>
          </Box>

          {/* Content Section */}
          <Box sx={{ p: { xs: 3, md: 5 } }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: alpha(theme.palette.warning.main, 0.1),
                      color: theme.palette.warning.main,
                      margin: '0 auto 16px',
                      animation: `${float} 3s ease-in-out infinite`,
                    }}
                  >
                    <SentimentDissatisfied sx={{ fontSize: 48 }} />
                  </Avatar>
                  <Typography variant="h5" gutterBottom fontWeight={700}>
                    Oops! Looks like you're lost
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400, mx: 'auto' }}>
                    The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                  </Typography>
                </Box>
              </Grid>

              {/* Quick Links */}
              <Grid item xs={12}>
                <Stack
                  direction="row"
                  spacing={2}
                  sx={{
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: 2,
                    mb: 4,
                  }}
                >
                  <Chip
                    icon={<ErrorOutline />}
                    label="Error 404"
                    variant="outlined"
                    sx={{
                      borderColor: theme.palette.error.main,
                      color: theme.palette.error.main,
                      fontWeight: 600,
                    }}
                  />
                  <Chip
                    icon={<Search />}
                    label="Page Missing"
                    variant="outlined"
                    sx={{
                      borderColor: theme.palette.warning.main,
                      color: theme.palette.warning.main,
                      fontWeight: 600,
                    }}
                  />
                </Stack>
              </Grid>

              {/* Action Buttons */}
              <Grid item xs={12}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  justifyContent="center"
                  sx={{ mt: 2 }}
                >
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Home />}
                    onClick={() => navigate('/')}
                    sx={{
                      py: 1.5,
                      px: 4,
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: `0 8px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                      },
                    }}
                  >
                    Go to Homepage
                  </Button>

                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<ArrowBack />}
                    onClick={() => navigate(-1)}
                    sx={{
                      py: 1.5,
                      px: 4,
                      borderRadius: 3,
                      borderWidth: 2,
                      '&:hover': {
                        borderWidth: 2,
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    Go Back
                  </Button>
                </Stack>
              </Grid>

              {/* Helpful Links */}
              <Grid item xs={12}>
               

                <Grid container spacing={2} justifyContent="center">
                  <Grid item>
                    <Button
                      variant="text"
                      startIcon={<Dashboard />}
                      onClick={() => navigate('/dashboard')}
                      sx={{ color: 'text.secondary' }}
                    >
                      Dashboard
                    </Button>
                  </Grid>
                  {!isAuthenticated && (
                    <Grid item>
                      <Button
                        variant="text"
                        startIcon={<Login />}
                        onClick={() => navigate('/login')}
                        sx={{ color: 'text.secondary' }}
                      >
                        Login
                      </Button>
                    </Grid>
                  )}
                  <Grid item>
                    <Button
                      variant="text"
                      startIcon={<Help />}
                      onClick={() => navigate('/help')}
                      sx={{ color: 'text.secondary' }}
                    >
                      Help Center
                    </Button>
                  </Grid>
                </Grid>
              </Grid>

              {/* Fun Facts */}
              <Grid item xs={12}>
                <Box
                  sx={{
                    mt: 3,
                    p: 3,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  }}
                >
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom align="center">
                    💡 Did you know?
                  </Typography>
                  <Typography variant="body2" color="text.secondary" align="center">
                    The error code 404 was named after Room 404 at CERN where the World Wide Web was born.
                    But don't worry, even the best explorers get lost sometimes!
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default NotFound;