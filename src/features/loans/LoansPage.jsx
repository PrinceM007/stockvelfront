import React, { useEffect, useState } from 'react';
import { loansService } from '../../services/loans.service';
import { membersService } from '../../services/members.service';
import RequestLoan from './RequestLoan';
import ApproveLoan from './ApproveLoan';
import {
  Box,
  Button,
  Card,
  Typography,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  Stack
} from '@mui/material';
import {
  Add,
  CheckCircle,
  Visibility,
  Edit,
  Schedule
} from '@mui/icons-material';
import { formatCurrency } from '../../utils/formatMoney';
import { formatDate } from '../../utils/formatDate';

const LoansPage = () => {
  const [loans, setLoans] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showApproveForm, setShowApproveForm] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);

  useEffect(() => {
    fetchLoans();
    fetchMembers();
  }, []);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const data = await loansService.getLoans();
      setLoans(data || []);
      setError('');
    } catch (error) {
      console.error('Failed to fetch loans:', error);
      setError('Failed to load loans data');
      setLoans([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const data = await membersService.getMembers({ page: 1, pageSize: 50 });
      setMembers(data.items || []);
    } catch (error) {
      console.error('Failed to fetch members:', error);
    }
  };

  const handleCreateLoan = async (loanData) => {
    try {
      await loansService.createLoan(loanData);
      fetchLoans();
      setShowRequestForm(false);
    } catch (error) {
      console.error('Failed to create loan:', error);
      throw error;
    }
  };

  const handleApproveLoan = async (loanId, approvalData) => {
    try {
      await loansService.approveLoan(loanId, approvalData);
      fetchLoans();
      setShowApproveForm(false);
      setSelectedLoan(null);
    } catch (error) {
      console.error('Failed to approve loan:', error);
      throw error;
    }
  };

  const handleViewSchedule = async (loanId) => {
    try {
      const schedule = await loansService.getLoanSchedule(loanId);
      // You can display this in a modal or new dialog
      console.log('Loan schedule:', schedule);
    } catch (error) {
      console.error('Failed to load schedule:', error);
    }
  };

  const getMemberName = (memberId) => {
    const member = members.find(m => m.id === memberId);
    return member ? `${member.firstName} ${member.lastName}` : 'Unknown Member';
  };

  const getStatusChip = (status) => {
    const statusLower = status?.toLowerCase() || 'pending';
    const config = {
      pending: { color: 'warning', label: 'Pending' },
      approved: { color: 'success', label: 'Approved' },
      active: { color: 'info', label: 'Active' },
      completed: { color: 'default', label: 'Completed' },
      rejected: { color: 'error', label: 'Rejected' },
      defaulted: { color: 'error', label: 'Defaulted' }
    }[statusLower] || { color: 'default', label: status };

    return (
      <Chip
        label={config.label}
        color={config.color}
        size="small"
        variant="outlined"
      />
    );
  };

  const pendingLoansCount = loans.filter(l => l.status?.toLowerCase() === 'pending').length;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Loans Management
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setShowRequestForm(true)}
            disabled={members.length === 0}
          >
            Request Loan
          </Button>
          <Button
            variant="outlined"
            startIcon={<CheckCircle />}
            onClick={() => setShowApproveForm(true)}
            disabled={pendingLoansCount === 0}
          >
            Approve Loans ({pendingLoansCount})
          </Button>
        </Stack>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
          <CircularProgress />
        </Box>
      ) : loans.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Loans Found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Start by requesting a new loan for a member
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setShowRequestForm(true)}
            disabled={members.length === 0}
          >
            Request First Loan
          </Button>
          {members.length === 0 && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
              You need to add members first
            </Typography>
          )}
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member</TableCell>
                <TableCell>Principal</TableCell>
                <TableCell>Interest Rate</TableCell>
                <TableCell>Term</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {getMemberName(loan.memberId)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {formatCurrency(loan.principal)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {loan.annualInterestRate}%
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {loan.termMonths} months
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatDate(loan.startDateUtc)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {getStatusChip(loan.status)}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1}>
                      <Tooltip title="View Schedule">
                        <IconButton
                          size="small"
                          onClick={() => handleViewSchedule(loan.id)}
                        >
                          <Schedule />
                        </IconButton>
                      </Tooltip>
                      {loan.status?.toLowerCase() === 'pending' && (
                        <Tooltip title="Review">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedLoan(loan);
                              setShowApproveForm(true);
                            }}
                          >
                            <CheckCircle />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {showRequestForm && (
        <RequestLoan
          members={members}
          onClose={() => setShowRequestForm(false)}
          onSubmit={handleCreateLoan}
        />
      )}

      {showApproveForm && (
        <ApproveLoan
          loan={selectedLoan}
          members={members}
          onClose={() => {
            setShowApproveForm(false);
            setSelectedLoan(null);
          }}
          onApprove={handleApproveLoan}
        />
      )}
    </Box>
  );
};

export default LoansPage;