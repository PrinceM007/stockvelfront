import { Box, Typography, Chip } from '@mui/material';
import { Circle } from '@mui/icons-material';

const RecentTransactions = ({ transactions = [] }) => {
  // If no transactions provided, show empty state
  if (!transactions || transactions.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="body2" color="text.secondary">
          No recent transactions
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Transactions will appear here when recorded
        </Typography>
      </Box>
    );
  }

  const getTypeColor = (type) => {
    const typeLower = type?.toLowerCase() || '';
    if (typeLower.includes('contribution')) return 'primary';
    if (typeLower.includes('loan') && typeLower.includes('payment')) return 'success';
    if (typeLower.includes('loan')) return 'warning';
    if (typeLower.includes('penalty')) return 'error';
    return 'default';
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower === 'paid' || statusLower === 'completed') return 'success';
    if (statusLower === 'pending') return 'warning';
    if (statusLower === 'overdue' || statusLower === 'defaulted') return 'error';
    return 'default';
  };

  return (
    <Box>
      {transactions.slice(0, 10).map((transaction, index) => (
        <Box
          key={transaction.id || index}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 1.5,
            borderBottom: index < transactions.length - 1 ? '1px solid' : 'none',
            borderColor: 'divider'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <Circle sx={{ 
              fontSize: 8, 
              color: `${getTypeColor(transaction.type)}.main`, 
              mr: 2 
            }} />
            <Box>
              <Typography variant="body2" fontWeight={600}>
                {transaction.memberName || transaction.memberId || 'Unknown Member'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {transaction.type || transaction.description || 'Transaction'}
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ textAlign: 'right', mr: 2 }}>
            <Typography variant="body2" fontWeight={600}>
              R {transaction.amount?.toLocaleString() || '0'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {transaction.date ? 
                new Date(transaction.date).toLocaleDateString() : 
                new Date().toLocaleDateString()}
            </Typography>
          </Box>
          
          <Chip
            label={transaction.status || 'Completed'}
            size="small"
            color={getStatusColor(transaction.status)}
            sx={{ borderRadius: 1 }}
          />
        </Box>
      ))}
    </Box>
  );
};

export default RecentTransactions;