import api from '../api/axios';
import { contributionsService } from './contributions.service';
import { invoicesService } from './invoices.service';

export const financeService = {
  // Get cash flow data
  getCashFlowData: async (startDate, endDate) => {
    try {
      // You'll need to implement this based on your business logic
      const contributions = await contributionsService.getContributions();
      const cashIn = contributions.reduce((sum, c) => sum + c.amount, 0);
      
      // Mock data for cash out (expenses)
      const cashOut = cashIn * 0.3; // 30% expenses
      
      return {
        cashIn,
        cashOut,
        netCashFlow: cashIn - cashOut,
        periods: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        cashInData: [5000, 7000, 8000, 9000, 8500, 9500],
        cashOutData: [2000, 2500, 3000, 2800, 3200, 3500]
      };
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Reconcile accounts
  reconcileAccounts: async (memberId, period) => {
    try {
      // Implementation depends on your reconciliation logic
      const invoices = await invoicesService.getInvoicesByMember(memberId);
      const totalInvoiced = invoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
      const totalPaid = invoices.reduce((sum, invoice) => sum + (invoice.totalAmount - invoice.balance), 0);
      
      return {
        memberId,
        period,
        totalInvoiced,
        totalPaid,
        outstanding: totalInvoiced - totalPaid,
        status: totalInvoiced === totalPaid ? 'Reconciled' : 'Pending'
      };
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};