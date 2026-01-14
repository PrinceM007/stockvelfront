// features/loans/RequestLoan.jsx
import React, { useState, useEffect } from 'react';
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
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Local formatCurrency function
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

const RequestLoan = ({ members, onClose, onSubmit, apiStatus }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loanData, setLoanData] = useState({
    memberId: '',
    principal: '',
    annualInterestRate: '',
    termMonths: '',
    startDateUtc: new Date().toISOString(),
    purpose: '',
    collateral: '',
    notes: '',
  });

  const [monthlyPayment, setMonthlyPayment] = useState(0);

  const calculateMonthlyPayment = () => {
    const principal = parseFloat(loanData.principal) || 0;
    const annualRate = parseFloat(loanData.annualInterestRate) || 0;
    const termMonths = parseFloat(loanData.termMonths) || 0;
    
    if (!principal || !annualRate || !termMonths) {
      setMonthlyPayment(0);
      return;
    }
    
    const monthlyRate = annualRate / 12 / 100;
    if (monthlyRate === 0) {
      setMonthlyPayment(principal / termMonths);
      return;
    }
    
    const payment = principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths) / 
                   (Math.pow(1 + monthlyRate, termMonths) - 1);
    setMonthlyPayment(payment);
  };

  useEffect(() => {
    calculateMonthlyPayment();
  }, [loanData.principal, loanData.annualInterestRate, loanData.termMonths]);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setLoanData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDateChange = (date) => {
    setLoanData(prev => ({
      ...prev,
      startDateUtc: date ? date.toISOString() : new Date().toISOString()
    }));
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!loanData.memberId) {
      setError('Please select a member');
      return;
    }
    if (!loanData.principal || loanData.principal <= 0) {
      setError('Please enter a valid loan amount');
      return;
    }
    if (!loanData.annualInterestRate || loanData.annualInterestRate <= 0) {
      setError('Please enter a valid interest rate');
      return;
    }
    if (!loanData.termMonths || loanData.termMonths <= 0) {
      setError('Please enter a valid loan term');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Prepare loan data
      const loanRequest = {
        memberId: loanData.memberId,
        principal: parseFloat(loanData.principal),
        annualInterestRate: parseFloat(loanData.annualInterestRate),
        termMonths: parseInt(loanData.termMonths, 10),
        startDateUtc: loanData.startDateUtc,
        purpose: loanData.purpose || 'Personal Loan',
        collateral: loanData.collateral || '',
        notes: loanData.notes || '',
      };

      await onSubmit(loanRequest);
    } catch (err) {
      setError(err.message || 'Failed to submit loan request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={700}>
          Request New Loan
        </Typography>
      </DialogTitle>
      <DialogContent>
        {apiStatus && !apiStatus.hasCreateLoanEndpoint && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Creating loan locally. API endpoint may not be available.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <FormControl fullWidth required>
              <InputLabel>Select Member</InputLabel>
              <Select
                value={loanData.memberId}
                onChange={handleChange('memberId')}
                label="Select Member"
                disabled={loading}
              >
                <MenuItem value="">
                  <em>Select a member</em>
                </MenuItem>
                {members.map((member) => (
                  <MenuItem key={member.id} value={member.id}>
                    {member.firstName} {member.lastName} ({member.email})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Loan Amount"
              type="number"
              value={loanData.principal}
              onChange={handleChange('principal')}
              required
              disabled={loading}
              InputProps={{
                startAdornment: <InputAdornment position="start">R</InputAdornment>,
              }}
              helperText="Principal loan amount"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Interest Rate (%)"
              type="number"
              value={loanData.annualInterestRate}
              onChange={handleChange('annualInterestRate')}
              required
              disabled={loading}
              InputProps={{
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
              }}
              helperText="Annual interest rate"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Loan Term (Months)"
              type="number"
              value={loanData.termMonths}
              onChange={handleChange('termMonths')}
              required
              disabled={loading}
              helperText="Duration in months"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Start Date"
                value={new Date(loanData.startDateUtc)}
                onChange={handleDateChange}
                renderInput={(params) => <TextField {...params} fullWidth />}
                disabled={loading}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Loan Purpose"
              value={loanData.purpose}
              onChange={handleChange('purpose')}
              disabled={loading}
              placeholder="e.g., Business expansion, Medical expenses"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Collateral (Optional)"
              value={loanData.collateral}
              onChange={handleChange('collateral')}
              disabled={loading}
              placeholder="e.g., Property title, Vehicle"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Notes (Optional)"
              value={loanData.notes}
              onChange={handleChange('notes')}
              disabled={loading}
              multiline
              rows={2}
            />
          </Grid>

          {/* Loan Summary */}
          <Grid item xs={12}>
            <Box sx={{ 
              p: 2, 
              bgcolor: 'grey.50', 
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider'
            }}>
              <Typography variant="subtitle2" gutterBottom color="primary">
                Loan Summary
              </Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Monthly Payment:
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" fontWeight={600}>
                    {formatCurrency(monthlyPayment)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Total Interest:
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="warning.main">
                    {formatCurrency(monthlyPayment * (loanData.termMonths || 0) - (loanData.principal || 0))}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Total Repayment:
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" fontWeight={600} color="success.main">
                    {formatCurrency(monthlyPayment * (loanData.termMonths || 0))}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={handleSubmit}
          disabled={loading}
          sx={{ borderRadius: 2 }}
        >
          {loading ? <CircularProgress size={24} /> : 'Submit Loan Request'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RequestLoan;