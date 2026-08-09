import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { adminServiceService, type AdminService, type ServiceFilters } from '../../services/adminService.service';

type StatusFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

type ConfirmAction =
  | { type: 'toggle'; service: AdminService }
  | { type: 'delete'; service: AdminService }
  | { type: 'bulkDelete'; ids: number[] };

interface ConfirmModalProps {
  action: ConfirmAction;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({ action, isLoading, onConfirm, onCancel }: ConfirmModalProps) {
  const config = (() => {
    if (action.type === 'toggle') {
      const label = action.service.isActive ? 'Hide' : 'Show';
      return {
        title: `${label} Service`,
        message: `Are you sure you want to ${label.toLowerCase()} "${action.service.title}"?`,
        confirmLabel: label,
        confirmClass: 'bg-blue-500 hover:bg-blue-600',
      };
    }
    if (action.type === 'delete') {
      return {
        title: 'Delete Service',
        message: `Are you sure you want to delete "${action.service.title}"? This action cannot be undone.`,
        confirmLabel: 'Delete',
        confirmClass: 'bg-red-500 hover:bg-red-600',
      };
    }
    return {
      title: 'Delete Services',
      message: `Are you sure you want to delete ${action.ids.length} service(s)? This action cannot be undone.`,
      confirmLabel: 'Delete All',
      confirmClass: 'bg-red-500 hover:bg-red-600',
    };
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={!isLoading ? onCancel : undefined}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.15 }}
        className="relative bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl shadow-xl w-full max-w-md p-6"
      >
        {/* Icon */}
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
          action.type === 'toggle'
            ? 'bg-blue-500/10'
            : 'bg-red-500/10'
        }`}>
          {action.type === 'toggle' ? (
            <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">
          {config.title}
        </h3>
        <p className="text-sm text-gray-500 dark:text-[#A1A1AA] text-center mb-6">
          {config.message}
        </p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-[#0F1014] text-gray-700 dark:text-[#A1A1AA] rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 px-4 py-2.5 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${config.confirmClass}`}
          >
            {isLoading && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {isLoading ? 'Processing...' : config.confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function ServicesManagementPage() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  useEffect(() => {
    loadServices();
  }, [currentPage, statusFilter, searchQuery]);

  const loadServices = async () => {
    try {
      setIsLoading(true);
      const filters: ServiceFilters = {
        page: currentPage,
        limit: 20,
      };

      if (searchQuery) filters.search = searchQuery;
      if (statusFilter !== 'ALL') filters.approvalStatus = statusFilter as any;

      const response = await adminServiceService.getServices(filters);
      setServices(response.data.services || []);
      setTotalPages(response.data.pagination?.totalPages || 1);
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

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setIsActionLoading(true);

    try {
      if (confirmAction.type === 'toggle') {
        await adminServiceService.toggleServiceStatus(confirmAction.service.id);
        const label = confirmAction.service.isActive ? 'hidden' : 'visible';
        toast.success(`Service is now ${label}`);
        loadServices();
      } else if (confirmAction.type === 'delete') {
        await adminServiceService.deleteService(confirmAction.service.id);
        toast.success('Service deleted');
        loadServices();
      } else if (confirmAction.type === 'bulkDelete') {
        await adminServiceService.bulkDelete(confirmAction.ids);
        toast.success(`${confirmAction.ids.length} service(s) deleted`);
        setSelectedServices([]);
        loadServices();
      }
      setConfirmAction(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Action failed');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleBulkApprove = async () => {
    if (selectedServices.length === 0) {
      toast.error('No services selected');
      return;
    }

    try {
      const result = await adminServiceService.bulkApprove(selectedServices);
      if (result.successful > 0) toast.success(`${result.successful} service(s) approved successfully`);
      if (result.failed > 0) toast.error(`${result.failed} service(s) failed (may already be approved)`);
      setSelectedServices([]);
      loadServices();
    } catch (error: any) {
      toast.error('Failed to approve services');
    }
  };

  const getStatusBadge = (service: AdminService) => {
    if (service.approvalStatus === 'APPROVED') {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-500/10 text-green-400">
          Approved
        </span>
      );
    } else if (service.approvalStatus === 'REJECTED') {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-500/10 text-red-400">
          Rejected
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-500/10 text-yellow-400">
        Pending
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Confirm Modal */}
      <AnimatePresence>
        {confirmAction && (
          <ConfirmModal
            action={confirmAction}
            isLoading={isActionLoading}
            onConfirm={handleConfirm}
            onCancel={() => !isActionLoading && setConfirmAction(null)}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Service Management</h1>
        <p className="text-gray-500 dark:text-[#A1A1AA] mt-1">Manage all platform services</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-4 space-y-4">
        {/* Status Tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as StatusFilter[]).map(status => (
            <button
              key={status}
              onClick={() => {
                setStatusFilter(status);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-[#FF6A3D] text-white'
                  : 'bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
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
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#0F1014] rounded-lg border border-gray-200 dark:border-none">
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
              onClick={() => setConfirmAction({ type: 'bulkDelete', ids: selectedServices })}
              className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors"
            >
              Delete All
            </button>
            <button
              onClick={() => setSelectedServices([])}
              className="px-3 py-1.5 bg-gray-200 dark:bg-[#2A2D3A] text-gray-500 dark:text-[#A1A1AA] rounded-lg text-sm font-medium hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Services Table */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-12 text-center text-gray-500 dark:text-[#A1A1AA]">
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
        <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-[#0F1014]">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedServices.length === services.length}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-gray-200 dark:border-[#2A2D3A] bg-white dark:bg-[#0F1014] text-[#FF6A3D] focus:ring-[#FF6A3D]"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Service</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Provider</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Category</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Price</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Bookings</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2D3A]">
                {services.map((service) => (
                  <motion.tr
                    key={service.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50 dark:hover:bg-[#252730] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedServices.includes(service.id)}
                        onChange={() => handleSelectService(service.id)}
                        className="w-4 h-4 rounded border-gray-200 dark:border-[#2A2D3A] bg-white dark:bg-[#0F1014] text-[#FF6A3D] focus:ring-[#FF6A3D]"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-[#0F1014] flex-shrink-0">
                          {service.images[0] ? (
                            <img
                              src={service.images[0]}
                              alt={service.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-[#A1A1AA]">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-gray-900 dark:text-white font-medium">{service.title}</p>
                          <p className="text-sm text-gray-500 dark:text-[#A1A1AA] line-clamp-1">{service.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-gray-900 dark:text-white text-sm">{service.provider.user.name}</p>
                        <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{service.provider.user.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 dark:text-white">{service.category.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#2EE6A6] font-semibold">₹{service.basePrice}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(service)}
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          service.isActive
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-gray-500/10 text-gray-500 dark:text-gray-400'
                        }`}>
                          {service.isActive ? 'Visible' : 'Hidden'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-900 dark:text-white">{service._count.bookings}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {/* Toggle Visibility */}
                        <button
                          onClick={() => setConfirmAction({ type: 'toggle', service })}
                          title={service.isActive ? 'Hide service' : 'Show service'}
                          className={`p-1.5 rounded-lg text-sm font-medium transition-colors ${
                            service.isActive
                              ? 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20'
                              : 'bg-gray-500/10 text-gray-400 hover:bg-gray-500/20'
                          }`}
                        >
                          {service.isActive ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                            </svg>
                          )}
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => setConfirmAction({ type: 'delete', service })}
                          title="Delete service"
                          className="p-1.5 bg-red-500/10 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-[#2A2D3A]">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-100 dark:bg-[#0F1014] text-gray-900 dark:text-white border border-gray-200 dark:border-none rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
              >
                Previous
              </button>
              <span className="text-gray-500 dark:text-[#A1A1AA]">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-100 dark:bg-[#0F1014] text-gray-900 dark:text-white border border-gray-200 dark:border-none rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
