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

export interface LoyaltyWallet {
  id: number;
  pointsBalance: number;
  discountValue: number;
  createdAt: string;
  updatedAt: string;
}

export interface LoyaltyTransaction {
  id: number;
  points: number;
  type: 'EARN' | 'REDEEM';
  description: string;
  createdAt: string;
  booking: {
    id: number;
    serviceTitle: string;
    totalAmount: number;
  } | null;
}

export interface TransactionHistoryResponse {
  transactions: LoyaltyTransaction[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

class LoyaltyService {
  /**
   * Get loyalty wallet balance
   */
  async getWallet(): Promise<LoyaltyWallet> {
    const response = await api.get('/loyalty/wallet');
    return response.data.data;
  }

  /**
   * Get transaction history
   */
  async getTransactions(page: number = 1, limit: number = 10): Promise<TransactionHistoryResponse> {
    const response = await api.get('/loyalty/transactions', {
      params: { page, limit },
    });
    return response.data.data;
  }
}

export const loyaltyService = new LoyaltyService();
