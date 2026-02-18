import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const statementsService = {
  getMyStatements: async () => {
    const response = await api.get(ENDPOINTS.STATEMENTS.ME);
    return response.data;
  },

  getMyStatementById: async (id) => {
    const response = await api.get(ENDPOINTS.STATEMENTS.ME_BY_ID(id));
    return response.data;
  },

  getTenantStatements: async () => {
    const response = await api.get(ENDPOINTS.STATEMENTS.TENANT_MONTHLY);
    return response.data;
  },

  getTenantStatementById: async (id) => {
    const response = await api.get(ENDPOINTS.STATEMENTS.TENANT_MONTHLY_BY_ID(id));
    return response.data;
  },

  generateTenantStatement: async (year, month) => {
    const response = await api.post(ENDPOINTS.STATEMENTS.TENANT_MONTHLY_RUN, { year, month });
    return response.data;
  },

  generateMemberStatements: async (year, month) => {
    const response = await api.post(ENDPOINTS.STATEMENTS.MEMBERS_RUN, { year, month });
    return response.data;
  },
};