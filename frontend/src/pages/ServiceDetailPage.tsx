import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin, Clock, Shield, CheckCircle,
  Calendar, Award, TrendingUp, ArrowLeft, Sun, Moon
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAppSelector } from '../store/hooks';
import ReviewsSection from '../components/service/ReviewsSection';

interface ServiceDetail {
  id: number;
  title: string;
  description: string;
  basePrice: number;
  pricingNote: string | null;
  images: string[];
  tags: string[];
  minBookingHours: number;
  isActive: boolean;
  isApproved: boolean;
  category: {
    id: number;
    name: string;
  };
  provider: {
    id: number;
    skillLevel: string;
    confidenceScore: number;
    totalServices: number;
    user: {
      id: number;
      name: string;
      email: string;
      city: string;
    };
  };
  _count: {
    bookings: number;
  };
}

export default function ServiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchServiceDetail();
  }, [id]);

  const fetchServiceDetail = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/v1/services/${id}`);
      setService(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch service details');
      navigate('/services');
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    // Check if user is logged in
    if (!user) {
      toast.error('Please register or login to book this service', {
        duration: 4000,
        icon: '🔐',
      });
      // Redirect to register page with return URL
      navigate(`/register?returnTo=/services/${id}`);
      return;
    }
    
    // Check if user is consumer
    if (user.role !== 'CONSUMER') {
      toast.error('Only consumers can book services');
      return;
    }
    
    // Navigate to Smart Service Brief page
    navigate(`/consumer/book/${service?.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0F1014] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!service) {
    return null;
  }

  const skillLevelColors: Record<string, string> = {
    BRONZE: 'text-[#CD7F32]',
    SILVER: 'text-[#C0C0C0]',
    GOLD: 'text-[#FFD700]',
    PLATINUM: 'text-[#E5E4E2]',
    DIAMOND: 'text-[#B9F2FF]',
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0F1014]">
      {/* Header */}
      <header className="bg-white/80 dark:bg-[#1E1F26]/80 border-b border-gray-200 dark:border-[#2A2D3A] sticky top-0 z-40 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-[#2A2D3A] rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1">
                <span className="font-medium">Service ID:</span>
                <span className="px-2 py-0.5 bg-gray-100 dark:bg-[#2A2D3A] rounded text-xs font-mono">
                  #{service.id}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                {service.title}
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl overflow-hidden shadow-sm"
            >
              {/* Main Image */}
              <div className="relative h-96 bg-[#2A2D3A]">
                {service.images.length > 0 ? (
                  <img
                    src={service.images[selectedImage]}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-gray-500 dark:text-[#A1A1AA]">No image available</span>
                  </div>
                )}
                <div className="absolute top-4 left-4 px-4 py-2 bg-[#FF6A3D] text-white font-semibold rounded-lg shadow-lg">
                  {service.category.name}
                </div>
                {service.isApproved && (
                  <div className="absolute top-4 right-4 px-3 py-1.5 bg-[#2EE6A6] text-white text-sm font-semibold rounded-lg shadow-lg flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Verified
                  </div>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {service.images.length > 1 && (
                <div className="p-4 flex gap-3 overflow-x-auto">
                  {service.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImage === index ? 'border-[#FF6A3D] scale-105' : 'border-gray-200 dark:border-[#2A2D3A] hover:border-[#FF6A3D]/50'
                      }`}
                    >
                      <img src={image} alt={`${service.title} ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Service Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 shadow-sm"
            >
              <h1 className="text-3xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-4">{service.title}</h1>
              
              {service.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {service.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-gray-100 dark:bg-[#2A2D3A] text-gray-600 dark:text-[#A1A1AA] text-sm rounded-full hover:bg-gray-200 dark:hover:bg-[#3A3D4A] transition-colors"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="prose prose-invert max-w-none mb-6">
                <p className="text-gray-500 dark:text-[#A1A1AA] leading-relaxed text-lg">{service.description}</p>
              </div>

              {service.pricingNote && (
                <div className="p-4 bg-gray-50 dark:bg-[#2A2D3A] rounded-lg border-l-4 border-[#FF6A3D]">
                  <p className="text-gray-900 dark:text-[#F5F5F7] text-sm">
                    <span className="font-semibold">Pricing Note:</span> {service.pricingNote}
                  </p>
                </div>
              )}

              {/* Service Features */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-[#2A2D3A] rounded-lg border border-gray-100 dark:border-[#3A3D4A]">
                  <div className="w-12 h-12 bg-[#FF6A3D]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6 text-[#FF6A3D]" />
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-[#A1A1AA] text-sm">Minimum Booking</p>
                    <p className="text-gray-900 dark:text-[#F5F5F7] font-semibold">{service.minBookingHours}h in advance</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-[#2A2D3A] rounded-lg border border-gray-100 dark:border-[#3A3D4A]">
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-[#2EE6A6]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Shield className="w-6 h-6 text-emerald-600 dark:text-[#2EE6A6]" />
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-[#A1A1AA] text-sm">Service Status</p>
                    <p className="text-emerald-600 dark:text-[#2EE6A6] font-semibold">Verified & Active</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Provider Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-6">About the Provider</h2>
              
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                  {service.provider.user.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-[#F5F5F7] mb-1">{service.provider.user.name}</h3>
                  <div className="flex items-center gap-2 text-gray-500 dark:text-[#A1A1AA] text-sm mb-2">
                    <MapPin className="w-4 h-4" />
                    {service.provider.user.city || 'Location not specified'}
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className={`w-5 h-5 ${skillLevelColors[service.provider.skillLevel]}`} />
                    <span className={`text-sm font-semibold ${skillLevelColors[service.provider.skillLevel]}`}>
                      {service.provider.skillLevel} Provider
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 dark:bg-[#2A2D3A] rounded-lg border border-gray-100 dark:border-[#3A3D4A]">
                  <div className="text-2xl font-bold text-emerald-600 dark:text-[#2EE6A6] mb-1">
                    {service.provider.confidenceScore}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-[#A1A1AA]">Confidence Score</div>
                </div>
                <div className="text-center p-4 bg-gray-50 dark:bg-[#2A2D3A] rounded-lg border border-gray-100 dark:border-[#3A3D4A]">
                  <div className="text-2xl font-bold text-[#FF6A3D] mb-1">
                    {service.provider.totalServices}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-[#A1A1AA]">Total Services</div>
                </div>
                <div className="text-center p-4 bg-gray-50 dark:bg-[#2A2D3A] rounded-lg border border-gray-100 dark:border-[#3A3D4A]">
                  <div className="text-2xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-1">
                    {service._count.bookings}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-[#A1A1AA]">Bookings</div>
                </div>
              </div>
            </motion.div>

            {/* Reviews Section */}
            <ReviewsSection serviceId={service.id} />
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 sticky top-24 shadow-xl"
            >
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl font-bold text-gray-900 dark:text-[#F5F5F7]">₹{service.basePrice}</span>
                  <span className="text-gray-500 dark:text-[#A1A1AA]">onwards</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-[#A1A1AA]">Final price may vary based on requirements</p>
              </div>

              <button
                onClick={handleBookNow}
                className="w-full py-4 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 mb-6 shadow-lg hover:shadow-xl hover:shadow-[#FF6A3D]/20"
              >
                <Calendar className="w-5 h-5" />
                Book Now
              </button>

               <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-[#2A2D3A]">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 bg-emerald-100 dark:bg-[#2EE6A6]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-emerald-600 dark:text-[#2EE6A6]" />
                  </div>
                  <span className="text-gray-600 dark:text-[#A1A1AA]">100% Verified Provider</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 bg-emerald-100 dark:bg-[#2EE6A6]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-[#2EE6A6]" />
                  </div>
                  <span className="text-gray-600 dark:text-[#A1A1AA]">Quality Guaranteed</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 bg-emerald-100 dark:bg-[#2EE6A6]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-[#2EE6A6]" />
                  </div>
                  <span className="text-gray-600 dark:text-[#A1A1AA]">Secure Payment</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-[#2A2D3A]">
                <p className="text-xs text-gray-500 dark:text-[#A1A1AA] text-center">
                  By booking, you agree to our Terms of Service and Privacy Policy
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
