import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Edit,
  MapPin,
  Clock,
  Tag,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Calendar,
  IndianRupee,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { serviceService } from '../../services/service.service';

const ServiceDetailViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [service, setService] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchServiceDetails();
  }, [id]);

  const fetchServiceDetails = async () => {
    try {
      setIsLoading(true);
      const data = await serviceService.getServiceById(Number(id));
      setService(data);
      console.log('Service data:', data);
    } catch (error: any) {
      console.error('Failed to fetch service:', error);
      toast.error('Failed to load service details');
      navigate('/provider/services');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = () => {
    if (!service) return null;

    if (service.approvalStatus === 'APPROVED') {
      return (
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <span className="text-green-400 font-medium">Approved</span>
        </div>
      );
    } else if (service.approvalStatus === 'PENDING') {
      return (
        <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <AlertCircle className="w-5 h-5 text-yellow-400" />
          <span className="text-yellow-400 font-medium">Pending Approval</span>
        </div>
      );
    } else if (service.approvalStatus === 'REJECTED') {
      return (
        <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/30 rounded-lg">
          <XCircle className="w-5 h-5 text-red-400" />
          <span className="text-red-400 font-medium">Rejected</span>
        </div>
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  if (!service) {
    return null;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/provider/services')}
          className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to My Services
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Service Details</h1>
            <p className="text-gray-500 dark:text-gray-400">View and manage your service</p>
          </div>
          <div className="flex items-center gap-3">
            {getStatusBadge()}
            <button
              onClick={() => navigate(`/provider/services/${service.id}/edit`)}
              className="flex items-center gap-2 px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-semibold rounded-lg transition-colors"
            >
              <Edit className="w-5 h-5" />
              Edit Service
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl overflow-hidden"
          >
            {/* Main Image */}
            <div className="relative h-96 bg-gray-100 dark:bg-[#1E2029]">
              {service.images && service.images.length > 0 ? (
                <img
                  src={service.images[selectedImage]}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">
                  No images available
                </div>
              )}
              {service.category && (
                <div className="absolute top-4 left-4 px-4 py-2 bg-[#FF6A3D] text-white rounded-lg font-medium">
                  {service.category.name}
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {service.images && service.images.length > 1 && (
              <div className="p-4 flex gap-2 overflow-x-auto">
                {service.images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index
                        ? 'border-[#FF6A3D]'
                        : 'border-gray-200 dark:border-[#2A2D3A] hover:border-[#3A3D4A]'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${service.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Service Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{service.title}</h2>
            <p className="text-gray-300 leading-relaxed mb-6">{service.description}</p>

            {/* Tags */}
            {service.tags && service.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {service.tags.map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-[#2EE6A6]/10 border border-[#2EE6A6]/30 text-[#2EE6A6] text-sm font-medium rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Pricing & Availability */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Pricing & Availability</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-gray-100 dark:bg-[#1E2029] rounded-lg">
                <IndianRupee  className="w-5 h-5 text-[#FF6A3D]" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Base Price</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    ₹{service.basePrice?.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-100 dark:bg-[#1E2029] rounded-lg">
                <Clock className="w-5 h-5 text-[#FF6A3D]" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Min. Booking</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {service.minBookingHours || 1} hour{service.minBookingHours > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Availability Days */}
            {service.availableDays && service.availableDays.length > 0 && (
              <div className="mt-4">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Available Days</p>
                <div className="flex flex-wrap gap-2">
                  {service.availableDays.map((day: string) => (
                    <span
                      key={day}
                      className="px-3 py-1 bg-[#2EE6A6]/10 border border-[#2EE6A6]/30 text-[#2EE6A6] text-sm font-medium rounded-lg"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Location */}
          {service.serviceAreas && service.serviceAreas.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#FF6A3D]" />
                Service Areas
              </h3>
              <div className="flex flex-wrap gap-2">
                {service.serviceAreas.map((area: string, index: number) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-gray-100 dark:bg-[#1E2029] text-gray-300 rounded-lg"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Service Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-[#1E2029] rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Total Bookings</span>
                <span className="text-xl font-bold text-gray-900 dark:text-white">
                  {service._count?.bookings || 0}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-[#1E2029] rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Status</span>
                <span
                  className={`font-semibold ${
                    service.isActive ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {service.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-[#1E2029] rounded-lg">
                <span className="text-gray-500 dark:text-gray-400">Created</span>
                <span className="text-gray-900 dark:text-white">
                  {new Date(service.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate(`/provider/services/${service.id}/edit`)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-semibold rounded-lg transition-colors"
              >
                <Edit className="w-5 h-5" />
                Edit Service
              </button>
              <button
                onClick={() => navigate('/provider/bookings')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#2A2D3A] hover:bg-[#3A3D4A] text-white font-semibold rounded-lg transition-colors"
              >
                <Calendar className="w-5 h-5" />
                View Bookings
              </button>
            </div>
          </motion.div>

          {/* Rejection Reason (if rejected) */}
          {service.approvalStatus === 'REJECTED' && service.rejectionReason && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-red-500/10 border border-red-500/30 rounded-xl p-6"
            >
              <h3 className="text-lg font-bold text-red-400 mb-2 flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                Rejection Reason
              </h3>
              <p className="text-gray-300">{service.rejectionReason}</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailViewPage;
