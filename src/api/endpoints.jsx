export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/api/Auth/login',
    REGISTER: '/api/Auth/register',
  },

  // Members
  MEMBERS: {
    BASE: '/api/Members',
    BY_ID: (id) => `/api/Members/${id}`,
    CONTRIBUTIONS: (id) => `/api/Members/${id}/contributions`,
    CONTRIBUTIONS_SUMMARY: (id) => `/api/Members/${id}/contributions/summary`,
  },

  // Contributions
  CONTRIBUTIONS: {
    BASE: '/api/Contributions',
    BY_ID: (id) => `/api/Contributions/${id}`,
  },

  // Bank Accounts
  BANK_ACCOUNTS: {
    BASE: '/api/BankAccounts',
    BY_MEMBER: (memberId) => `/api/BankAccounts/member/${memberId}`,
  },

  // Chat
  CHAT: {
    BASE: '/api/ChatMessages',
    BY_ID: (id) => `/api/ChatMessages/${id}`,
  },

  // Invoices
  INVOICES: {
    BASE: '/api/Invoices',
    BY_MEMBER: (memberId) => `/api/Invoices/member/${memberId}`,
    BY_ID: (id) => `/api/Invoices/${id}`,
    PAYMENTS: (id) => `/api/Invoices/${id}/payments`,
  },

  // Loans
  LOANS: {
    BASE: '/api/Loans',
    SCHEDULE: (loanId) => `/api/Loans/${loanId}/schedule`,
  },

  // Notifications
  NOTIFICATIONS: {
    EMAIL: '/api/Notifications/email',
    SMS: '/api/Notifications/sms',
  },

  // Statements
  STATEMENTS: {
    GENERATE: '/api/Statements/generate',
    BY_MEMBER: (memberId) => `/api/Statements/member/${memberId}`,
  },

  // Subscriptions
  SUBSCRIPTIONS: {
    BASE: '/api/Subscriptions',
    BY_MEMBER: (memberId) => `/api/Subscriptions/by-member/${memberId}`,
  },

  // Webhooks
  WEBHOOKS: {
    GOOGLE_PLAY: '/api/webhooks/google-play',
  },
};