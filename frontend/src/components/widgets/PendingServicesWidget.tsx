import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store/store';
import { approveService, rejectService } from '../../store/slices/dashboardSlice';
import BaseWidget from '../dashboard/BaseWidget';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

interface Service {
  id: number;
  title: string;
  providerName: string;
  category: string;
  submissionDate: string;
  price: number;
}

interface PendingServicesWidgetProps {
  services: Service[];
  isLoading?: boolean;
}

const PendingServicesWidget = ({ services, isLoading = false }: PendingServicesWidgetProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEmpty = !isLoading && services.length === 0;

  const handleApprove = async (serviceId: number) => {
    try {
      await dispatch(approveService({ serviceId })).unwrap();
      toast.success('Service approved successfully');
    } catch (error: any) {
      toast.error(error || 'Failed to approve service');
    }
  };

  const handleRejectClick = (serviceId: number) => {
    setSelectedServiceId(serviceId);
    setShowRejectModal(true);
  };

  const handleRejectSubmit = async () => {
    if (!selectedServiceId || !rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(rejectService({ serviceId: selectedServiceId, reason: rejectReason })).unwrap();
      toast.success('Service rejected');
      setShowRejectModal(false);
      setRejectReason('');
      setSelectedServiceId(null);
    } catch (error: any) {
      toast.error(error || 'Failed to reject service');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <BaseWidget
        title="Pending Services"
        isLoading={isLoading}
        isEmpty={isEmpty}
        emptyMessage="No pending services for approval"
      >
        <div className="space-y-4">
          {services.slice(0, 5).map((service) => (
            <div
              key={service.id}
              className="p-4 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="text-gray-900 dark:text-white font-medium mb-1">{service.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-2">
                    Provider: {service.providerName}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-[#A1A1AA]">
                    <span>{service.category}</span>
                    <span>•</span>
                    <span>{service.submissionDate}</span>
                    <span>•</span>
                    <span className="text-[#2EE6A6] font-medium">₹{service.price.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/subadmin/services/${service.id}/review`)}
                  className="flex-1"
                >
                  Review
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleApprove(service.id)}
                  className="flex-1"
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleRejectClick(service.id)}
                  className="flex-1"
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      </BaseWidget>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26] rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Reject Service</h3>
            <p className="text-gray-500 dark:text-[#A1A1AA] text-sm mb-4">
              Please provide a reason for rejecting this service.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#FF6A3D] resize-none"
              rows={4}
            />
            <div className="flex gap-3 mt-4">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setSelectedServiceId(null);
                }}
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleRejectSubmit}
                className="flex-1"
                isLoading={isSubmitting}
              >
                Reject
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PendingServicesWidget;
