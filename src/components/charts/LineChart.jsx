// src/components/charts/LineChart.jsx
import React from 'react';
import { Box, Typography } from '@mui/material';

const LineChart = ({ height = 250 }) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const contributions = [25, 32, 28, 35, 40, 45];
  const loans = [15, 18, 22, 25, 30, 35];
  const maxValue = Math.max(...contributions, ...loans);

  return (
    <Box sx={{ height: height, width: '100%', position: 'relative' }}>
      {/* Y-axis labels */}
      <Box sx={{ 
        position: 'absolute', 
        left: 0, 
        top: 0, 
        bottom: 25, 
        width: 40,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        pr: 1
      }}>
        {[0, 25, 50, 75, 100].map((value, index) => (
          <Typography key={index} variant="caption" color="text.secondary">
            E{value}K
          </Typography>
        ))}
      </Box>

      {/* Chart area */}
      <Box sx={{ 
        height: '100%', 
        ml: 5, 
        mr: 1, 
        position: 'relative',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Grid lines */}
        <Box sx={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 25,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          {[0, 1, 2, 3, 4].map((_, index) => (
            <Box
              key={index}
              sx={{
                width: '100%',
                height: '1px',
                bgcolor: 'divider',
                opacity: 0.3
              }}
            />
          ))}
        </Box>

        {/* Data points and lines */}
        <Box sx={{ 
          flex: 1, 
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end'
        }}>
          {months.map((month, index) => {
            const xPercent = (index / (months.length - 1)) * 100;
            const contributionHeight = (contributions[index] / maxValue) * 100;
            const loanHeight = (loans[index] / maxValue) * 100;
            
            return (
              <Box
                key={month}
                sx={{
                  position: 'absolute',
                  left: `${xPercent}%`,
                  transform: 'translateX(-50%)',
                  bottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: 60
                }}
              >
                {/* Contribution bar */}
                <Box
                  sx={{
                    width: 8,
                    height: `${contributionHeight}%`,
                    bgcolor: 'primary.main',
                    borderRadius: '4px 4px 0 0',
                    mb: 0.5,
                    opacity: 0.9
                  }}
                />
                
                {/* Loan bar */}
                <Box
                  sx={{
                    width: 8,
                    height: `${loanHeight}%`,
                    bgcolor: 'secondary.main',
                    borderRadius: '4px 4px 0 0',
                    opacity: 0.9
                  }}
                />
              </Box>
            );
          })}
          
          {/* Contribution line */}
          <Box sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 2,
            background: 'linear-gradient(90deg, primary.main, secondary.main)',
            opacity: 0.2
          }} />
        </Box>

        {/* X-axis labels */}
        <Box sx={{ 
          height: 25, 
          display: 'flex', 
          justifyContent: 'space-between',
          mt: 0.5
        }}>
          {months.map((month) => (
            <Typography 
              key={month} 
              variant="caption" 
              color="text.secondary"
              sx={{ width: 40, textAlign: 'center' }}
            >
              {month}
            </Typography>
          ))}
        </Box>
      </Box>

      {/* Legend */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        mt: 2,
        gap: 3 
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ 
            width: 12, 
            height: 4, 
            bgcolor: 'primary.main', 
            mr: 1,
            borderRadius: 1 
          }} />
          <Typography variant="caption">Contributions</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ 
            width: 12, 
            height: 4, 
            bgcolor: 'secondary.main', 
            mr: 1,
            borderRadius: 1 
          }} />
          <Typography variant="caption">Loans Issued</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default LineChart;