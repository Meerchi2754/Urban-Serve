import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, User } from 'lucide-react';
import { getServiceReviews } from '../../services/service.service';

interface Review {
  id: number;
  consumer: {
    name: string;
    photo: string | null;
  };
  overallRating: number;
  qualityRating: number;
  professionalismRating: number;
  punctualityRating: number;
  communicationRating: number;
  feedback: string | null;
  createdAt: string;
}

interface ReviewsData {
  overallRating: number;
  totalReviews: number;
  ratingBreakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  reviews: Review[];
}

interface ReviewsSectionProps {
  serviceId: number;
}

export default function ReviewsSection({ serviceId }: ReviewsSectionProps) {
  const [reviewsData, setReviewsData] = useState<ReviewsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, [serviceId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await getServiceReviews(serviceId);
      setReviewsData(response.data);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!reviewsData || reviewsData.totalReviews === 0) {
    return (
      <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-8 text-center shadow-sm">
        <div className="w-16 h-16 bg-gray-50 dark:bg-[#2A2D3A] rounded-full flex items-center justify-center mx-auto mb-4">
          <Star className="w-8 h-8 text-gray-400 dark:text-[#A1A1AA]" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-[#F5F5F7] mb-2">No Reviews Yet</h3>
        <p className="text-gray-500 dark:text-[#A1A1AA]">Be the first to book and review this service!</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 shadow-sm"
    >
      <h2 className="text-2xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-6">
        Customer Reviews ({reviewsData.totalReviews})
      </h2>

      {/* Overall Rating Summary */}
      <div className="flex flex-col md:flex-row gap-8 mb-8 pb-8 border-b border-gray-200 dark:border-[#2A2D3A]">
        {/* Rating Score */}
        <div className="text-center md:text-left">
          <div className="text-5xl font-bold text-[#FF6A3D] mb-2">
            {reviewsData.overallRating.toFixed(1)}
          </div>
          <div className="flex gap-1 mb-2 justify-center md:justify-start">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < Math.round(reviewsData.overallRating)
                    ? 'text-[#FF6A3D] fill-[#FF6A3D]'
                    : 'text-gray-200 dark:text-[#2A2D3A]'
                }`}
              />
            ))}
          </div>
          <div className="text-sm text-gray-500 dark:text-[#A1A1AA]">
            Based on {reviewsData.totalReviews} {reviewsData.totalReviews === 1 ? 'review' : 'reviews'}
          </div>
        </div>

        {/* Rating Breakdown */}
        <div className="flex-1 space-y-2">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = reviewsData.ratingBreakdown[rating as keyof typeof reviewsData.ratingBreakdown];
            const percentage = reviewsData.totalReviews > 0 ? (count / reviewsData.totalReviews) * 100 : 0;
            
            return (
              <div key={rating} className="flex items-center gap-3">
                <span className="text-sm text-gray-500 dark:text-[#A1A1AA] w-8">{rating}★</span>
                <div className="flex-1 h-2 bg-gray-100 dark:bg-[#2A2D3A] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5, delay: (5 - rating) * 0.1 }}
                    className="h-full bg-[#FF6A3D] rounded-full"
                  />
                </div>
                <span className="text-sm text-gray-500 dark:text-[#A1A1AA] w-12 text-right">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Individual Reviews */}
      <div className="space-y-6">
        {reviewsData.reviews.map((review, index) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="pb-6 border-b border-gray-200 dark:border-[#2A2D3A] last:border-0"
          >
            {/* Reviewer Info */}
            <div className="flex items-start gap-4 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                {review.consumer.photo ? (
                  <img
                    src={review.consumer.photo}
                    alt={review.consumer.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-6 h-6" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-semibold text-gray-900 dark:text-[#F5F5F7]">
                    {review.consumer.name}
                  </h4>
                  <span className="text-sm text-gray-500 dark:text-[#A1A1AA]">
                    {new Date(review.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.overallRating
                          ? 'text-[#FF6A3D] fill-[#FF6A3D]'
                          : 'text-gray-200 dark:text-[#2A2D3A]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Rating Details */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 ml-16">
              <div className="text-sm">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Quality:</span>
                <span className="text-gray-900 dark:text-[#F5F5F7] font-semibold ml-1">
                  {review.qualityRating}/5
                </span>
              </div>
              <div className="text-sm">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Professional:</span>
                <span className="text-gray-900 dark:text-[#F5F5F7] font-semibold ml-1">
                  {review.professionalismRating}/5
                </span>
              </div>
              <div className="text-sm">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Punctuality:</span>
                <span className="text-gray-900 dark:text-[#F5F5F7] font-semibold ml-1">
                  {review.punctualityRating}/5
                </span>
              </div>
              <div className="text-sm">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Communication:</span>
                <span className="text-gray-900 dark:text-[#F5F5F7] font-semibold ml-1">
                  {review.communicationRating}/5
                </span>
              </div>
            </div>

            {/* Feedback */}
            {review.feedback && (
              <p className="text-gray-500 dark:text-[#A1A1AA] leading-relaxed ml-16">
                "{review.feedback}"
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
