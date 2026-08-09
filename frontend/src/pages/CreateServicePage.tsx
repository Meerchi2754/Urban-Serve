import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Clock,
  Image as ImageIcon,
  MapPin,
  Send,
  Loader2,
  IndianRupee,
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAppSelector } from '../store/hooks';

// Step Components
import BasicInfoStep from '../components/service/BasicInfoStep';
import PricingStep from '../components/service/PricingStep';
import AvailabilityStep from '../components/service/AvailabilityStep';
import ImagesStep from '../components/service/ImagesStep';
import LocationStep from '../components/service/LocationStep';

interface ServiceFormData {
  title: string;
  categoryId: string;
  subCategory: string;
  description: string;
  tags: string[];
  basePrice: string;
  pricingNote: string;
  minBookingHours: string;
  images: string[];
  city: string;
  serviceAreas: string[];
  maxDistance: string;
}

export default function CreateServicePage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAppSelector((state) => state.auth);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<ServiceFormData>({
    title: '',
    categoryId: '',
    subCategory: '',
    description: '',
    tags: [],
    basePrice: '',
    pricingNote: '',
    minBookingHours: '24',
    images: [],
    city: '',
    serviceAreas: [],
    maxDistance: '',
  });

  const steps = [
    { number: 1, title: 'Basic Info', icon: FileText },
    { number: 2, title: 'Pricing', icon: IndianRupee },
    { number: 3, title: 'Availability', icon: Clock },
    { number: 4, title: 'Images', icon: ImageIcon },
    { number: 5, title: 'Location', icon: MapPin },
  ];

  useEffect(() => {
    if (user?.role !== 'PROVIDER') {
      toast.error('Only providers can create services');
      navigate('/');
      return;
    }

    if (id) {
      fetchServiceForEdit();
    }
  }, [user, navigate, id]);

  const fetchServiceForEdit = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/v1/services/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const service = response.data.data;
      setFormData({
        title: service.title || '',
        categoryId: service.categoryId?.toString() || '',
        subCategory: '',
        description: service.description || '',
        tags: service.tags || [],
        basePrice: service.basePrice?.toString() || '',
        pricingNote: service.pricingNote || '',
        minBookingHours: service.minBookingHours?.toString() || '24',
        images: service.images || [],
        city: '',
        serviceAreas: [],
        maxDistance: '',
      });
    } catch (error: any) {
      toast.error('Failed to load service details');
      navigate('/provider/dashboard');
    }
  };

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return (
          formData.title.trim() !== '' &&
          formData.categoryId !== '' &&
          formData.description.length >= 20
        );
      case 2:
        return formData.basePrice !== '' && parseFloat(formData.basePrice) > 0;
      case 3:
        return formData.minBookingHours !== '' && parseInt(formData.minBookingHours) > 0;
      case 4:
        return true; // Images are optional
      case 5:
        return formData.city.trim() !== '';
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (canProceed() && currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!canProceed()) {
      toast.error('Please complete all required fields');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      const serviceData = {
        title: formData.title,
        description: formData.description,
        categoryId: parseInt(formData.categoryId),
        basePrice: parseFloat(formData.basePrice),
        pricingNote: formData.pricingNote || undefined,
        minBookingHours: parseInt(formData.minBookingHours),
        images: formData.images.length > 0 ? formData.images : undefined,
        tags: formData.tags.length > 0 ? formData.tags : undefined,
      };

      if (id) {
        await axios.patch(`http://localhost:5000/api/v1/services/${id}`, serviceData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Service updated successfully! Awaiting re-approval.');
      } else {
        await axios.post('http://localhost:5000/api/v1/services', serviceData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success('Service created successfully! Awaiting approval.');
      }

      navigate('/provider/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {id ? 'Edit Service' : 'Create New Service'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {id ? 'Update your service details' : 'Fill in the details to list your service'}
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`
                      w-12 h-12 rounded-full flex items-center justify-center mb-2
                      transition-all duration-300
                      ${
                        currentStep >= step.number
                          ? 'bg-[#FF6A3D] text-white'
                          : 'bg-gray-100 dark:bg-[#1E2029] text-gray-500'
                      }
                    `}
                  >
                    <step.icon className="w-6 h-6" />
                  </div>
                  <span
                    className={`text-xs font-medium text-center ${
                      currentStep >= step.number ? 'text-white' : 'text-gray-500'
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`h-1 flex-1 mx-2 rounded transition-all duration-300 ${
                      currentStep > step.number ? 'bg-[#FF6A3D]' : 'bg-[#2A2D3A]'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-8 mb-6">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <BasicInfoStep
                data={{
                  title: formData.title,
                  categoryId: formData.categoryId,
                  subCategory: formData.subCategory,
                  description: formData.description,
                  tags: formData.tags,
                }}
                onChange={updateFormData}
              />
            )}
            {currentStep === 2 && (
              <PricingStep
                data={{
                  basePrice: formData.basePrice,
                  pricingNote: formData.pricingNote,
                }}
                onChange={updateFormData}
              />
            )}
            {currentStep === 3 && (
              <AvailabilityStep
                data={{
                  minBookingHours: formData.minBookingHours,
                }}
                onChange={updateFormData}
              />
            )}
            {currentStep === 4 && (
              <ImagesStep
                data={{
                  images: formData.images,
                }}
                onChange={updateFormData}
              />
            )}
            {currentStep === 5 && (
              <LocationStep
                data={{
                  city: formData.city,
                  serviceAreas: formData.serviceAreas,
                  maxDistance: formData.maxDistance,
                }}
                onChange={updateFormData}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className="px-6 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-[#252834] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          <div className="flex gap-3">
            {currentStep < 5 ? (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Next
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!canProceed() || loading}
                className="px-6 py-3 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit for Review
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
