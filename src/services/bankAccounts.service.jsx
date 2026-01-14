import api from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export const bankAccountsService = {
  // Create bank account
  createBankAccount: async (accountData) => {
    try {
      const response = await api.post(API_ENDPOINTS.BANK_ACCOUNTS.BASE, accountData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get bank accounts by member
  getBankAccountsByMember: async (memberId) => {
    try {
      const response = await api.get(API_ENDPOINTS.BANK_ACCOUNTS.BY_MEMBER(memberId));
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Mask account number (client-side helper)
  maskAccountNumber: (accountNumber) => {
    if (!accountNumber || accountNumber.length <= 4) return accountNumber;
    const last4 = accountNumber.slice(-4);
    return '*'.repeat(accountNumber.length - 4) + last4;
  },
};