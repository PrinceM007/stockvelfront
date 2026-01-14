import api from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

export const contributionsService = {
  // Get all contributions (alias for getAll)
  getContributions: async (params = {}) => {
    try {
      const response = await api.get(API_ENDPOINTS.CONTRIBUTIONS.BASE, { params });
      return response.data;
    } catch (error) {
      console.error('Get contributions error:', error);
      throw error.response?.data || error;
    }
  },

  // Alias for getContributions
  getAll: async (params = {}) => {
    return contributionsService.getContributions(params);
  },

  // Get contribution by ID
  getById: async (id) => {
    try {
      const response = await api.get(API_ENDPOINTS.CONTRIBUTIONS.BY_ID(id));
      return response.data;
    } catch (error) {
      console.error('Get contribution by ID error:', error);
      throw error.response?.data || error;
    }
  },

  // Create new contribution - fixed to handle the backend validation issue
  createContribution: async (contributionData) => {
    try {
      // Clean up the data before sending to backend
      const cleanedData = {
        memberId: contributionData.memberId,
        amount: contributionData.amount,
        date: contributionData.date,
        paymentMethod: contributionData.paymentMethod || 'cash',
        reference: contributionData.reference || `REF-${Date.now()}`,
        status: contributionData.status || 'completed',
        // Only include notes if it's not empty
        ...(contributionData.notes && contributionData.notes.trim() !== '' && { 
          notes: contributionData.notes 
        }),
        // Remove attachment field completely if null/undefined
        ...(contributionData.attachment && { attachment: contributionData.attachment }),
      };
      
      console.log('📤 Creating contribution with data:', cleanedData);
      
      const response = await api.post(API_ENDPOINTS.CONTRIBUTIONS.BASE, cleanedData);
      return response.data;
    } catch (error) {
      console.error('Create contribution error:', error);
      
      // Extract user-friendly error message
      let errorMessage = 'Failed to record contribution';
      
      if (error.response?.data) {
        // Check if it's the record validation error
        if (typeof error.response.data === 'string' && error.response.data.includes('Record type')) {
          errorMessage = 'Backend validation error. Please try without notes or contact administrator.';
        } else if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  },

  // Alias for createContribution
  create: async (contributionData) => {
    return contributionsService.createContribution(contributionData);
  },

  // Update contribution
  updateContribution: async (id, contributionData) => {
    try {
      const response = await api.put(API_ENDPOINTS.CONTRIBUTIONS.BY_ID(id), contributionData);
      return response.data;
    } catch (error) {
      console.error('Update contribution error:', error);
      throw error.response?.data || error;
    }
  },

  // Delete contribution
  deleteContribution: async (id) => {
    try {
      const response = await api.delete(API_ENDPOINTS.CONTRIBUTIONS.BY_ID(id));
      return response.data;
    } catch (error) {
      console.error('Delete contribution error:', error);
      throw error.response?.data || error;
    }
  },

  // Get contributions by member
  getByMember: async (memberId, params = {}) => {
    try {
      const response = await api.get(API_ENDPOINTS.MEMBERS.CONTRIBUTIONS(memberId), { params });
      return response.data;
    } catch (error) {
      console.error('Get contributions by member error:', error);
      throw error.response?.data || error;
    }
  },

  // Get contributions summary by member
  getSummaryByMember: async (memberId) => {
    try {
      const response = await api.get(API_ENDPOINTS.MEMBERS.CONTRIBUTIONS_SUMMARY(memberId));
      return response.data;
    } catch (error) {
      console.error('Get contributions summary error:', error);
      throw error.response?.data || error;
    }
  }
};