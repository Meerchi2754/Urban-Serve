import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../config/api';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface Dispute {
  id: number;
  bookingId: number;
  reason: string;
  description: string | null;
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
  resolution: string | null;
  resolvedBy: number | null;
  resolvedAt: string | null;
  createdAt: string;
  booking: {
    id: number;
    scheduledDate: string;
    totalAmount: number;
    status: string;
    consumer: {
      name: string;
      email: string;
    };
    provider: {
      user: {
        name: string;
        email: string;
      };
    };
    service: {
      title: string;
    };
  };
  user: {
    name: string;
    email: string;
  };
}

const DisputeManagementPage = () => {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [resolveForm, setResolveForm] = useState({
    resolution: '',
    action: 'RESOLVED' as 'RESOLVED' | 'DISMISSED',
  });

  useEffect(() => {
    fetchDisputes();
  }, [currentPage, statusFilter]);

  const fetchDisputes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
      });

      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await api.get(`/subadmin/disputes?${params.toString()}`);
      
      if (response.data.success) {
        setDisputes(response.data.data.disputes);
        setTotal(response.data.data.pagination.total);
        setTotalPages(response.data.data.pagination.totalPages);
      }
    } catch (error: any) {
      console.error('Error fetching disputes:', error);
      toast.error(error.response?.data?.message || 'Failed to load disputes');
    } finally {
      setLoading(false);
    }
  };

  const openResolveModal = (dispute: Dispute) => {
    setSelectedDispute(dispute);
    setResolveForm({
      resolution: '',
      action: 'RESOLVED',
    });
    setShowResolveModal(true);
  };

  const closeResolveModal = () => {
    if (resolving) return;
    setShowResolveModal(false);
    setSelectedDispute(null);
    setResolveForm({ resolution: '', action: 'RESOLVED' });
  };

  const handleResolveDispute = async () => {
    if (!selectedDispute) return;

    if (!resolveForm.resolution.trim()) {
      toast.error('Please provide a resolution');
      return;
    }

    setResolving(true);

    try {
      await api.post(`/subadmin/disputes/${selectedDispute.id}/resolve`, resolveForm);
      toast.success('Dispute resolved successfully');
      setShowResolveModal(false);
      setSelectedDispute(null);
      fetchDisputes();
    } catch (error: any) {
      console.error('Error resolving dispute:', error);
      toast.error(error.response?.data?.message || 'Failed to resolve dispute');
    } finally {
      setResolving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      OPEN: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400',
      UNDER_REVIEW: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400',
      RESOLVED: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
      DISMISSED: 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400',
    };

    const icons = {
      OPEN: AlertTriangle,
      UNDER_REVIEW: Clock,
      RESOLVED: CheckCircle,
      DISMISSED: XCircle,
    };

    const Icon = icons[status as keyof typeof icons] || AlertTriangle;

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        <Icon className="w-3.5 h-3.5" />
        {status.replace('_', ' ')}
      </span>
    );
  };

  const filteredDisputes = disputes.filter((dispute) => {
    const matchesSearch =
      searchTerm === '' ||
      dispute.booking.service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dispute.booking.consumer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dispute.booking.provider.user.name.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  if (loading && disputes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF6A3D]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Resolve Modal */}
      <AnimatePresence>
        {showResolveModal && selectedDispute && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={closeResolveModal}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#1E1F26] rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-[#2A2D3A]"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white dark:bg-[#1E1F26] border-b border-gray-200 dark:border-[#2A2D3A] p-6 z-10">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Resolve Dispute #{selectedDispute.id}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {selectedDispute.booking.service.title}
                </p>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Dispute Details */}
                <div className="bg-gray-50 dark:bg-[#151821] rounded-lg p-4 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Reason</label>
                    <p className="text-gray-900 dark:text-white mt-1">{selectedDispute.reason}</p>
                  </div>
                  {selectedDispute.description && (
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Description</label>
                      <p className="text-gray-900 dark:text-white mt-1">{selectedDispute.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-200 dark:border-[#2A2D3A]">
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Raised By</label>
                      <p className="text-gray-900 dark:text-white mt-1">{selectedDispute.user.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{selectedDispute.user.email}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</label>
                      <p className="text-gray-900 dark:text-white mt-1">
                        {new Date(selectedDispute.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="bg-gray-50 dark:bg-[#151821] rounded-lg p-4 space-y-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white">Booking Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Consumer</label>
                      <p className="text-gray-900 dark:text-white mt-1">{selectedDispute.booking.consumer.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{selectedDispute.booking.consumer.email}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Provider</label>
                      <p className="text-gray-900 dark:text-white mt-1">{selectedDispute.booking.provider.user.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{selectedDispute.booking.provider.user.email}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Amount</label>
                      <p className="text-gray-900 dark:text-white mt-1">₹{selectedDispute.booking.totalAmount}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</label>
                      <p className="text-gray-900 dark:text-white mt-1">{selectedDispute.booking.status}</p>
                    </div>
                  </div>
                </div>

                {/* Resolution Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Action <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="action"
                          value="RESOLVED"
                          checked={resolveForm.action === 'RESOLVED'}
                          onChange={(e) => setResolveForm({ ...resolveForm, action: e.target.value as 'RESOLVED' | 'DISMISSED' })}
                          className="w-4 h-4 text-[#FF6A3D] focus:ring-[#FF6A3D]"
                        />
                        <span className="text-gray-900 dark:text-white">Resolved</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="action"
                          value="DISMISSED"
                          checked={resolveForm.action === 'DISMISSED'}
                          onChange={(e) => setResolveForm({ ...resolveForm, action: e.target.value as 'RESOLVED' | 'DISMISSED' })}
                          className="w-4 h-4 text-[#FF6A3D] focus:ring-[#FF6A3D]"
                        />
                        <span className="text-gray-900 dark:text-white">Dismissed</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Resolution Details <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={resolveForm.resolution}
                      onChange={(e) => setResolveForm({ ...resolveForm, resolution: e.target.value })}
                      placeholder="Provide detailed resolution information..."
                      rows={5}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent resize-none"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      This will be sent to both the consumer and provider
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-white dark:bg-[#1E1F26] border-t border-gray-200 dark:border-[#2A2D3A] p-6 flex gap-3">
                <button
                  onClick={closeResolveModal}
                  disabled={resolving}
                  className="flex-1 px-4 py-2.5 bg-gray-200 dark:bg-[#2A2D3A] hover:bg-gray-300 dark:hover:bg-[#3A3D4A] text-gray-900 dark:text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResolveDispute}
                  disabled={resolving || !resolveForm.resolution.trim()}
                  className="flex-1 px-4 py-2.5 bg-[#2EE6A6] hover:bg-[#26D399] disabled:bg-gray-400 text-[#0E0F12] font-semibold rounded-lg transition-colors disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {resolving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#0E0F12] border-t-transparent rounded-full animate-spin" />
                      Resolving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      {resolveForm.action === 'RESOLVED' ? 'Resolve Dispute' : 'Dismiss Dispute'}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Dispute Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Review and resolve customer disputes
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-[#1E1F26] rounded-lg shadow-sm border border-gray-200 dark:border-[#2A2D3A] p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by service, consumer, or provider..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="md:w-48">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-[#2A2D3A] rounded-lg bg-white dark:bg-[#0F1014] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FF6A3D] focus:border-transparent appearance-none"
                >
                  <option value="">All Status</option>
                  <option value="OPEN">Open</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="DISMISSED">Dismissed</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[
            { 
              label: 'Total Disputes', 
              value: total, 
              color: 'bg-blue-500',
              icon: <Eye className="w-6 h-6 text-blue-800" />
            },
            { 
              label: 'Open', 
              value: disputes.filter(d => d.status === 'OPEN').length, 
              color: 'bg-red-500',
              icon: <AlertTriangle className="w-6 h-6 text-red-800" />
            },
            { 
              label: 'Under Review', 
              value: disputes.filter(d => d.status === 'UNDER_REVIEW').length, 
              color: 'bg-yellow-500',
              icon: <Clock className="w-6 h-6 text-yellow-800" />
            },
            { 
              label: 'Resolved', 
              value: disputes.filter(d => d.status === 'RESOLVED').length, 
              color: 'bg-green-500',
              icon: <CheckCircle className="w-6 h-6 text-green-900" />
            },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-[#1E1F26] rounded-lg shadow-sm border border-gray-200 dark:border-[#2A2D3A] p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center bg-opacity-10`}>
                  {stat.icon}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Disputes List */}
        <div className="bg-white dark:bg-[#1E1F26] rounded-lg shadow-sm border border-gray-200 dark:border-[#2A2D3A]">
          {filteredDisputes.length === 0 ? (
            <div className="text-center py-12">
              <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                {searchTerm || statusFilter ? 'No disputes match your filters' : 'No disputes found'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-[#151821] border-b border-gray-200 dark:border-[#2A2D3A]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Service
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Consumer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Provider
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Reason
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-[#2A2D3A]">
                  {filteredDisputes.map((dispute) => (
                    <tr
                      key={dispute.id}
                      className="hover:bg-gray-50 dark:hover:bg-[#151821] transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        #{dispute.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white font-medium">
                          {dispute.booking.service.title}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Booking #{dispute.bookingId}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {dispute.booking.consumer.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {dispute.booking.consumer.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {dispute.booking.provider.user.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {dispute.booking.provider.user.email}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 dark:text-white max-w-xs truncate">
                          {dispute.reason}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(dispute.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(dispute.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {dispute.status === 'OPEN' || dispute.status === 'UNDER_REVIEW' ? (
                          <button
                            onClick={() => openResolveModal(dispute)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FF6A3D] hover:bg-[#FF5528] text-white rounded-lg transition-colors font-medium"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Resolve
                          </button>
                        ) : (
                          <span className="text-gray-500 dark:text-gray-400 text-xs">
                            {dispute.status === 'RESOLVED' ? 'Resolved' : 'Dismissed'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 dark:border-[#2A2D3A] flex items-center justify-between">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing page {currentPage} of {totalPages} ({total} total disputes)
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 border border-gray-300 dark:border-[#2A2D3A] rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#151821] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 border border-gray-300 dark:border-[#2A2D3A] rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#151821] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default DisputeManagementPage;
