import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const contributionsService = {
  // Get current member's contributions
  getMyContributions: async () => {
    const response = await api.get(ENDPOINTS.CONTRIBUTIONS.ME);
    return response.data;
  },

  // Get contributions for a specific member
  getMemberContributions: async (memberId) => {
    const response = await api.get(ENDPOINTS.CONTRIBUTIONS.BY_MEMBER(memberId));
    return response.data;
  },

  // Get contribution periods
  getPeriods: async () => {
    const response = await api.get(ENDPOINTS.CONTRIBUTIONS.PERIODS);
    return response.data;
  },

  // Record a contribution payment (with idempotency)
  recordPayment: async (paymentData, idempotencyKey) => {
    const response = await api.post(ENDPOINTS.CONTRIBUTIONS.PAYMENTS, paymentData, {
      headers: { 'Idempotency-Key': idempotencyKey }
    });
    return response.data;
  },

  // Run contribution expectations (admin only)
  runExpectations: async (year, month) => {
    const response = await api.post(ENDPOINTS.CONTRIBUTIONS.EXPECTATIONS_RUN, { year, month });
    return response.data;
  },
};