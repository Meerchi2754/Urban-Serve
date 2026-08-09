import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  ToggleLeft,
  ToggleRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Service {
  id: number;
  title: string;
  description: string;
  category: {
    id: number;
    name: string;
  };
  basePrice: number;
  images: string[];
  tags: string[];
  isActive: boolean;
  isApproved: boolean;
  approvalStatus: string;
  createdAt: string;
  _count: {
    bookings: number;
  };
}

export default function MyServicesPage() {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchMyServices();
  }, []);

  useEffect(() => {
    filterServices();
  }, [services, searchQuery, statusFilter]);

  const fetchMyServices = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/v1/services/my-services', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setServices(response.data.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  const filterServices = () => {
    let filtered = [...services];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (service) =>
          service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          service.category.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((service) => {
        if (statusFilter === 'approved') return service.isApproved;
        if (statusFilter === 'pending') return !service.isApproved && service.approvalStatus === 'PENDING';
        if (statusFilter === 'rejected') return service.approvalStatus === 'REJECTED';
        return true;
      });
    }

    setFilteredServices(filtered);
  };

  const handleToggleStatus = async (serviceId: number) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `http://localhost:5000/api/v1/services/${serviceId}/toggle-status`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Service status updated');
      fetchMyServices();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update service status');
    }
  };

  const handleDeleteClick = (serviceId: number) => {
    setServiceToDelete(serviceId);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!serviceToDelete) return;

    try {
      setDeleting(true);
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/v1/services/${serviceToDelete}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Service deleted successfully');
      setDeleteModalOpen(false);
      setServiceToDelete(null);
      fetchMyServices();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete service');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (service: Service) => {
    if (service.isApproved) {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-green-500/20 text-green-400 rounded-full">
          Approved
        </span>
      );
    }
    if (service.approvalStatus === 'PENDING') {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-yellow-500/20 text-yellow-400 rounded-full">
          Pending
        </span>
      );
    }
    if (service.approvalStatus === 'REJECTED') {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-red-500/20 text-red-400 rounded-full">
          Rejected
        </span>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Services</h1>
              <p className="text-gray-500 dark:text-gray-400">Manage your service listings</p>
            </div>
            <button
              onClick={() => navigate('/provider/services/create')}
              className="px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Service
            </button>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services..."
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white focus:outline-none focus:border-[#FF6A3D] transition-colors appearance-none cursor-pointer"
              >
                <option value="all">All Services</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending Approval</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Services List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
          </div>
        ) : filteredServices.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-12 text-center"
          >
            <AlertCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No services found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Create your first service to get started'}
            </p>
            {!searchQuery && statusFilter === 'all' && (
              <button
                onClick={() => navigate('/provider/services/create')}
                className="px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white rounded-lg transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Create Service
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl overflow-hidden hover:border-[#FF6A3D]/50 transition-colors"
              >
                {/* Service Image */}
                <div className="relative h-48 bg-gray-100 dark:bg-[#1E2029]">
                  {service.images && service.images.length > 0 ? (
                    <img
                      src={service.images[0]}
                      alt={service.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Eye className="w-12 h-12 text-gray-600" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex gap-2">
                    {getStatusBadge(service)}
                  </div>
                </div>

                {/* Service Info */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 line-clamp-1">
                        {service.title}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{service.category.name}</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">
                    {service.description}
                  </p>

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-2xl font-bold text-[#2EE6A6]">
                        ₹{service.basePrice.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">{service._count.bookings} bookings</p>
                    </div>
                    <button
                      onClick={() => handleToggleStatus(service.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        service.isActive
                          ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                          : 'bg-gray-500/20 text-gray-500 dark:text-gray-400 hover:bg-gray-500/30'
                      }`}
                      title={service.isActive ? 'Active' : 'Inactive'}
                    >
                      {service.isActive ? (
                        <ToggleRight className="w-6 h-6" />
                      ) : (
                        <ToggleLeft className="w-6 h-6" />
                      )}
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/provider/services/${service.id}`)}
                      className="flex-1 px-4 py-2 bg-[#2A2D3A] hover:bg-[#3A3D4A] text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/provider/services/${service.id}/edit`)}
                      className="flex-1 px-4 py-2 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(service.id)}
                      className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 max-w-md w-full"
          >
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Delete Service</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Are you sure you want to delete this service? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setServiceToDelete(null);
                }}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-[#2A2D3A] hover:bg-[#3A3D4A] text-white rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-5 h-5" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
