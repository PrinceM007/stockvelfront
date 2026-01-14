import api from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export const statementsService = {
  // Generate statement
  generateStatement: async (params) => {
    try {
      const response = await api.post(API_ENDPOINTS.STATEMENTS.GENERATE, null, {
        params
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get statements by member
  getStatementsByMember: async (memberId) => {
    try {
      const response = await api.get(API_ENDPOINTS.STATEMENTS.BY_MEMBER(memberId));
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};