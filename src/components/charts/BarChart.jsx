// src/components/charts/BarChart.jsx
import React from 'react';
import { Box, Typography } from '@mui/material';

const BarChart = ({ height = 250, title = 'Monthly Overview' }) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const contributions = [25, 32, 28, 35, 40, 45];
  const loans = [15, 18, 22, 25, 30, 35];
  const maxValue = Math.max(...contributions, ...loans);

  return (
    <Box sx={{ height: height, width: '100%' }}>
      {/* Chart Container */}
      <Box sx={{ 
        height: 'calc(100% - 40px)', 
        display: 'flex',
        alignItems: 'flex-end',
        gap: 1,
        px: 1
      }}>
        {months.map((month, index) => {
          const contributionHeight = (contributions[index] / maxValue) * 100;
          const loanHeight = (loans[index] / maxValue) * 100;
          
          return (
            <Box 
              key={month} 
              sx={{ 
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%'
              }}
            >
              {/* Bars Container */}
              <Box sx={{ 
                flex: 1, 
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                gap: 2,
                position: 'relative'
              }}>
                {/* Contribution Bar */}
                <Box sx={{
                  width: 12,
                  height: `${contributionHeight}%`,
                  bgcolor: 'primary.main',
                  borderRadius: '3px 3px 0 0',
                  position: 'relative',
                  '&:hover': {
                    bgcolor: 'primary.dark'
                  }
                }}>
                  {/* Value label */}
                  <Box sx={{
                    position: 'absolute',
                    top: -25,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'primary.main',
                    whiteSpace: 'nowrap'
                  }}>
                    E{contributions[index]}K
                  </Box>
                </Box>
                
                {/* Loan Bar */}
                <Box sx={{
                  width: 12,
                  height: `${loanHeight}%`,
                  bgcolor: 'secondary.main',
                  borderRadius: '3px 3px 0 0',
                  position: 'relative',
                  '&:hover': {
                    bgcolor: 'secondary.dark'
                  }
                }}>
                  {/* Value label */}
                  <Box sx={{
                    position: 'absolute',
                    top: -25,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'secondary.main',
                    whiteSpace: 'nowrap'
                  }}>
                    E{loans[index]}K
                  </Box>
                </Box>
              </Box>
              
              {/* Month label */}
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                {month}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {/* Legend */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: 3,
        mt: 2 
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ 
            width: 12, 
            height: 12, 
            bgcolor: 'primary.main', 
            mr: 1,
            borderRadius: 1 
          }} />
          <Typography variant="caption">Contributions</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ 
            width: 12, 
            height: 12, 
            bgcolor: 'secondary.main', 
            mr: 1,
            borderRadius: 1 
          }} />
          <Typography variant="caption">Loans</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default BarChart;