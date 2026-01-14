// services/members.service.js
import api from '../api/axios';

export const membersService = {
  // Get all members
  getMembers: async (params = {}) => {
    try {
      const { page = 1, pageSize = 20, search = '', status, sortBy } = params;
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });
      
      if (search) queryParams.append('search', search);
      if (status && status !== 'all') queryParams.append('isActive', status === 'active');
      if (sortBy) {
        const [field, order] = sortBy.split('_');
        queryParams.append('sortField', field);
        queryParams.append('sortOrder', order || 'asc');
      }
      
      console.log('📤 Fetching members from:', `/api/Members?${queryParams.toString()}`);
      
      const response = await api.get(`/api/Members?${queryParams.toString()}`);
      
      console.log('📥 Members API response:', {
        count: response.data?.length || 0,
        data: response.data
      });
      
      // Assuming response is array of members
      return {
        items: response.data || [],
        totalCount: response.data?.length || 0,
        page: page,
        pageSize: pageSize,
        totalPages: Math.ceil((response.data?.length || 0) / pageSize)
      };
      
    } catch (error) {
      console.error('❌ Error fetching members:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });
      
      if (error.response?.status === 404 || error.response?.status === 401) {
        return {
          items: [],
          totalCount: 0,
          page: 1,
          pageSize: 20,
          totalPages: 0
        };
      }
      
      throw error;
    }
  },

  // Register user (using your AUTH.REGISTER endpoint)
  registerUser: async (memberData) => {
    try {
      console.log('📤 Registering user...', memberData);
      
      const userData = {
        username: memberData.username,
        password: memberData.password,
        firstName: memberData.firstName,
        lastName: memberData.lastName,
        email: memberData.email,
        phoneNumber: memberData.phone,
        role: memberData.role || 'Member',
        groupId: memberData.groupId || 'default-group'
      };
      
      console.log('📤 Auth registration data:', userData);
      
      const response = await api.post('/api/Auth/register', userData);
      console.log('✅ User registration successful:', response.data);
      
      return {
        ...response.data,
        memberData: userData
      };
      
    } catch (error) {
      console.error('❌ User registration failed:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });
      
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message || 
                          error.response?.data?.title || 
                          error.message || 
                          'Registration failed';
      
      const enhancedError = new Error(errorMessage);
      enhancedError.details = error.response?.data;
      enhancedError.status = error.response?.status;
      
      throw enhancedError;
    }
  },

  // Create member profile
  createMemberProfile: async (memberData, authToken = null) => {
    try {
      console.log('📤 Creating member profile...', memberData);
      
      const memberProfile = {
        firstName: memberData.firstName,
        lastName: memberData.lastName,
        email: memberData.email,
        phone: memberData.phone || '',
        username: memberData.username,
        groupId: memberData.groupId || 'default-group',
        role: memberData.role || 'Member',
        isActive: memberData.isActive !== false,
        notes: memberData.notes || '',
        joinDate: new Date().toISOString()
      };
      
      console.log('📤 Member profile data:', memberProfile);
      
      // If we have a token from registration, use it
      const config = authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : {};
      
      const response = await api.post('/api/Members', memberProfile, config);
      console.log('✅ Member profile created:', response.data);
      
      return response.data;
      
    } catch (error) {
      console.error('❌ Member profile creation failed:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });
      
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message || 
                          error.message || 
                          'Member profile creation failed';
      
      const enhancedError = new Error(errorMessage);
      enhancedError.details = error.response?.data;
      
      throw enhancedError;
    }
  },

  // Combined registration
  createMember: async (memberData) => {
    try {
      console.log('🚀 Starting complete member registration...', memberData);
      
      // Try both approaches in sequence
      
      // Approach 1: Try direct member creation first
      try {
        console.log('🔄 Approach 1: Creating member directly...');
        const memberResult = await membersService.createMemberProfile(memberData);
        console.log('✅ Direct member creation successful');
        return {
          success: true,
          data: memberResult,
          method: 'direct',
          timestamp: new Date().toISOString()
        };
      } catch (directError) {
        console.log('⚠️ Direct member creation failed, trying user registration...', directError.message);
        
        // Approach 2: Try user registration
        try {
          console.log('🔄 Approach 2: Registering user via Auth...');
          const authResult = await membersService.registerUser(memberData);
          
          // Try to create member profile with auth token if available
          let memberProfileResult = null;
          try {
            if (authResult.token) {
              memberProfileResult = await membersService.createMemberProfile(
                memberData, 
                authResult.token
              );
            }
          } catch (profileError) {
            console.warn('⚠️ Member profile creation failed:', profileError.message);
          }
          
          return {
            success: true,
            data: {
              ...authResult,
              memberProfile: memberProfileResult
            },
            method: 'auth-then-member',
            timestamp: new Date().toISOString()
          };
          
        } catch (authError) {
          console.error('❌ Both approaches failed:', authError.message);
          throw authError;
        }
      }
      
    } catch (error) {
      console.error('❌ Complete registration failed:', error);
      
      // Return error but allow saving locally
      const enhancedError = new Error(error.message || 'Registration failed');
      enhancedError.userMessage = error.details?.message || error.message;
      enhancedError.details = error.details;
      
      throw enhancedError;
    }
  },

  // Update member
  updateMember: async (id, data) => {
    try {
      console.log(`📤 Updating member ${id}...`, data);
      const response = await api.put(`/api/Members/${id}`, data);
      console.log(`✅ Member ${id} updated:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`❌ Error updating member ${id}:`, error);
      throw error;
    }
  },

  // Delete member
  deleteMember: async (id) => {
    try {
      console.log(`📤 Deleting member ${id}...`);
      await api.delete(`/api/Members/${id}`);
      console.log(`✅ Member ${id} deleted`);
      return true;
    } catch (error) {
      console.error(`❌ Error deleting member ${id}:`, error);
      throw error;
    }
  },

  // Get single member
  getMember: async (id) => {
    try {
      console.log(`📤 Fetching member ${id}...`);
      const response = await api.get(`/api/Members/${id}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error fetching member ${id}:`, error);
      throw error;
    }
  },

  // Get member contributions
  getMemberContributions: async (memberId) => {
    try {
      console.log(`📤 Fetching contributions for member ${memberId}...`);
      const response = await api.get(`/api/Members/${memberId}/contributions`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error fetching contributions:`, error);
      return [];
    }
  },

  // Get contributions summary
  getContributionsSummary: async (memberId) => {
    try {
      console.log(`📤 Fetching contributions summary for member ${memberId}...`);
      const response = await api.get(`/api/Members/${memberId}/contributions/summary`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error fetching summary:`, error);
      return null;
    }
  },

  // Get member bank accounts
  getMemberBankAccounts: async (memberId) => {
    try {
      console.log(`📤 Fetching bank accounts for member ${memberId}...`);
      const response = await api.get(`/api/BankAccounts/member/${memberId}`);
      return response.data || [];
    } catch (error) {
      console.error(`❌ Error fetching bank accounts:`, error);
      return [];
    }
  },

  // Get member invoices
  getMemberInvoices: async (memberId) => {
    try {
      console.log(`📤 Fetching invoices for member ${memberId}...`);
      const response = await api.get(`/api/Invoices/member/${memberId}`);
      return response.data || [];
    } catch (error) {
      console.error(`❌ Error fetching invoices:`, error);
      return [];
    }
  },
};