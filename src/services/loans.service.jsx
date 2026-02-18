import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const loansService = {
  // Get current member's loans
  getMyLoans: async () => {
    const response = await api.get(ENDPOINTS.LOANS.ME);
    return response.data;
  },

  // Get all loans (admin only)
  getAllLoans: async () => {
    const response = await api.get(ENDPOINTS.LOANS.BASE);
    return response.data;
  },

  // Get loan by ID
  getLoanById: async (loanId) => {
    const response = await api.get(ENDPOINTS.LOANS.BY_ID(loanId));
    return response.data;
  },

  // Request a new loan
  requestLoan: async (loanData) => {
    const response = await api.post(ENDPOINTS.LOANS.BASE, {
      memberId: loanData.memberId,
      principal: loanData.principal,
      termMonths: loanData.termMonths,
      notes: loanData.notes || '',
    });
    return response.data;
  },

  // Approve/reject loan (Chairperson/TenantAdmin only)
  approveLoan: async (loanId, approve, notes = '') => {
    const response = await api.post(ENDPOINTS.LOANS.APPROVE(loanId), {
      notes,
      approve,
    });
    return response.data;
  },

  // Disburse loan (Treasurer only)
  disburseLoan: async (loanId, amount, reference, idempotencyKey) => {
    const response = await api.post(ENDPOINTS.LOANS.DISBURSE(loanId), {
      amount,
      reference,
    }, {
      headers: { 'Idempotency-Key': idempotencyKey }
    });
    return response.data;
  },

  // Record loan repayment
  recordRepayment: async (loanId, amount, paidAtUtc, reference, idempotencyKey) => {
    const response = await api.post(ENDPOINTS.LOANS.REPAYMENTS(loanId), {
      amount,
      paidAtUtc,
      reference,
    }, {
      headers: { 'Idempotency-Key': idempotencyKey }
    });
    return response.data;
  },

  // Post monthly interest (admin only)
  postInterest: async (year, month) => {
    const response = await api.post(ENDPOINTS.LOANS.INTEREST_POST, { year, month });
    return response.data;
  },
};