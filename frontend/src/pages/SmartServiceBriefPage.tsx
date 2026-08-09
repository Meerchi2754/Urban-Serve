import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  CheckSquare,
  Clock,
  Target,
  Calendar,
  ArrowLeft,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../config/api';
import { bookingService } from '../services/booking.service';
import { serviceService } from '../services/service.service';
import { getQuestionsForCategory } from '../utils/categoryQuestions.util';

// Dynamic step components
import DynamicSpaceSizeStep from '../components/booking/DynamicSpaceSizeStep';
import DynamicRequirementsStep from '../components/booking/DynamicRequirementsStep';
import DynamicServiceHistoryStep from '../components/booking/DynamicServiceHistoryStep';
import DynamicDesiredOutcomeStep from '../components/booking/DynamicDesiredOutcomeStep';
import SchedulingStep from '../components/booking/SchedulingStep';
import PriceCalculator from '../components/booking/PriceCalculator';

interface SmartBriefData {
  spaceSize: 'small' | 'medium' | 'large' | 'extra-large' | '';
  requirements: string[];
  serviceHistory: string;
  desiredOutcome: 'quick-refresh' | 'standard-clean' | 'deep-hygiene' | '';
  scheduledDate: string;
  scheduledTime: string;
}

const SmartServiceBriefPage: React.FC = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [service, setService] = useState<any>(null);
  const [categoryQuestions, setCategoryQuestions] = useState<any>(null);
  
  const [briefData, setBriefData] = useState<SmartBriefData>({
    spaceSize: '',
    requirements: [],
    serviceHistory: '',
    desiredOutcome: '',
    scheduledDate: '',
    scheduledTime: '',
  });

  const steps = [
    { number: 1, title: 'Space Details', icon: Home },
    { number: 2, title: 'Requirements', icon: CheckSquare },
    { number: 3, title: 'Service History', icon: Clock },
    { number: 4, title: 'Desired Outcome', icon: Target },
    { number: 5, title: 'Scheduling', icon: Calendar },
  ];

  useEffect(() => {
    fetchService();
  }, [serviceId]);

  const fetchService = async () => {
    try {
      const data = await serviceService.getServiceById(Number(serviceId));
      setService(data);
      
      // Try to fetch category-specific questions from database
      const categorySlug = data.category?.slug || 'home-cleaning';
      
      try {
        // Fetch questions from database using category slug
        const response = await api.get(`/categories/${categorySlug}/questions`);
        //console.log("RESPONE:",response);
        if (response.data.success && response.data.data.questions) {
          const dbQuestions = response.data.data.questions;
          
          // Transform database questions to the format expected by components
          const transformedQuestions = {
            spaceQuestion: dbQuestions.space ? {
              step: 'space' as const,
              type: dbQuestions.space.type.toLowerCase().replace('_', '-') as 'single-choice' | 'multi-choice' | 'text',
              question: dbQuestions.space.question,
              options: dbQuestions.space.options?.map((opt: any) => ({
                id: opt.optionId,
                label: opt.label,
                description: opt.description || undefined,
                icon: opt.icon || undefined,
              })) || [],
            } : null,
            requirementsQuestion: dbQuestions.requirements ? {
              step: 'requirements' as const,
              type: dbQuestions.requirements.type.toLowerCase().replace('_', '-') as 'single-choice' | 'multi-choice' | 'text',
              question: dbQuestions.requirements.question,
              options: dbQuestions.requirements.options?.map((opt: any) => ({
                id: opt.optionId,
                label: opt.label,
                description: opt.description || undefined,
                icon: opt.icon || undefined,
              })) || [],
            } : null,
            historyQuestion: dbQuestions.history ? {
              step: 'history' as const,
              type: dbQuestions.history.type.toLowerCase().replace('_', '-') as 'single-choice' | 'multi-choice' | 'text',
              question: dbQuestions.history.question,
              options: dbQuestions.history.options?.map((opt: any) => ({
                id: opt.optionId,
                label: opt.label,
                description: opt.description || undefined,
                icon: opt.icon || undefined,
              })) || [],
            } : null,
            outcomeQuestion: dbQuestions.outcome ? {
              step: 'outcome' as const,
              type: dbQuestions.outcome.type.toLowerCase().replace('_', '-') as 'single-choice' | 'multi-choice' | 'text',
              question: dbQuestions.outcome.question,
              options: dbQuestions.outcome.options?.map((opt: any) => ({
                id: opt.optionId,
                label: opt.label,
                description: opt.description || undefined,
                icon: opt.icon || undefined,
              })) || [],
            } : null,
          };
          
          // Check if we have at least one valid question from database
          const hasValidQuestions = Object.values(transformedQuestions).some(q => q !== null);
          
          if (hasValidQuestions) {
            // Use database questions, but fill in missing steps with defaults
            const defaultQuestions = getQuestionsForCategory(categorySlug);
            setCategoryQuestions({
              spaceQuestion: transformedQuestions.spaceQuestion || defaultQuestions.spaceQuestion,
              requirementsQuestion: transformedQuestions.requirementsQuestion || defaultQuestions.requirementsQuestion,
              historyQuestion: transformedQuestions.historyQuestion || defaultQuestions.historyQuestion,
              outcomeQuestion: transformedQuestions.outcomeQuestion || defaultQuestions.outcomeQuestion,
            });
            return;
          }
        }
      } catch (dbError) {
        console.log('No custom questions found in database, using defaults');
      }
      
      // Fall back to default questions from utility
      const defaultQuestions = getQuestionsForCategory(categorySlug);
      setCategoryQuestions(defaultQuestions);
      
    } catch (error) {
      toast.error('Failed to load service details');
      navigate('/services');
    }
  };

  const updateBriefData = (field: keyof SmartBriefData, value: any) => {
    setBriefData((prev) => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return briefData.spaceSize !== '';
      case 2:
        return true; // Requirements are optional
      case 3:
        return briefData.serviceHistory !== '';
      case 4:
        return briefData.desiredOutcome !== '';
      case 5:
        return briefData.scheduledDate !== '' && briefData.scheduledTime !== '';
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

    setIsLoading(true);
    try {
      // Convert date to ISO datetime format for backend
      const scheduledDateTime = new Date(briefData.scheduledDate).toISOString();

      const bookingData = {
        serviceId: Number(serviceId),
        scheduledDate: scheduledDateTime,
        scheduledTime: briefData.scheduledTime,
        smartBriefData: {
          spaceSize: briefData.spaceSize,
          requirements: briefData.requirements,
          serviceHistory: briefData.serviceHistory,
          desiredOutcome: briefData.desiredOutcome,
        },
      };

      console.log('Booking data being sent:', bookingData);

      const booking = await bookingService.createBooking(bookingData);
      if(!booking){
        toast.error('Booking creation failed');
        navigate(`/consumer/bookings`);
        return;
      }
      toast.success('Booking created successfully!');
      navigate(`/consumer/bookings`);
    } catch (error: any) {
      console.error('Booking creation error:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || error.message || 'Failed to create booking');
    } finally {
      setIsLoading(false);
    }
  };

  if (!service || !categoryQuestions) {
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
          className="mb-8"
        >
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Service
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Smart Service Brief</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Help us understand your needs for {service.title}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            {/* Progress Steps */}
            <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between">
                {steps.map((step, index) => (
                  <React.Fragment key={step.number}>
                    <div className="flex flex-col items-center">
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
                        className={`text-xs font-medium ${
                          currentStep >= step.number ? 'text-white' : 'text-gray-500'
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <div
                        className={`flex-1 h-1 mx-2 rounded transition-all duration-300 ${
                          currentStep > step.number ? 'bg-[#FF6A3D]' : 'bg-[#2A2D3A]'
                        }`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Step Content */}
            <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-8">
              <AnimatePresence mode="wait">
                {currentStep === 1 && (
                  <DynamicSpaceSizeStep
                    value={briefData.spaceSize}
                    onChange={(value) => updateBriefData('spaceSize', value)}
                    question={categoryQuestions.spaceQuestion}
                  />
                )}
                {currentStep === 2 && (
                  <DynamicRequirementsStep
                    value={briefData.requirements}
                    onChange={(value) => updateBriefData('requirements', value)}
                    question={categoryQuestions.requirementsQuestion}
                  />
                )}
                {currentStep === 3 && (
                  <DynamicServiceHistoryStep
                    value={briefData.serviceHistory}
                    onChange={(value) => updateBriefData('serviceHistory', value)}
                    question={categoryQuestions.historyQuestion}
                  />
                )}
                {currentStep === 4 && (
                  <DynamicDesiredOutcomeStep
                    value={briefData.desiredOutcome}
                    onChange={(value) => updateBriefData('desiredOutcome', value)}
                    question={categoryQuestions.outcomeQuestion}
                  />
                )}
                {currentStep === 5 && (
                  <SchedulingStep
                    serviceId={Number(serviceId)}
                    scheduledDate={briefData.scheduledDate}
                    scheduledTime={briefData.scheduledTime}
                    onDateChange={(value) => updateBriefData('scheduledDate', value)}
                    onTimeChange={(value) => updateBriefData('scheduledTime', value)}
                  />
                )}
              </AnimatePresence>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-[#2A2D3A]">
                <button
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-[#252834] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-5 h-5" />
                  Back
                </button>

                {currentStep < 5 ? (
                  <button
                    onClick={handleNext}
                    disabled={!canProceed()}
                    className="flex items-center gap-2 px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <ArrowRight className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={!canProceed() || isLoading}
                    className="flex items-center gap-2 px-6 py-3 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        Confirm Booking
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Price Calculator Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <PriceCalculator
                basePrice={service.basePrice}
                briefData={briefData}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartServiceBriefPage;
