// src/components/cards/StatCard.jsx
import { Card, CardContent, Typography, Box, Avatar, Stack, LinearProgress } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

const StatCard = ({ 
  title, 
  value, 
  change, 
  trend, 
  icon, 
  color = 'primary',
  subtitle,
  progress,
  onClick 
}) => {
  const isPositive = change && (parseFloat(change) > 0 || change.startsWith('+'));

  return (
    <Card 
      sx={{ 
        height: '100%', 
        borderRadius: 3,
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          cursor: onClick ? 'pointer' : 'default'
        }
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontWeight: 500 }}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
              {value}
            </Typography>
            {change && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                {trend === "up" ? (
                  <TrendingUp sx={{ fontSize: 14, color: "success.main" }} />
                ) : (
                  <TrendingDown sx={{ fontSize: 14, color: "error.main" }} />
                )}
                <Typography
                  variant="caption"
                  sx={{ 
                    color: trend === "up" ? "success.main" : "error.main",
                    fontWeight: 600
                  }}
                >
                  {change}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  vs last month
                </Typography>
              </Stack>
            )}
          </Box>
          
          <Avatar sx={{ 
            bgcolor: `${color}.light`,
            color: `${color}.main`,
            width: 48,
            height: 48
          }}>
            {icon}
          </Avatar>
        </Box>
        
        {subtitle && (
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        )}
        
        {progress !== undefined && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress 
              variant="determinate" 
              value={progress}
              sx={{ 
                height: 6, 
                borderRadius: 3,
                bgcolor: 'action.disabled',
                '& .MuiLinearProgress-bar': {
                  bgcolor: `${color}.main`,
                  borderRadius: 3
                }
              }}
            />
            <Box display="flex" justifyContent="space-between" sx={{ mt: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                Progress
              </Typography>
              <Typography variant="caption" fontWeight={600}>
                {progress}%
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;