// features/loans/ApproveLoan.jsx
import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
  Typography,
  Box,
  InputAdornment,
} from '@mui/material';

// Local formatCurrency function
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

const ApproveLoan = ({ loan, members, onClose, onApprove }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [approvalData, setApprovalData] = useState({
    approvedAmount: loan?.principal || '',
    approvedInterestRate: loan?.annualInterestRate || '',
    approvedTermMonths: loan?.termMonths || '',
    approvalNotes: '',
  });

  const getMemberName = (memberId) => {
    if (!memberId) return 'Unknown Member';
    const member = members.find(m => m.id === memberId);
    return member ? `${member.firstName} ${member.lastName}` : 'Unknown Member';
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setApprovalData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (!approvalData.approvedAmount || approvalData.approvedAmount <= 0) {
      setError('Please enter a valid approved amount');
      return;
    }
    if (!approvalData.approvedInterestRate || approvalData.approvedInterestRate <= 0) {
      setError('Please enter a valid interest rate');
      return;
    }
    if (!approvalData.approvedTermMonths || approvalData.approvedTermMonths <= 0) {
      setError('Please enter a valid loan term');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onApprove(loan.id, {
        approvedAmount: parseFloat(approvalData.approvedAmount),
        approvedInterestRate: parseFloat(approvalData.approvedInterestRate),
        approvedTermMonths: parseInt(approvalData.approvedTermMonths, 10),
        approvalNotes: approvalData.approvalNotes,
        approvedDateUtc: new Date().toISOString(),
      });
    } catch (err) {
      setError(err.message || 'Failed to approve loan');
      setLoading(false);
    }
  };

  if (!loan) return null;

  return (
    <Dialog open={true} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={700}>
          Approve Loan Application
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2 }}>
          Review and approve this loan application. You can modify the terms if needed.
        </Alert>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Loan Application Details
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {loan.purpose || 'Personal Loan'}
              </Typography>
              <Typography variant="body2">
                Borrower: {getMemberName(loan.memberId)}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Requested Amount"
              value={formatCurrency(loan.principal)}
              disabled
              InputProps={{
                startAdornment: <InputAdornment position="start">R</InputAdornment>,
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Requested Interest Rate"
              value={`${loan.annualInterestRate || 0}%`}
              disabled
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Requested Term"
              value={`${loan.termMonths || 0} months`}
              disabled
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Collateral"
              value={loan.collateral || 'No collateral specified'}
              disabled
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, color: 'primary.main' }}>
              Approval Terms
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Approved Amount"
              type="number"
              value={approvalData.approvedAmount}
              onChange={handleChange('approvedAmount')}
              required
              disabled={loading}
              InputProps={{
                startAdornment: <InputAdornment position="start">R</InputAdornment>,
              }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Approved Interest Rate"
              type="number"
              value={approvalData.approvedInterestRate}
              onChange={handleChange('approvedInterestRate')}
              required
              disabled={loading}
              InputProps={{
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
              }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Approved Term"
              type="number"
              value={approvalData.approvedTermMonths}
              onChange={handleChange('approvedTermMonths')}
              required
              disabled={loading}
              helperText="Months"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Approval Notes (Optional)"
              value={approvalData.approvalNotes}
              onChange={handleChange('approvalNotes')}
              disabled={loading}
              multiline
              rows={3}
              placeholder="Add any notes or conditions for this approval..."
            />
          </Grid>

          {/* Approval Summary */}
          {approvalData.approvedAmount && approvalData.approvedInterestRate && approvalData.approvedTermMonths && (
            <Grid item xs={12}>
              <Box sx={{ 
                p: 2, 
                bgcolor: 'success.light', 
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'success.main'
              }}>
                <Typography variant="subtitle2" gutterBottom color="success.dark">
                  Approval Summary
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={4}>
                    <Typography variant="body2" color="text.secondary">
                      Monthly Payment:
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {(() => {
                        const principal = parseFloat(approvalData.approvedAmount) || 0;
                        const annualRate = parseFloat(approvalData.approvedInterestRate) || 0;
                        const termMonths = parseFloat(approvalData.approvedTermMonths) || 0;
                        
                        if (!principal || !annualRate || !termMonths) return formatCurrency(0);
                        
                        const monthlyRate = annualRate / 12 / 100;
                        if (monthlyRate === 0) return formatCurrency(principal / termMonths);
                        
                        const payment = principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths) / 
                                      (Math.pow(1 + monthlyRate, termMonths) - 1);
                        return formatCurrency(payment);
                      })()}
                    </Typography>
                  </Grid>
                  <Grid item xs={4}>
                    <Typography variant="body2" color="text.secondary">
                      Total Interest:
                    </Typography>
                    <Typography variant="body1" color="warning.main">
                      {(() => {
                        const principal = parseFloat(approvalData.approvedAmount) || 0;
                        const annualRate = parseFloat(approvalData.approvedInterestRate) || 0;
                        const termMonths = parseFloat(approvalData.approvedTermMonths) || 0;
                        
                        if (!principal || !annualRate || !termMonths) return formatCurrency(0);
                        
                        const interest = principal * (annualRate / 100) * (termMonths / 12);
                        return formatCurrency(interest);
                      })()}
                    </Typography>
                  </Grid>
                  <Grid item xs={4}>
                    <Typography variant="body2" color="text.secondary">
                      Total Repayment:
                    </Typography>
                    <Typography variant="body1" fontWeight={600} color="success.main">
                      {(() => {
                        const principal = parseFloat(approvalData.approvedAmount) || 0;
                        const annualRate = parseFloat(approvalData.approvedInterestRate) || 0;
                        const termMonths = parseFloat(approvalData.approvedTermMonths) || 0;
                        
                        if (!principal || !annualRate || !termMonths) return formatCurrency(0);
                        
                        const interest = principal * (annualRate / 100) * (termMonths / 12);
                        return formatCurrency(principal + interest);
                      })()}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button 
          onClick={onClose} 
          disabled={loading}
          color="error"
        >
          Cancel
        </Button>
        <Button 
          variant="contained" 
          color="success"
          onClick={handleSubmit}
          disabled={loading}
          sx={{ borderRadius: 2 }}
        >
          {loading ? <CircularProgress size={24} /> : 'Approve Loan'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ApproveLoan;