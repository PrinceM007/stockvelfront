// Base API URL is handled by axios instance
export const ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    PASSWORD_RESET_REQUEST: '/auth/password-reset/request',
    PASSWORD_RESET_VERIFY: '/auth/password-reset/verify',
    TWO_FA_INITIATE: '/auth/2fa/initiate',
    TWO_FA_VERIFY: '/auth/2fa/verify',
    PLATFORM_ADMIN_LOGIN: '/auth/platform-admin/login',
  },

  // Members endpoints
  MEMBERS: {
    BASE: '/members',
    ME: '/members/me',
    SUMMARY: '/members/me/summary',
    BY_ID: (id) => `/members/${id}`,
  },

  // Contributions endpoints
  CONTRIBUTIONS: {
    BASE: '/contributions',
    ME: '/contributions/me',
    PERIODS: '/contributions/periods',
    EXPECTATIONS_RUN: '/contributions/expectations/run',
    PAYMENTS: '/contributions/payments',
    BY_MEMBER: (memberId) => `/contributions?memberId=${memberId}`,
  },

  // Loans endpoints
  LOANS: {
    BASE: '/loans',
    ME: '/loans/me',
    APPROVE: (id) => `/loans/${id}/approve`,
    DISBURSE: (id) => `/loans/${id}/disburse`,
    REPAYMENTS: (id) => `/loans/${id}/repayments`,
    INTEREST_POST: '/loans/interest/post',
    BY_ID: (id) => `/loans/${id}`,
  },

  // Fees endpoints
  FEES: {
    RULES: '/fees/rules',
    ME: '/fees/me',
    PAYMENTS: '/fees/payments',
  },

  // Penalties endpoints
  PENALTIES: {
    RUN: '/penalties/run',
  },

  // Distributions/Benefits endpoints
  BENEFITS: {
    ME: '/benefits/me',
  },
  DISTRIBUTIONS: {
    BASE: '/distributions',
    ALLOCATE: (id) => `/distributions/${id}/allocate`,
    COLLECT: (id) => `/distributions/${id}/collect`,
  },

  // Ledger endpoints
  LEDGER: {
    BASE: '/ledger',
    ME: '/ledger/me',
  },

  // Statements endpoints
  STATEMENTS: {
    TENANT_MONTHLY_RUN: '/statements/tenant/monthly/run',
    TENANT_MONTHLY: '/statements/tenant/monthly',
    TENANT_MONTHLY_BY_ID: (id) => `/statements/tenant/monthly/${id}`,
    MEMBERS_RUN: '/statements/members/run',
    ME: '/statements/me',
    ME_BY_ID: (id) => `/statements/me/${id}`,
  },

  // Tenant endpoints
  TENANT: {
    BASE: '/tenant',
    USERS: '/tenant/users',
    USER_BY_ID: (id) => `/tenant/users/${id}`,
    USER_SUSPEND: (id) => `/tenant/users/${id}/suspend`,
    USER_RESTORE: (id) => `/tenant/users/${id}/restore`,
  },

  // Platform endpoints
  PLATFORM: {
    REGISTER: '/platform/register',
    HEALTH: '/platform/health',
    NOTIFICATIONS_SETTINGS: '/platform/notifications/settings',
    NOTIFICATIONS_TEST: '/platform/notifications/test',
    NOTIFICATIONS_TEST_SMTP: '/platform/notifications/test-smtp',
    NOTIFICATIONS_TEST_SMPP: '/platform/notifications/test-smpp',
  },

  // Platform Admin endpoints
  PLATFORM_ADMIN: {
    ME: '/platform-admin/me',
    ADMINS: '/platform-admin/admins',
    ADMIN_BY_ID: (id) => `/platform-admin/admins/${id}`,
    ADMIN_SUSPEND: (id) => `/platform-admin/admins/${id}/suspend`,
    ADMIN_RESTORE: (id) => `/platform-admin/admins/${id}/restore`,
    TENANTS: '/platform-admin/tenants',
    TENANT_BY_ID: (id) => `/platform-admin/tenants/${id}`,
    TENANT_SUSPEND: (id) => `/platform-admin/tenants/${id}/suspend`,
    TENANT_ACTIVATE: (id) => `/platform-admin/tenants/${id}/activate`,
    TENANT_USERS: (tenantId) => `/platform-admin/tenants/${tenantId}/users`,
    TENANT_USER_BY_ID: (tenantId, userId) => `/platform-admin/tenants/${tenantId}/users/${userId}`,
    TENANT_USER_SUSPEND: (tenantId, userId) => `/platform-admin/tenants/${tenantId}/users/${userId}/suspend`,
    TENANT_USER_RESTORE: (tenantId, userId) => `/platform-admin/tenants/${tenantId}/users/${userId}/restore`,
    TENANT_USER_RESET_PASSWORD: (tenantId, userId) => `/platform-admin/tenants/${tenantId}/users/${userId}/reset-password`,
    TENANT_RECOVER: (tenantId) => `/platform-admin/tenants/${tenantId}/recover`,
  },
};