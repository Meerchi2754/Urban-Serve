import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Wallet,
  Download,
  CreditCard,
  Loader2,
  Plus,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  X,
  Building2,
  IndianRupee,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { earningsService, type EarningsSummary, type EarningsBreakdownItem, type MonthlyEarnings, type WithdrawalRequest } from '../../services/earnings.service';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const ProviderEarningsPage: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<EarningsSummary | null>(null);
  const [breakdown, setBreakdown] = useState<EarningsBreakdownItem[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyEarnings[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [bankDetails, setBankDetails] = useState({
    bankAccountNumber: '',
    bankIfscCode: '',
    bankAccountHolderName: '',
    bankName: '',
  });

  useEffect(() => {
    fetchData();
  }, [page]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [summaryData, breakdownData, monthlyChartData, withdrawalData] = await Promise.all([
        earningsService.getSummary(),
        earningsService.getBreakdown(page, 10),
        earningsService.getMonthlyEarnings(),
        earningsService.getWithdrawalHistory(1, 5),
      ]);
      setSummary(summaryData);
      setBreakdown(breakdownData.breakdown);
      setTotalPages(breakdownData.pagination.totalPages);
      setMonthlyData(monthlyChartData);
      setWithdrawals(withdrawalData.withdrawals);
    } catch (error: any) {
      console.error('Failed to fetch earnings data:', error);
      toast.error('Failed to load earnings data');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawalRequest = async () => {
    const amount = parseFloat(withdrawalAmount);
    
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (amount > (summary?.availableBalance || 0)) {
      toast.error('Insufficient balance');
      return;
    }

    if (amount < 500) {
      toast.error('Minimum withdrawal amount is ₹500');
      return;
    }

    try {
      setIsProcessing(true);
      await earningsService.requestWithdrawal(amount);
      toast.success('Withdrawal request submitted successfully!');
      setShowWithdrawalModal(false);
      setWithdrawalAmount('');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to request withdrawal');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBankAccountUpdate = async () => {
    if (!bankDetails.bankAccountNumber || !bankDetails.bankIfscCode || !bankDetails.bankAccountHolderName || !bankDetails.bankName) {
      toast.error('Please fill all bank details');
      return;
    }

    try {
      setIsProcessing(true);
      await earningsService.updateBankAccount(bankDetails);
      toast.success('Bank account updated successfully!');
      setShowBankModal(false);
      setBankDetails({
        bankAccountNumber: '',
        bankIfscCode: '',
        bankAccountHolderName: '',
        bankName: '',
      });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update bank account');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500',
      APPROVED: 'bg-blue-500/10 border-blue-500/30 text-blue-500',
      PROCESSING: 'bg-purple-500/10 border-purple-500/30 text-purple-500',
      COMPLETED: 'bg-green-500/10 border-green-500/30 text-green-500',
      REJECTED: 'bg-red-500/10 border-red-500/30 text-red-500',
    };
    return styles[status] || 'bg-gray-500/10 border-gray-500/30 text-gray-500';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
      case 'PROCESSING':
        return <Clock className="w-4 h-4" />;
      case 'APPROVED':
      case 'COMPLETED':
        return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED':
        return <XCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Earnings Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">Track your earnings and manage withdrawals</p>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <Wallet className="w-8 h-8 text-gray-900 dark:text-white" />
            </div>
            <p className="text-gray-900 dark:text-white/80 text-sm mb-1">Available Balance</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ₹{(summary?.availableBalance || 0).toLocaleString('en-IN')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <IndianRupee  className="w-8 h-8 text-green-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Total Earnings</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ₹{(summary?.totalEarnings || 0).toLocaleString('en-IN')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-8 h-8 text-blue-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">This Month</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ₹{(summary?.monthlyEarnings || 0).toLocaleString('en-IN')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-8 h-8 text-yellow-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Pending Withdrawals</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              ₹{(summary?.pendingWithdrawals || 0).toLocaleString('en-IN')}
            </p>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setShowWithdrawalModal(true)}
            disabled={(summary?.availableBalance || 0) < 500}
            className="flex items-center gap-2 px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            Request Withdrawal
          </button>
          <button
            onClick={() => setShowBankModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] hover:border-[#FF6A3D] text-gray-900 dark:text-white font-medium rounded-lg transition-colors"
          >
            <Building2 className="w-5 h-5" />
            Bank Account
          </button>
        </div>

        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-8"
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Revenue Trend (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#2A2D3A' : '#E5E7EB'} />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#151821' : '#FFFFFF',
                  border: `1px solid ${theme === 'dark' ? '#2A2D3A' : '#E5E7EB'}`,
                  borderRadius: '8px',
                }}
                labelStyle={{ color: theme === 'dark' ? '#F5F5F7' : '#111827' }}
              />
              <Line
                type="monotone"
                dataKey="earnings"
                stroke="#FF6A3D"
                strokeWidth={3}
                dot={{ fill: '#FF6A3D', r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Earnings Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-8"
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Earnings Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-[#2A2D3A]">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Service</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Consumer</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Date</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Amount</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Fee ({summary?.commissionRate}%)</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Earnings</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((item) => (
                  <tr key={item.bookingId} className="border-b border-gray-200 dark:border-[#2A2D3A]/50 hover:bg-gray-50 dark:hover:bg-[#1E2029] transition-colors group">
                    <td className="py-4 px-4">
                      <p className="text-gray-900 dark:text-white text-sm font-medium">{item.serviceTitle}</p>
                      <p className="text-xs text-gray-500">{item.category}</p>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-300">{item.consumerName}</td>
                    <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                      {new Date(item.date).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-4 px-4 text-right text-sm text-gray-900 dark:text-white">₹{item.totalAmount}</td>
                    <td className="py-4 px-4 text-right text-sm text-red-400">-₹{item.platformFee}</td>
                    <td className="py-4 px-4 text-right text-sm font-bold text-green-400">₹{item.earnings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-[#2A2D3A]">
              <p className="text-sm text-gray-500 dark:text-gray-400">Page {page} of {totalPages}</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* Withdrawal History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Recent Withdrawals</h3>
          {withdrawals.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">No withdrawal requests yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {withdrawals.map((withdrawal) => (
                <div
                  key={withdrawal.id}
                  className="flex items-center justify-between p-4 bg-gray-100 dark:bg-[#1E2029] rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white dark:bg-[#151821] flex items-center justify-center">
                      {getStatusIcon(withdrawal.status)}
                    </div>
                    <div>
                      <p className="text-gray-900 dark:text-white font-medium">Withdrawal #{withdrawal.id}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(withdrawal.requestedAt).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">₹{withdrawal.amount.toLocaleString('en-IN')}</p>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(withdrawal.status)}`}
                    >
                      {withdrawal.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Withdrawal Modal */}
      <AnimatePresence>
        {showWithdrawalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setShowWithdrawalModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl p-8 max-w-md w-full"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Request Withdrawal</h3>
                <button
                  onClick={() => setShowWithdrawalModal(false)}
                  className="p-2 hover:bg-gray-100 dark:bg-[#1E2029] rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              <div className="mb-6">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Available Balance</p>
                <p className="text-3xl font-bold text-green-400">
                  ₹{(summary?.availableBalance || 0).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Withdrawal Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">₹</span>
                  <input
                    type="number"
                    value={withdrawalAmount}
                    onChange={(e) => setWithdrawalAmount(e.target.value)}
                    placeholder="Enter amount"
                    min="500"
                    max={summary?.availableBalance || 0}
                    className="w-full pl-8 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Minimum: ₹500 | Maximum: ₹{(summary?.availableBalance || 0).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowWithdrawalModal(false);
                    setWithdrawalAmount('');
                  }}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-gray-200 dark:hover:bg-[#252834] text-gray-900 dark:text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleWithdrawalRequest}
                  disabled={isProcessing || !withdrawalAmount}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Submit Request'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bank Account Modal */}
      <AnimatePresence>
        {showBankModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setShowBankModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Bank Account Setup</h3>
                <button
                  onClick={() => setShowBankModal(false)}
                  className="p-2 hover:bg-gray-100 dark:bg-[#1E2029] rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    value={bankDetails.bankAccountHolderName}
                    onChange={(e) => setBankDetails({ ...bankDetails, bankAccountHolderName: e.target.value })}
                    placeholder="Enter account holder name"
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={bankDetails.bankAccountNumber}
                    onChange={(e) => setBankDetails({ ...bankDetails, bankAccountNumber: e.target.value })}
                    placeholder="Enter account number"
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    IFSC Code
                  </label>
                  <input
                    type="text"
                    value={bankDetails.bankIfscCode}
                    onChange={(e) => setBankDetails({ ...bankDetails, bankIfscCode: e.target.value.toUpperCase() })}
                    placeholder="Enter IFSC code"
                    maxLength={11}
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={bankDetails.bankName}
                    onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                    placeholder="Enter bank name"
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowBankModal(false);
                    setBankDetails({
                      bankAccountNumber: '',
                      bankIfscCode: '',
                      bankAccountHolderName: '',
                      bankName: '',
                    });
                  }}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-gray-200 dark:hover:bg-[#252834] text-gray-900 dark:text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBankAccountUpdate}
                  disabled={isProcessing}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Bank Account'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProviderEarningsPage;
