import api from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export const loansService = {
  // Create loan
  createLoan: async (loanData) => {
    try {
      const response = await api.post(API_ENDPOINTS.LOANS.BASE, loanData);
      
      // Store the created loan in localStorage for display
      if (response.data && response.data.id) {
        const storedLoans = JSON.parse(localStorage.getItem('stokvel_loans') || '[]');
        storedLoans.push({
          ...response.data,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem('stokvel_loans', JSON.stringify(storedLoans));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get loan schedule
  getLoanSchedule: async (loanId) => {
    try {
      const response = await api.get(API_ENDPOINTS.LOANS.SCHEDULE(loanId));
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get all loans - handles missing GET endpoint gracefully
  getLoans: async (params = {}) => {
    try {
      // Try to get loans from localStorage first (for loans created via the app)
      const storedLoans = JSON.parse(localStorage.getItem('stokvel_loans') || '[]');
      
      // Also try the API endpoint if it exists
      try {
        const response = await api.get(API_ENDPOINTS.LOANS.BASE, { params });
        if (response.data && Array.isArray(response.data)) {
          // Store API loans for future use
          localStorage.setItem('stokvel_loans_api', JSON.stringify(response.data));
          return response.data;
        }
      } catch (apiError) {
        console.warn('GET /api/Loans endpoint not available (405 Method Not Allowed), using stored loans');
      }
      
      // Filter stored loans based on params
      let filteredLoans = storedLoans;
      
      if (params.status && params.status !== 'all') {
        filteredLoans = filteredLoans.filter(loan => 
          loan.status?.toLowerCase() === params.status.toLowerCase()
        );
      }
      
      if (params.memberId) {
        filteredLoans = filteredLoans.filter(loan => loan.memberId === params.memberId);
      }
      
      return filteredLoans;
      
    } catch (error) {
      console.error('Error in getLoans:', error);
      return [];
    }
  },

  // Approve loan (temporary solution)
  approveLoan: async (loanId, approvalData) => {
    try {
      // Update in localStorage
      const storedLoans = JSON.parse(localStorage.getItem('stokvel_loans') || '[]');
      const updatedLoans = storedLoans.map(loan => 
        loan.id === loanId ? { 
          ...loan, 
          status: 'approved',
          approvedAt: new Date().toISOString(),
          ...approvalData 
        } : loan
      );
      localStorage.setItem('stokvel_loans', JSON.stringify(updatedLoans));
      
      return { success: true, id: loanId, status: 'approved' };
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Reject loan (temporary solution)
  rejectLoan: async (loanId) => {
    try {
      // Update in localStorage
      const storedLoans = JSON.parse(localStorage.getItem('stokvel_loans') || '[]');
      const updatedLoans = storedLoans.map(loan => 
        loan.id === loanId ? { 
          ...loan, 
          status: 'rejected',
          rejectedAt: new Date().toISOString()
        } : loan
      );
      localStorage.setItem('stokvel_loans', JSON.stringify(updatedLoans));
      
      return { success: true, id: loanId, status: 'rejected' };
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};