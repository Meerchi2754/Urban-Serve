import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Star,
  Upload,
  X,
  Loader2,
  CheckCircle,
  Camera,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingService } from '../services/booking.service';
import { qualityAuditService } from '../services/qualityAudit.service';

interface CheckpointRating {
  label: string;
  value: number;
  description: string;
}

const QualityAuditPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Checkpoint ratings
  const [cleanliness, setCleanliness] = useState(5);
  const [timeliness, setTimeliness] = useState(5);
  const [professionalism, setProfessionalism] = useState(5);
  const [completeness, setCompleteness] = useState(5);
  const [overallRating, setOverallRating] = useState(5);
  const [review, setReview] = useState('');

  // Photos
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

  // Issue reporting
  const [issueReported, setIssueReported] = useState(false);
  const [issueType, setIssueType] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [issuePhotos, setIssuePhotos] = useState<File[]>([]);
  const [issuePhotoPreviews, setIssuePhotoPreviews] = useState<string[]>([]);

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      setIsLoading(true);
      const data = await bookingService.getBookingById(Number(bookingId));
      
      if (data.status !== 'COMPLETED') {
        toast.error('Can only audit completed bookings');
        navigate('/consumer/bookings');
        return;
      }

      if (data.qualityAudit) {
        toast.error('Quality audit already submitted');
        navigate(`/consumer/bookings/${bookingId}`);
        return;
      }

      setBooking(data);
    } catch (error: any) {
      console.error('Failed to fetch booking:', error);
      toast.error('Failed to load booking details');
      navigate('/consumer/bookings');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (photos.length + files.length > 5) {
      toast.error('Maximum 5 photos allowed');
      return;
    }

    setPhotos([...photos, ...files]);

    // Create previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleIssuePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (issuePhotos.length + files.length > 3) {
      toast.error('Maximum 3 issue photos allowed');
      return;
    }

    setIssuePhotos([...issuePhotos, ...files]);

    // Create previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setIssuePhotoPreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
    setPhotoPreviews(photoPreviews.filter((_, i) => i !== index));
  };

  const removeIssuePhoto = (index: number) => {
    setIssuePhotos(issuePhotos.filter((_, i) => i !== index));
    setIssuePhotoPreviews(issuePhotoPreviews.filter((_, i) => i !== index));
  };

  const calculateAverageScore = () => {
    return ((cleanliness + timeliness + professionalism + completeness) / 4) * 20;
  };

  const getVerdictInfo = (score: number) => {
    if (score >= 90) return { label: 'Excellent', color: 'text-green-500', bg: 'bg-green-500/10' };
    if (score >= 70) return { label: 'Good', color: 'text-blue-500', bg: 'bg-blue-500/10' };
    if (score >= 50) return { label: 'Acceptable', color: 'text-yellow-500', bg: 'bg-yellow-500/10' };
    return { label: 'Needs Improvement', color: 'text-red-500', bg: 'bg-red-500/10' };
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (issueReported && (!issueType || !issueDescription)) {
      toast.error('Please provide issue details');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('bookingId', bookingId!);
      formData.append('cleanliness', cleanliness.toString());
      formData.append('timeliness', timeliness.toString());
      formData.append('professionalism', professionalism.toString());
      formData.append('completeness', completeness.toString());
      formData.append('overallRating', overallRating.toString());
      
      if (review) formData.append('review', review);
      
      formData.append('issueReported', issueReported.toString());
      if (issueReported) {
        formData.append('issueType', issueType);
        formData.append('issueDescription', issueDescription);
      }

      // Append photos
      photos.forEach((photo) => {
        formData.append('photos', photo);
      });

      // Append issue photos
      issuePhotos.forEach((photo) => {
        formData.append('issuePhotos', photo);
      });

      await qualityAuditService.submitAudit(formData);

      toast.success('Quality audit submitted successfully!');
      navigate(`/consumer/bookings/${bookingId}`);
    } catch (error: any) {
      console.error('Submit audit error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit audit');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  const averageScore = calculateAverageScore();
  const verdict = getVerdictInfo(averageScore);

  const checkpoints: CheckpointRating[] = [
    { label: 'Cleanliness', value: cleanliness, description: 'Quality of cleaning work' },
    { label: 'Timeliness', value: timeliness, description: 'Punctuality and time management' },
    { label: 'Professionalism', value: professionalism, description: 'Behavior and conduct' },
    { label: 'Completeness', value: completeness, description: 'Work completion quality' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate(`/consumer/bookings/${bookingId}`)}
            className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Booking
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Quality Audit</h1>
          <p className="text-gray-500 dark:text-gray-400">
            How was your experience with {booking.service?.title}?
          </p>
        </motion.div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Checkpoint Ratings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Service Quality</h2>
              
              <div className="space-y-6">
                {checkpoints.map((checkpoint, index) => (
                  <div key={checkpoint.label}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-base font-semibold text-gray-900 dark:text-white">{checkpoint.label}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{checkpoint.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            type="button"
                            onClick={() => {
                              if (index === 0) setCleanliness(rating);
                              if (index === 1) setTimeliness(rating);
                              if (index === 2) setProfessionalism(rating);
                              if (index === 3) setCompleteness(rating);
                            }}
                            className="transition-transform hover:scale-110"
                          >
                            <Star
                              className={`w-6 h-6 ${
                                rating <= checkpoint.value
                                  ? 'fill-[#FF6A3D] text-[#FF6A3D]'
                                  : 'text-gray-600'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-lg font-bold text-gray-900 dark:text-white w-8">
                          {checkpoint.value}
                        </span>
                      </div>
                    </div>
                    {index < checkpoints.length - 1 && (
                      <div className="mt-4 border-t border-gray-200 dark:border-[#2A2D3A]" />
                    )}
                  </div>
                ))}
              </div>

              {/* Verdict Preview */}
              <div className={`mt-6 p-4 rounded-lg ${verdict.bg} border border-${verdict.color.replace('text-', '')}/30`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Quality Verdict</p>
                    <p className={`text-lg font-bold ${verdict.color}`}>{verdict.label}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Average Score</p>
                    <p className={`text-2xl font-bold ${verdict.color}`}>
                      {averageScore.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Overall Rating */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Overall Rating</h2>
              <div className="flex items-center justify-center gap-3">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setOverallRating(rating)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-10 h-10 ${
                        rating <= overallRating
                          ? 'fill-[#FF6A3D] text-[#FF6A3D]'
                          : 'text-gray-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-center text-gray-500 dark:text-gray-400 mt-2">
                {overallRating} out of 5 stars
              </p>
            </motion.div>

            {/* Written Review */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Written Review (Optional)</h2>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your experience..."
                className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
                rows={4}
              />
            </motion.div>

            {/* Photo Upload */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Photos (Optional)
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Upload before/after photos (Maximum 5 images)
              </p>

              {/* Photo Previews */}
              {photoPreviews.length > 0 && (
                <div className="grid grid-cols-3 gap-4 mb-4">
                  {photoPreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-2 right-2 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4 text-gray-900 dark:text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Button */}
              {photos.length < 5 && (
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 dark:border-[#2A2D3A] rounded-lg cursor-pointer hover:border-[#FF6A3D] transition-colors">
                  <div className="flex flex-col items-center justify-center">
                    <Upload className="w-8 h-8 text-gray-500 dark:text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Click to upload photos
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {photos.length}/5 uploaded
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </motion.div>

            {/* Issue Reporting */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Report an Issue</h2>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={issueReported}
                    onChange={(e) => setIssueReported(e.target.checked)}
                    className="w-5 h-5 rounded border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] text-[#FF6A3D] focus:ring-[#FF6A3D]"
                  />
                  <span className="text-sm text-gray-300">Something went wrong?</span>
                </label>
              </div>

              {issueReported && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4"
                >
                  {/* Issue Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Issue Type *
                    </label>
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white focus:outline-none focus:border-[#FF6A3D] transition-colors"
                      required={issueReported}
                    >
                      <option value="">Select issue type</option>
                      <option value="quality">Quality Issue</option>
                      <option value="damage">Damage</option>
                      <option value="unprofessional">Unprofessional Behavior</option>
                      <option value="incomplete">Incomplete Work</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Issue Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Description *
                    </label>
                    <textarea
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      placeholder="Describe the issue..."
                      className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
                      rows={3}
                      required={issueReported}
                    />
                  </div>

                  {/* Issue Photos */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Evidence Photos (Maximum 3)
                    </label>

                    {issuePhotoPreviews.length > 0 && (
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        {issuePhotoPreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={preview}
                              alt={`Issue ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => removeIssuePhoto(index)}
                              className="absolute top-2 right-2 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-4 h-4 text-gray-900 dark:text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {issuePhotos.length < 3 && (
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-red-500/30 rounded-lg cursor-pointer hover:border-red-500 transition-colors">
                        <div className="flex flex-col items-center justify-center">
                          <Camera className="w-8 h-8 text-red-400 mb-2" />
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Upload evidence photos
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {issuePhotos.length}/3 uploaded
                          </p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleIssuePhotoUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* Submit Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-[#2EE6A6] to-[#26D399] text-[#0E0F12] font-bold rounded-lg hover:shadow-lg hover:shadow-[#2EE6A6]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Submit Quality Audit
                  </>
                )}
              </button>
            </motion.div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QualityAuditPage;
