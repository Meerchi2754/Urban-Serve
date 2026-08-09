import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { serviceReviewService, type ServiceForReview } from '../../services/serviceReview.service';

type StatusFilter = 'pending' | 'approved' | 'rejected' | 'all';

export default function ServiceReviewQueuePage() {
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceForReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedServices, setSelectedServices] = useState<number[]>([]);

  useEffect(() => {
    loadServices();
  }, [statusFilter, searchQuery]);

  const loadServices = async () => {
    try {
      setIsLoading(true);
      const filters: any = {};
      
      if (statusFilter !== 'all') {
        filters.status = statusFilter;
      }
      
      if (searchQuery) {
        filters.search = searchQuery;
      }

      const response = await serviceReviewService.getServicesForReview(filters);
      setServices(response.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load services');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectService = (serviceId: number) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleSelectAll = () => {
    if (selectedServices.length === services.length) {
      setSelectedServices([]);
    } else {
      setSelectedServices(services.map(s => s.id));
    }
  };

  const handleBulkApprove = async () => {
    if (selectedServices.length === 0) {
      toast.error('No services selected');
      return;
    }

    try {
      await serviceReviewService.bulkApprove(selectedServices);
      toast.success(`${selectedServices.length} service(s) approved`);
      setSelectedServices([]);
      loadServices();
    } catch (error: any) {
      toast.error('Failed to approve services');
    }
  };

  const handleBulkReject = async () => {
    if (selectedServices.length === 0) {
      toast.error('No services selected');
      return;
    }

    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      await serviceReviewService.bulkReject(selectedServices, reason);
      toast.success(`${selectedServices.length} service(s) rejected`);
      setSelectedServices([]);
      loadServices();
    } catch (error: any) {
      toast.error('Failed to reject services');
    }
  };

  const getStatusBadge = (service: ServiceForReview) => {
    if (service.isApproved) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-500/10 text-green-400">
          Approved
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-500/10 text-yellow-400">
        Pending
      </span>
    );
  };

  const filteredServices = services.filter(service => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending') return !service.isApproved;
    if (statusFilter === 'approved') return service.isApproved;
    if (statusFilter === 'rejected') return !service.isApproved && !service.isActive;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Service Review Queue</h1>
        <p className="text-gray-500 dark:text-[#A1A1AA] mt-1">Review and approve provider services</p>
      </div>

      {/* Filters */}
      <div className="bg-gray-100 dark:bg-[#1E1F26] rounded-xl p-4 space-y-4">
        {/* Status Tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {(['all', 'pending', 'approved', 'rejected'] as StatusFilter[]).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-[#FF6A3D] text-white'
                  : 'bg-white dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 pl-10 bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D]"
          />
          <svg
            className="w-5 h-5 text-gray-500 dark:text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Bulk Actions */}
        {selectedServices.length > 0 && (
          <div className="flex items-center gap-3 p-3 bg-white dark:bg-[#0F1014] rounded-lg border border-gray-200 dark:border-none">
            <span className="text-sm text-gray-500 dark:text-[#A1A1AA]">
              {selectedServices.length} selected
            </span>
            <button
              onClick={handleBulkApprove}
              className="px-3 py-1.5 bg-green-500/10 text-green-400 rounded-lg text-sm font-medium hover:bg-green-500/20 transition-colors"
            >
              Approve All
            </button>
            <button
              onClick={handleBulkReject}
              className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors"
            >
              Reject All
            </button>
            <button
              onClick={() => setSelectedServices([])}
              className="px-3 py-1.5 bg-[#2A2D3A] text-gray-500 dark:text-[#A1A1AA] rounded-lg text-sm font-medium hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Services List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="bg-gray-100 dark:bg-[#1E1F26] rounded-xl p-12 text-center">
          <svg
            className="w-16 h-16 text-gray-500 dark:text-[#A1A1AA] mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="text-gray-500 dark:text-[#A1A1AA]">No services found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Select All */}
          <div className="flex items-center gap-2 px-4">
            <input
              type="checkbox"
              checked={selectedServices.length === filteredServices.length}
              onChange={handleSelectAll}
              className="w-4 h-4 rounded border-gray-200 dark:border-[#2A2D3A] bg-white dark:bg-[#0F1014] text-[#FF6A3D] focus:ring-[#FF6A3D]"
            />
            <span className="text-sm text-gray-500 dark:text-[#A1A1AA]">Select All</span>
          </div>

          {/* Service Cards */}
          {filteredServices.map((service) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-6 hover:bg-gray-50 dark:hover:bg-[#252730] transition-colors"
            >
              <div className="flex gap-4">
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={selectedServices.includes(service.id)}
                  onChange={() => handleSelectService(service.id)}
                  className="w-5 h-5 rounded border-gray-200 dark:border-[#2A2D3A] bg-white dark:bg-[#0F1014] text-[#FF6A3D] focus:ring-[#FF6A3D] mt-1"
                />

                {/* Image */}
                <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-50 dark:bg-[#0F1014] flex-shrink-0">
                  {service.images[0] ? (
                    <img
                      src={service.images[0]}
                      alt={service.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-[#A1A1AA]">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{service.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-[#A1A1AA] line-clamp-2">{service.description}</p>
                    </div>
                    {getStatusBadge(service)}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-[#A1A1AA] mb-3">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {service.provider.user.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      {service.category.name}
                    </span>
                    <span className="font-semibold text-[#2EE6A6]">₹{service.basePrice}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/subadmin/services/${service.id}/review`)}
                      className="px-4 py-2 bg-[#FF6A3D] text-white rounded-lg text-sm font-medium hover:bg-[#FF7A4D] transition-colors"
                    >
                      Review Details
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
