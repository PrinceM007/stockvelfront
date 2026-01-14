// src/components/charts/PieChart.jsx
import React from 'react';
import { Box, Typography, Stack } from '@mui/material';

const PieChart = ({ height = 250 }) => {
  const data = [
    { label: 'Approved', value: 45, color: '#059669' },
    { label: 'Pending', value: 25, color: '#d97706' },
    { label: 'Rejected', value: 10, color: '#dc2626' },
    { label: 'Completed', value: 20, color: '#3b82f6' }
  ];

  const total = data.reduce((sum, item) => sum + item.value, 100);
  const chartSize = Math.min(height - 60, 160);

  return (
    <Box sx={{ 
      height: height, 
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      {/* Chart Visualization */}
      <Box sx={{ 
        position: 'relative', 
        width: chartSize, 
        height: chartSize,
        mb: 2
      }}>
        {/* Pie segments using multiple backgrounds */}
        <Box sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          background: `conic-gradient(
            ${data[0].color} 0% ${data[0].value}%,
            ${data[1].color} ${data[0].value}% ${data[0].value + data[1].value}%,
            ${data[2].color} ${data[0].value + data[1].value}% ${data[0].value + data[1].value + data[2].value}%,
            ${data[3].color} ${data[0].value + data[1].value + data[2].value}% 100%
          )`
        }} />
        
        {/* Center circle */}
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: chartSize * 0.6,
          height: chartSize * 0.6,
          borderRadius: '50%',
          bgcolor: 'background.default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column'
        }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            100
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Total Loans
          </Typography>
        </Box>
      </Box>

      {/* Legend - Horizontal */}
      <Stack 
        direction="row" 
        spacing={1} 
        sx={{ 
          width: '100%',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 1.5
        }}
      >
        {data.map((item, index) => (
          <Box 
            key={index} 
            sx={{ 
              display: 'flex', 
              alignItems: 'center',
              minWidth: 0
            }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: item.color,
                mr: 1,
                flexShrink: 0
              }}
            />
            <Typography variant="caption" noWrap>
              {item.label} ({item.value}%)
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

export default PieChart;