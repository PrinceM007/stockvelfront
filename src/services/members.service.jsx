import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const membersService = {
  getCurrentMember: async () => {
    const response = await api.get(ENDPOINTS.MEMBERS.ME);
    return response.data;
  },

  getCurrentMemberSummary: async () => {
    const response = await api.get(ENDPOINTS.MEMBERS.SUMMARY);
    return response.data;
  },

  getAllMembers: async (pageSize = 20, pageToken = '') => {
    const response = await api.get(ENDPOINTS.MEMBERS.BASE, {
      params: { pageSize, pageToken }
    });
    return response.data;
  },

  getMemberById: async (memberId) => {
    const response = await api.get(ENDPOINTS.MEMBERS.BY_ID(memberId));
    return response.data;
  },
};