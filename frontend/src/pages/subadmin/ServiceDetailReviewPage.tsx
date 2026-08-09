import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { serviceReviewService, type ServiceForReview } from '../../services/serviceReview.service';

export default function ServiceDetailReviewPage() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();
  const [service, setService] = useState<ServiceForReview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    if (serviceId) {
      loadServiceDetail();
    }
  }, [serviceId]);

  const loadServiceDetail = async () => {
    try {
      setIsLoading(true);
      const response = await serviceReviewService.getServiceDetail(Number(serviceId));
      setService(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load service');
      navigate('/subadmin/services');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!service) return;

    try {
      setIsProcessing(true);
      await serviceReviewService.approveService(service.id);
      toast.success('Service approved successfully');
      // Navigate back and trigger refresh
      navigate('/subadmin/services', { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve service');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!service || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      setIsProcessing(true);
      await serviceReviewService.rejectService(service.id, rejectionReason);
      toast.success('Service rejected');
      // Navigate back and trigger refresh
      navigate('/subadmin/services', { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject service');
    } finally {
      setIsProcessing(false);
      setShowRejectModal(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-12 h-12 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-[#A1A1AA]">Service not found</p>
      </div>
    );
  }

  // Check if service is already approved
  const isAlreadyApproved = service.isApproved;
  const isAlreadyRejected = !service.isApproved && !service.isActive;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/subadmin/services')}
            className="flex items-center gap-2 text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-white mb-2 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Queue
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Service Review</h1>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {isAlreadyApproved ? (
            <div className="px-6 py-2.5 bg-green-500/10 text-green-400 rounded-lg font-medium flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Already Approved
            </div>
          ) : isAlreadyRejected ? (
            <div className="px-6 py-2.5 bg-red-500/10 text-red-400 rounded-lg font-medium flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Already Rejected
            </div>
          ) : (
            <>
              <button
                onClick={() => setShowRejectModal(true)}
                disabled={isProcessing}
                className="px-6 py-2.5 bg-red-500/10 text-red-400 rounded-lg font-medium hover:bg-red-500/20 transition-colors disabled:opacity-50"
              >
                Reject
              </button>
              <button
                onClick={handleApprove}
                disabled={isProcessing}
                className="px-6 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : 'Approve Service'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Service Images */}
          <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Service Images</h2>
            {service.images.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {service.images.map((image, index) => (
                  <div key={index} className="aspect-video rounded-lg overflow-hidden bg-gray-50 dark:bg-[#0F1014]">
                    <img
                      src={image}
                      alt={`Service ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="aspect-video rounded-lg bg-gray-50 dark:bg-[#0F1014] flex items-center justify-center">
                <p className="text-gray-500 dark:text-[#A1A1AA]">No images uploaded</p>
              </div>
            )}
          </div>

          {/* Service Details */}
          <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Service Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Title</label>
                <p className="text-gray-900 dark:text-white font-medium">{service.title}</p>
              </div>

              <div>
                <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Description</label>
                <p className="text-gray-900 dark:text-white">{service.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Category</label>
                  <p className="text-gray-900 dark:text-white">{service.category.name}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Base Price</label>
                  <p className="text-[#2EE6A6] font-semibold">₹{service.basePrice}</p>
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Minimum Booking Hours</label>
                <p className="text-gray-900 dark:text-white">{service.minBookingHours} hours</p>
              </div>

              {service.pricingNote && (
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Pricing Note</label>
                  <p className="text-gray-900 dark:text-white">{service.pricingNote}</p>
                </div>
              )}

              {service.tags.length > 0 && (
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Tags</label>
                  <div className="flex flex-wrap gap-2">
                    {service.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA] rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Review Checklist */}
          <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Review Checklist</h2>
            <div className="space-y-3">
              {[
                'Service title is clear and descriptive',
                'Description provides adequate information',
                'Pricing is reasonable and transparent',
                'Images are professional and relevant',
                'Category is correctly assigned',
                'No prohibited or inappropriate content',
                'Provider has good standing',
              ].map((item, index) => (
                <label key={index} className="flex items-center gap-3 text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-white cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-gray-200 dark:border-[#2A2D3A] bg-white dark:bg-[#0F1014] text-[#FF6A3D] focus:ring-[#FF6A3D]"
                  />
                  <span className="text-sm">{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Provider Info */}
          <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Provider Information</h2>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF6A3D] to-[#FF8C61] flex items-center justify-center text-white font-semibold">
                  {service.provider.user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">{service.provider.user.name}</p>
                  <p className="text-sm text-gray-500 dark:text-[#A1A1AA]">{service.provider.user.email}</p>
                </div>
              </div>

              {service.provider.user.city && (
                <div>
                  <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Location</label>
                  <p className="text-gray-900 dark:text-white">{service.provider.user.city}</p>
                </div>
              )}

              <div>
                <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Total Services</label>
                <p className="text-gray-900 dark:text-white">{service.provider.totalServices}</p>
              </div>

              <div>
                <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1 block">Confidence Score</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-100 dark:bg-[#0F1014] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#FF6A3D] to-[#2EE6A6]"
                      style={{ width: `${service.provider.confidenceScore}%` }}
                    />
                  </div>
                  <span className="text-gray-900 dark:text-white font-medium">{service.provider.confidenceScore}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Service Stats */}
          <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Service Stats</h2>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Total Bookings</span>
                <span className="text-gray-900 dark:text-white font-medium">{service._count.bookings}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Status</span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  service.isApproved
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-yellow-500/10 text-yellow-400'
                }`}>
                  {service.isApproved ? 'Approved' : 'Pending'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Active</span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  service.isActive
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-red-500/10 text-red-400'
                }`}>
                  {service.isActive ? 'Yes' : 'No'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Created</span>
                <span className="text-gray-900 dark:text-white">
                  {new Date(service.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#1E1F26] rounded-xl p-6 max-w-md w-full border border-gray-200 dark:border-none shadow-xl"
          >
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Reject Service</h3>
            
            <div className="mb-4">
              <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-2 block">
                Rejection Reason <span className="text-red-400">*</span>
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this service is being rejected..."
                rows={4}
                className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D]"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 px-4 py-2 bg-[#2A2D3A] text-white rounded-lg font-medium hover:bg-[#353842] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={isProcessing || !rejectionReason.trim()}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {isProcessing ? 'Rejecting...' : 'Reject Service'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
