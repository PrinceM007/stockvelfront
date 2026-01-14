import api from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export const subscriptionsService = {
  // Create subscription
  createSubscription: async (subscriptionData) => {
    try {
      const response = await api.post(API_ENDPOINTS.SUBSCRIPTIONS.BASE, subscriptionData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get subscription by member
  getSubscriptionByMember: async (memberId) => {
    try {
      const response = await api.get(API_ENDPOINTS.SUBSCRIPTIONS.BY_MEMBER(memberId));
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};