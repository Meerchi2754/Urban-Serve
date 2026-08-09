import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface EarningsSummary {
  totalEarnings: number;
  monthlyEarnings: number;
  availableBalance: number;
  pendingWithdrawals: number;
  totalWithdrawn: number;
  commissionRate: number;
  totalBookings: number;
}

export interface EarningsBreakdownItem {
  bookingId: number;
  serviceTitle: string;
  category: string;
  consumerName: string;
  date: string;
  totalAmount: number;
  platformFee: number;
  earnings: number;
}

export interface EarningsBreakdownResponse {
  breakdown: EarningsBreakdownItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface MonthlyEarnings {
  month: string;
  earnings: number;
}

export interface WithdrawalRequest {
  id: number;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';
  requestedAt: string;
  processedAt: string | null;
  notes: string | null;
}

export interface WithdrawalHistoryResponse {
  withdrawals: WithdrawalRequest[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BankAccountDetails {
  bankAccountNumber: string;
  bankIfscCode: string;
  bankAccountHolderName: string;
  bankName: string;
}

class EarningsService {
  /**
   * Get earnings summary
   */
  async getSummary(): Promise<EarningsSummary> {
    const response = await api.get('/earnings/summary');
    return response.data.data;
  }

  /**
   * Get earnings breakdown
   */
  async getBreakdown(page: number = 1, limit: number = 10): Promise<EarningsBreakdownResponse> {
    const response = await api.get('/earnings/breakdown', {
      params: { page, limit },
    });
    return response.data.data;
  }

  /**
   * Get monthly earnings for chart
   */
  async getMonthlyEarnings(): Promise<MonthlyEarnings[]> {
    const response = await api.get('/earnings/monthly');
    return response.data.data;
  }

  /**
   * Request withdrawal
   */
  async requestWithdrawal(amount: number): Promise<WithdrawalRequest> {
    const response = await api.post('/earnings/withdraw', { amount });
    return response.data.data;
  }

  /**
   * Get withdrawal history
   */
  async getWithdrawalHistory(page: number = 1, limit: number = 10): Promise<WithdrawalHistoryResponse> {
    const response = await api.get('/earnings/withdrawals', {
      params: { page, limit },
    });
    return response.data.data;
  }

  /**
   * Update bank account
   */
  async updateBankAccount(bankDetails: BankAccountDetails): Promise<void> {
    await api.patch('/earnings/bank-account', bankDetails);
  }
}

export const earningsService = new EarningsService();
