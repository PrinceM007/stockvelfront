import React from 'react';
import { IconButton, Badge, Tooltip, Box } from '@mui/material';
import { Chat as ChatIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';

const ChatButton = ({ onClick, unreadCount = 0, color = 'primary' }) => {
  return (
    <Tooltip title="Open Chat">
      <IconButton
        component={motion.div}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        sx={{
          position: 'relative',
          '& .MuiBadge-badge': {
            animation: unreadCount > 0 ? 'pulse 1.5s infinite' : 'none',
            '@keyframes pulse': {
              '0%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.1)' },
              '100%': { transform: 'scale(1)' }
            }
          }
        }}
      >
        <Badge
          badgeContent={unreadCount}
          color="error"
          max={99}
          sx={{
            '& .MuiBadge-badge': {
              fontSize: '0.7rem',
              fontWeight: 'bold',
              height: 20,
              minWidth: 20,
            }
          }}
        >
          <ChatIcon sx={{ fontSize: 24 }} />
        </Badge>
      </IconButton>
    </Tooltip>
  );
};

export default ChatButton;