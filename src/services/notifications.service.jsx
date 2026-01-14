import api from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export const notificationsService = {
  // Send email
  sendEmail: async (emailData) => {
    try {
      const response = await api.post(API_ENDPOINTS.NOTIFICATIONS.EMAIL, emailData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Send SMS
  sendSMS: async (smsData) => {
    try {
      const response = await api.post(API_ENDPOINTS.NOTIFICATIONS.SMS, smsData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};