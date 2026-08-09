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

/**
 * Get earnings summary
 */
export const getEarningsSummary = async () => {
  const response = await api.get('/provider/earnings/summary');
  return response.data.data;
};

/**
 * Get transaction history
 */
export const getTransactions = async (params: {
  page?: number;
  limit?: number;
  type?: string;
}) => {
  const response = await api.get('/provider/earnings/transactions', { params });
  return response.data.data;
};

/**
 * Get withdrawal requests
 */
export const getWithdrawalRequests = async (params: {
  page?: number;
  limit?: number;
  status?: string;
}) => {
  const response = await api.get('/provider/earnings/withdrawals', { params });
  return response.data.data;
};

/**
 * Request withdrawal
 */
export const requestWithdrawal = async (amount: number) => {
  const response = await api.post('/provider/earnings/withdraw', { amount });
  return response.data.data;
};

/**
 * Get bank account details
 */
export const getBankAccount = async () => {
  const response = await api.get('/provider/earnings/bank-account');
  return response.data.data;
};

/**
 * Update bank account details
 */
export const updateBankAccount = async (bankDetails: {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
}) => {
  const response = await api.put('/provider/earnings/bank-account', bankDetails);
  return response.data.data;
};

export const providerEarningsService = {
  getEarningsSummary,
  getTransactions,
  getWithdrawalRequests,
  requestWithdrawal,
  getBankAccount,
  updateBankAccount,
};
