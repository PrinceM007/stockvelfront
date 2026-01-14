// src/components/QuickActions.jsx
import React from 'react';
import { 
  Button, 
  Stack, 
  Box, 
  Typography 
} from '@mui/material';
import { 
  Add, 
  TrendingUp, 
  People, 
  Receipt,
  AccountBalanceWallet,
  Description,
  Notifications
} from '@mui/icons-material';

const QuickActions = ({ actions = [] }) => {
  const defaultActions = [
    { label: 'New Contribution', icon: <Add />, color: 'primary' },
    { label: 'Process Loan', icon: <TrendingUp />, color: 'success' },
    { label: 'Add Member', icon: <People />, color: 'secondary' },
    { label: 'Generate Report', icon: <Receipt />, color: 'info' },
    { label: 'Record Payment', icon: <AccountBalanceWallet />, color: 'warning' },
    { label: 'Send Reminder', icon: <Notifications />, color: 'error' }
  ];

  const actionList = actions.length > 0 ? actions : defaultActions;

  return (
    <Stack spacing={2}>
      {actionList.map((action, index) => (
        <Button
          key={index}
          variant="outlined"
          startIcon={action.icon}
          fullWidth
          sx={{
            justifyContent: 'flex-start',
            py: 1.5,
            borderRadius: 2,
            borderColor: `${action.color}.light`,
            color: `${action.color}.main`,
            '&:hover': {
              borderColor: `${action.color}.main`,
              backgroundColor: `${action.color}.light`,
              color: `${action.color}.dark`
            }
          }}
        >
          <Typography variant="body2" sx={{ textTransform: 'none' }}>
            {action.label}
          </Typography>
        </Button>
      ))}
    </Stack>
  );
};

export default QuickActions;