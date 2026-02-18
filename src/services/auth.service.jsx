import apiClient from '../api/axios';

class AuthService {

// Register new tenant (stokvel)
async register(registrationData) {
  try {
    console.log('📤 Registering new stokvel:', registrationData.tenantName);
    
    // Map string values to integers based on API enums
    const cycleMap = {
      'Monthly': 1,
      'Weekly': 2,
      'BiWeekly': 3
    };
    
    const chargeTimingMap = {
      'Upfront': 1,
      'Arrears': 2
    };
    
    const accrualMethodMap = {
      'Simple': 1,
      'Compound': 2
    };
    
    // Format the data exactly as your API expects
    const payload = {
      tenantName: registrationData.tenantName,
      tenantDescription: registrationData.tenantDescription || '',
      adminUsername: registrationData.adminUsername,
      adminPassword: registrationData.adminPassword,
      adminFirstName: registrationData.adminFirstName,
      adminLastName: registrationData.adminLastName,
      adminEmail: registrationData.adminEmail,
      adminPhone: registrationData.adminPhone || '',
      contributionRule: {
        amount: Number(registrationData.contributionRule.amount),
        dueDayOfMonth: Number(registrationData.contributionRule.dueDayOfMonth),
        cycle: cycleMap[registrationData.contributionRule.cycle] || 1,
      },
      adminFeeRule: {
        percentage: Number(registrationData.adminFeeRule.percentage),
        fixedAmount: Number(registrationData.adminFeeRule.fixedAmount),
        chargeTiming: chargeTimingMap[registrationData.adminFeeRule.chargeTiming] || 2,
        isActive: registrationData.adminFeeRule.isActive,
      },
      loanRule: {
        monthlyInterestRate: Number(registrationData.loanRule.monthlyInterestRate),
        accrualMethod: accrualMethodMap[registrationData.loanRule.accrualMethod] || 1,
        disallowNewLoanIfOutstanding: registrationData.loanRule.disallowNewLoanIfOutstanding,
        disallowIfDelinquent: registrationData.loanRule.disallowIfDelinquent,
      },
      penaltyRule: {
        fixedAmount: Number(registrationData.penaltyRule.fixedAmount),
        percentage: Number(registrationData.penaltyRule.percentage),
        graceDays: Number(registrationData.penaltyRule.graceDays),
        isActive: registrationData.penaltyRule.isActive,
      },
      distributionSetting: {
        defaultDescription: registrationData.distributionSetting.defaultDescription,
        defaultBenefitAmount: Number(registrationData.distributionSetting.defaultBenefitAmount),
      },
    };
    
    console.log('📦 Final payload:', JSON.stringify(payload, null, 2));
    
    // Make the API call with full error handling
    const response = await apiClient.post('/platform/register', payload);
    
    console.log('✅ Registration successful:', response.data);
    return response.data;
    
  } catch (error) {
    console.error('🔴 Registration error details:');
    
    if (error.response) {
      // The server responded with a status code outside of 2xx
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', error.response.data);
      
      // Extract error message
      const errorData = error.response.data;
      let errorMessage = 'Registration failed';
      
      if (errorData.errors) {
        // ASP.NET Core ModelState errors
        errorMessage = Object.entries(errorData.errors)
          .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
          .join('\n');
      } else if (errorData.detail) {
        errorMessage = errorData.detail;
      } else if (errorData.message) {
        errorMessage = errorData.message;
      } else if (errorData.title) {
        errorMessage = errorData.title;
      } else {
        errorMessage = JSON.stringify(errorData);
      }
      
      throw new Error(errorMessage);
      
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received:', error.request);
      throw new Error('No response from server. Please check if the backend is running.');
      
    } else {
      // Something happened in setting up the request
      console.error('Error:', error.message);
      throw new Error(error.message);
    }
  }
}
  // Login user
  async login(credentials) {
    try {
      console.log('📤 Attempting login for:', credentials.username);
      
      const response = await apiClient.post('/auth/login', {
        username: credentials.username,
        password: credentials.password,
      });
      
      console.log('✅ Login response:', response.data);
      
      // Handle 2FA requirement
      if (response.data.requiresTwoFactor) {
        return {
          requiresTwoFactor: true,
          message: response.data.message,
        };
      }
      
      // Handle successful login with tokens
      if (response.data.auth) {
        const { token, refreshToken, expiresAtUtc } = response.data.auth;
        
        localStorage.setItem('access_token', token);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('token_expiry', expiresAtUtc);
        
        // Fetch user info
        try {
          const userResponse = await apiClient.get('/auth/me');
          const userData = userResponse.data;
          
          const userInfo = {
            id: userData.id,
            username: userData.username,
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            roles: userData.roles,
            tenantId: userData.tenantId,
          };
          
          localStorage.setItem('user', JSON.stringify(userInfo));
        } catch (userError) {
          console.warn('Could not fetch user details:', userError);
          // Store basic user info
          const userInfo = {
            username: credentials.username,
            roles: ['User'],
          };
          localStorage.setItem('user', JSON.stringify(userInfo));
        }
        
        return {
          success: true,
          tokens: response.data.auth,
        };
      }
      
      return response.data;
      
    } catch (error) {
      console.error('🔴 Login error:', error);
      
      if (error.response) {
        if (error.response.status === 401) {
          throw new Error('Invalid username or password.');
        } else if (error.response.status === 400) {
          throw new Error(error.response.data.detail || 'Invalid request.');
        }
      } else if (error.code === 'ERR_NETWORK') {
        throw new Error('Cannot connect to server. Please check if backend is running at http://localhost:5024');
      }
      
      throw error;
    }
  }

  // Initiate 2FA
  async initiate2FA(credentials) {
    try {
      const response = await apiClient.post('/auth/2fa/initiate', {
        username: credentials.username,
        password: credentials.password,
      });
      
      return response.data;
    } catch (error) {
      console.error('2FA initiation error:', error);
      throw error;
    }
  }

  // Verify 2FA
  async verify2FA(tempToken, verificationData) {
    try {
      const response = await apiClient.post(`/auth/2fa/verify?tempToken=${tempToken}`, {
        username: verificationData.username,
        code: verificationData.code,
      });
      
      if (response.data) {
        localStorage.setItem('access_token', response.data.token);
        localStorage.setItem('refresh_token', response.data.refreshToken);
        localStorage.setItem('token_expiry', response.data.expiresAtUtc);
        
        return {
          success: true,
          tokens: response.data,
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('2FA verification error:', error);
      throw error;
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('access_token');
    const expiry = localStorage.getItem('token_expiry');
    
    if (!token || !expiry) {
      return false;
    }
    
    const expiryDate = new Date(expiry);
    const now = new Date();
    
    return expiryDate > now;
  }

  // Get current user
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  // Logout
  async logout() {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('token_expiry');
      localStorage.removeItem('user');
    }
  }
}

const authServiceInstance = new AuthService();
export default authServiceInstance;