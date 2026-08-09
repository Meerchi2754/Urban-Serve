import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Gift,
  Star,
  ShoppingBag,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Info,
} from 'lucide-react';
import { loyaltyService, type LoyaltyWallet, type LoyaltyTransaction } from '../services/loyalty.service';
import toast from 'react-hot-toast';

const LoyaltyWalletPage: React.FC = () => {
  const [wallet, setWallet] = useState<LoyaltyWallet | null>(null);
  const [transactions, setTransactions] = useState<LoyaltyTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  useEffect(() => {
    fetchWallet();
    fetchTransactions(1);
  }, []);

  const fetchWallet = async () => {
    try {
      setLoading(true);
      const data = await loyaltyService.getWallet();
      setWallet(data);
    } catch (error: any) {
      console.error('Failed to fetch wallet:', error);
      toast.error('Failed to load loyalty wallet');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async (page: number) => {
    try {
      setLoadingTransactions(true);
      const data = await loyaltyService.getTransactions(page, limit);
      setTransactions(data.transactions);
      setCurrentPage(data.pagination.page);
      setTotalPages(data.pagination.totalPages);
    } catch (error: any) {
      console.error('Failed to fetch transactions:', error);
      toast.error('Failed to load transaction history');
    } finally {
      setLoadingTransactions(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      fetchTransactions(page);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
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
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Loyalty Wallet</h1>
          <p className="text-gray-500 dark:text-gray-400">Earn points with every booking and save on future services</p>
        </motion.div>

        {/* Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] rounded-2xl p-8 mb-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <Wallet className="w-6 h-6 text-gray-900 dark:text-white" />
              </div>
              <div>
                <p className="text-gray-900 dark:text-white/80 text-sm">Available Points</p>
                <h2 className="text-4xl font-bold text-gray-900 dark:text-white">{wallet?.pointsBalance || 0}</h2>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/10 rounded-lg px-4 py-3 backdrop-blur-sm">
              <Gift className="w-5 h-5 text-gray-900 dark:text-white" />
              <span className="text-gray-900 dark:text-white text-sm">
                Equivalent to <span className="font-bold">₹{wallet?.discountValue || 0}</span> discount
              </span>
            </div>
          </div>
        </motion.div>

        {/* How it Works Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* How to Earn */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">How to Earn Points</h3>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Star className="w-5 h-5 text-[#FF6A3D] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">Complete Bookings</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Earn 1 point for every ₹100 spent</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Star className="w-5 h-5 text-[#FF6A3D] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">Quality Audits</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Bonus points for submitting service reviews</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Star className="w-5 h-5 text-[#FF6A3D] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">Referrals</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Coming soon - Refer friends and earn</p>
                </div>
              </li>
            </ul>
          </motion.div>

          {/* How to Redeem */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#FF6A3D]/10 rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-[#FF6A3D]" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">How to Redeem Points</h3>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Gift className="w-5 h-5 text-[#2EE6A6] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">Instant Discount</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">10 point = ₹1 discount on bookings</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Gift className="w-5 h-5 text-[#2EE6A6] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">Minimum Redemption</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Use minimum 50 points per booking</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Gift className="w-5 h-5 text-[#2EE6A6] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">No Expiry</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Your points never expire</p>
                </div>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Transaction History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Transaction History</h3>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Info className="w-4 h-4" />
              <span>Last {transactions.length} transactions</span>
            </div>
          </div>

          {loadingTransactions ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-[#FF6A3D] animate-spin" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12">
              <Wallet className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 mb-2">No transactions yet</p>
              <p className="text-sm text-gray-500">Start booking services to earn loyalty points!</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-[#2A2D3A]">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Description</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Type</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400">Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((txn) => (
                      <tr key={txn.id} className="border-b border-gray-200 dark:border-[#2A2D3A]/50 hover:bg-gray-50 dark:hover:bg-[#1E2029] transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            <span className="text-sm">{formatDate(txn.createdAt)}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-gray-900 dark:text-white text-sm">{txn.description}</p>
                          {txn.booking && (
                            <p className="text-xs text-gray-500 mt-1">
                              Booking #{txn.booking.id}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                              txn.type === 'EARN'
                                ? 'bg-green-500/10 text-green-400'
                                : 'bg-red-500/10 text-red-400'
                            }`}
                          >
                            {txn.type === 'EARN' ? (
                              <TrendingUp className="w-3 h-3" />
                            ) : (
                              <TrendingDown className="w-3 h-3" />
                            )}
                            {txn.type}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span
                            className={`text-sm font-bold ${
                              txn.type === 'EARN' ? 'text-green-400' : 'text-red-400'
                            }`}
                          >
                            {txn.type === 'EARN' ? '+' : ''}{txn.points}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-[#2A2D3A]">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default LoyaltyWalletPage;
