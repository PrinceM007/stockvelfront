import api from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export const invoicesService = {
  // Get invoices for a member
  getByMember: async (memberId) => {
    try {
      const response = await api.get(API_ENDPOINTS.INVOICES.BY_MEMBER(memberId));
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get invoice by ID
  getById: async (id) => {
    try {
      const response = await api.get(API_ENDPOINTS.INVOICES.BY_ID(id));
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Make payment on invoice
  makePayment: async (invoiceId, paymentData) => {
    try {
      const response = await api.post(API_ENDPOINTS.INVOICES.PAYMENTS(invoiceId), paymentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};