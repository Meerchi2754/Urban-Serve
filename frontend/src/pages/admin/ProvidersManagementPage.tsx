import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Mail,
  Phone,
  MapPin,
  Star,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/admin.service';

interface Provider {
  id: number;
  userId: number;
  skillLevel: string;
  confidenceScore: number;
  totalServices: number;
  user: {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
    city: string;
    isActive: boolean;
    createdAt: string;
  };
  flaggedStatus: any;
  _count: {
    services: number;
    bookings: number;
  };
}

const ProvidersManagementPage: React.FC = () => {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProviders();
  }, [page, search, skillFilter, statusFilter]);

  const fetchProviders = async () => {
    try {
      setIsLoading(true);
      const data = await adminService.getProviders({
        page,
        limit: 10,
        search,
        skillLevel: skillFilter,
        status: statusFilter,
      });
      setProviders(data.providers);
      setTotalPages(data.pagination.totalPages);
    } catch (error: any) {
      console.error('Failed to fetch providers:', error);
      toast.error('Failed to load providers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusToggle = async (providerId: number, currentStatus: boolean) => {
    try {
      await adminService.updateProviderStatus(providerId, !currentStatus);
      toast.success(`Provider ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchProviders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update provider status');
    }
  };

  const getSkillLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      BRONZE: 'text-orange-400',
      SILVER: 'text-gray-500 dark:text-gray-400',
      GOLD: 'text-yellow-400',
      PLATINUM: 'text-cyan-400',
      DIAMOND: 'text-purple-400',
    };
    return colors[level] || 'text-gray-500 dark:text-gray-400';
  };

  if (isLoading && providers.length === 0) {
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Provider Management</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage and monitor all service providers</p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
              />
            </div>

            {/* Filter Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors"
            >
              <Filter className="w-5 h-5" />
              Filters
            </button>
          </div>

          {/* Filter Options */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 pt-4 border-t border-gray-200 dark:border-[#2A2D3A] grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Skill Level
                </label>
                <select
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6A3D] transition-colors"
                >
                  <option value="">All Levels</option>
                  <option value="BRONZE">Bronze</option>
                  <option value="SILVER">Silver</option>
                  <option value="GOLD">Gold</option>
                  <option value="PLATINUM">Platinum</option>
                  <option value="DIAMOND">Diamond</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6A3D] transition-colors"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Providers List */}
        <div className="space-y-4">
          {providers.map((provider, index) => (
            <motion.div
              key={provider.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 hover:border-[#FF6A3D]/30 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                {/* Provider Info */}
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] flex items-center justify-center text-white font-bold text-lg">
                      {provider.user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                          {provider.user.name}
                        </h3>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${getSkillLevelColor(provider.skillLevel)}`}
                        >
                          {provider.skillLevel}
                        </span>
                        {provider.flaggedStatus && (
                          <span className="px-2 py-1 bg-red-500/10 border border-red-500/30 text-red-500 rounded-full text-xs font-semibold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Flagged
                          </span>
                        )}
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            provider.user.isActive
                              ? 'bg-green-500/10 border border-green-500/30 text-green-500'
                              : 'bg-red-500/10 border border-red-500/30 text-red-500'
                          }`}
                        >
                          {provider.user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          {provider.user.email}
                        </div>
                        {provider.user.phoneNumber && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            {provider.user.phoneNumber}
                          </div>
                        )}
                        {provider.user.city && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {provider.user.city}
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-[#FF6A3D]" />
                          {provider.confidenceScore.toFixed(1)} Score
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {provider._count.services}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Services</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {provider._count.bookings}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Bookings</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.location.href = `/admin/providers/${provider.id}`}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-[#1E2029] hover:bg-gray-200 dark:hover:bg-[#252834] text-gray-900 dark:text-white rounded-lg transition-colors border border-gray-200 dark:border-transparent"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                  <button
                    onClick={() => handleStatusToggle(provider.id, provider.user.isActive)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      provider.user.isActive
                        ? 'bg-red-500/10 hover:bg-red-500/20 text-red-500'
                        : 'bg-green-500/10 hover:bg-green-500/20 text-green-500'
                    }`}
                  >
                    {provider.user.isActive ? (
                      <>
                        <XCircle className="w-4 h-4" />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Activate
                      </>
                    )}
                  </button>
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
    </div>
  );
};

export default ProvidersManagementPage;
