import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Mail,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/admin.service';

const FlaggedProvidersPage: React.FC = () => {
  const [flaggedProviders, setFlaggedProviders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolveAction, setResolveAction] = useState<'CLEAR' | 'SUSPEND' | 'WARN'>('CLEAR');
  const [resolveNotes, setResolveNotes] = useState('');
  const [isResolving, setIsResolving] = useState(false);

  useEffect(() => {
    fetchFlaggedProviders();
  }, [page, statusFilter]);

  const fetchFlaggedProviders = async () => {
    try {
      setIsLoading(true);
      const data = await adminService.getFlaggedProviders({
        page,
        limit: 10,
        status: statusFilter,
      });
      setFlaggedProviders(data.flaggedProviders);
      setTotalPages(data.pagination.totalPages);
    } catch (error: any) {
      console.error('Failed to fetch flagged providers:', error);
      toast.error('Failed to load flagged providers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResolve = async () => {
    if (!selectedProvider || !resolveNotes.trim()) {
      toast.error('Please provide resolution notes');
      return;
    }

    try {
      setIsResolving(true);
      await adminService.resolveFlaggedProvider(
        selectedProvider.providerId,
        resolveAction,
        resolveNotes
      );
      toast.success('Flagged provider resolved successfully');
      setShowResolveModal(false);
      setSelectedProvider(null);
      setResolveNotes('');
      fetchFlaggedProviders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resolve flagged provider');
    } finally {
      setIsResolving(false);
    }
  };

  if (isLoading && flaggedProviders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-red-500" />
            Flagged Providers
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Review and resolve providers with quality issues</p>
        </motion.div>

        {/* Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4 mb-6"
        >
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6A3D] transition-colors"
            >
              <option value="">All</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </motion.div>

        {/* Flagged Providers List */}
        <div className="space-y-4">
          {flaggedProviders.map((flagged, index) => (
            <motion.div
              key={flagged.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="bg-white dark:bg-[#151821] border border-red-500/30 rounded-xl p-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                {/* Provider Info */}
                <div className="flex-1">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white font-bold text-lg">
                      {flagged.provider.user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                        {flagged.provider.user.name}
                      </h3>
                      <div className="space-y-1 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          {flagged.provider.user.email}
                        </div>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                          {flagged.needsImprovementCount} Poor Audits
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Poor Audits */}
                  {flagged.provider.bookings.length > 0 && (
                    <div className="mt-4 p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
                      <h4 className="text-sm font-semibold text-red-500 mb-2">
                        Recent Poor Audits:
                      </h4>
                      <div className="space-y-2">
                        {flagged.provider.bookings.slice(0, 3).map((booking: any) => (
                          <div key={booking.id} className="text-xs text-gray-500 dark:text-gray-400">
                            • {booking.service.title} - {booking.qualityAudit?.review || 'No review'}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Status and Actions */}
                <div className="flex flex-col items-end gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      flagged.status === 'RESOLVED'
                        ? 'bg-green-500/10 border border-green-500/30 text-green-500'
                        : 'bg-red-500/10 border border-red-500/30 text-red-500'
                    }`}
                  >
                    {flagged.status}
                  </span>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Flagged: {new Date(flagged.flaggedAt).toLocaleDateString()}
                  </p>
                  {flagged.status === 'UNDER_REVIEW' && (
                    <button
                      onClick={() => {
                        setSelectedProvider(flagged);
                        setShowResolveModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 flex items-center justify-center gap-2"
          >
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-900 dark:text-white">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </motion.div>
        )}
      </div>

      {/* Resolve Modal */}
      {showResolveModal && selectedProvider && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Resolve Flagged Provider</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Provider: <span className="text-gray-900 dark:text-white font-semibold">{selectedProvider.provider.user.name}</span>
            </p>

            {/* Action Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Action
              </label>
              <select
                value={resolveAction}
                onChange={(e) => setResolveAction(e.target.value as any)}
                className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6A3D] transition-colors"
              >
                <option value="CLEAR">Clear Flag</option>
                <option value="WARN">Issue Warning</option>
                <option value="SUSPEND">Suspend Account</option>
              </select>
            </div>

            {/* Notes */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Resolution Notes *
              </label>
              <textarea
                value={resolveNotes}
                onChange={(e) => setResolveNotes(e.target.value)}
                placeholder="Enter resolution notes..."
                className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
                rows={4}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowResolveModal(false);
                  setSelectedProvider(null);
                  setResolveNotes('');
                }}
                disabled={isResolving}
                className="flex-1 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-gray-200 dark:hover:bg-[#252834] text-gray-900 dark:text-white font-semibold rounded-lg transition-colors disabled:opacity-50 border border-gray-200 dark:border-transparent"
              >
                Cancel
              </button>
              <button
                onClick={handleResolve}
                disabled={isResolving || !resolveNotes.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                {isResolving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Resolving...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Resolve
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default FlaggedProvidersPage;
