import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Star,
  TrendingUp,
  Award,
  AlertCircle,
  CheckCircle,
  Loader2,
  Filter,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  Users,
  ThumbsUp,
} from 'lucide-react';
import { providerAuditService, type QualityAudit, type AuditStats } from '../../services/providerAudit.service';
import toast from 'react-hot-toast';

const QualityAuditResultsPage: React.FC = () => {
  const [audits, setAudits] = useState<QualityAudit[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [verdictFilter, setVerdictFilter] = useState('all');

  useEffect(() => {
    fetchAudits();
  }, [page, verdictFilter]);

  const fetchAudits = async () => {
    try {
      setLoading(true);
      const data = await providerAuditService.getMyAudits(page, 10, verdictFilter);
      setAudits(data.audits);
      setStats(data.stats);
      setTotalPages(data.pagination.totalPages);
    } catch (error: any) {
      console.error('Failed to fetch audits:', error);
      toast.error('Failed to load audit results');
    } finally {
      setLoading(false);
    }
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'EXCELLENT':
        return 'bg-green-500/10 text-green-400 border-green-500/30';
      case 'GOOD':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'ACCEPTABLE':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
      case 'NEEDS_IMPROVEMENT':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/10 text-gray-500 dark:text-gray-400 border-gray-500/30';
    }
  };

  const getVerdictIcon = (verdict: string) => {
    switch (verdict) {
      case 'EXCELLENT':
        return <Sparkles className="w-5 h-5" />;
      case 'GOOD':
        return <CheckCircle className="w-5 h-5" />;
      case 'ACCEPTABLE':
        return <ThumbsUp className="w-5 h-5" />;
      case 'NEEDS_IMPROVEMENT':
        return <AlertCircle className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Quality Audit Results</h1>
          <p className="text-gray-500 dark:text-gray-400">View feedback from your customers</p>
        </motion.div>

        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] rounded-xl p-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <Star className="w-8 h-8 text-gray-900 dark:text-white" />
              </div>
              <p className="text-gray-900 dark:text-white/80 text-sm mb-1">Average Rating</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.averageRating.toFixed(1)}/5</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <Award className="w-8 h-8 text-green-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Average Score</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.averageScore.toFixed(1)}%</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <Sparkles className="w-8 h-8 text-yellow-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Excellent Reviews</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.verdictCounts.EXCELLENT || 0}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-8 h-8 text-blue-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Total Audits</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {(stats.verdictCounts.EXCELLENT || 0) +
                  (stats.verdictCounts.GOOD || 0) +
                  (stats.verdictCounts.ACCEPTABLE || 0) +
                  (stats.verdictCounts.NEEDS_IMPROVEMENT || 0)}
              </p>
            </motion.div>
          </div>
        )}

        {/* Checkpoint Scores */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-8"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Average Checkpoint Scores</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Cleanliness</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{stats.averageCleanliness.toFixed(1)}/5</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-[#1E2029] rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${(stats.averageCleanliness / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Timeliness</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{stats.averageTimeliness.toFixed(1)}/5</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-[#1E2029] rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(stats.averageTimeliness / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Professionalism</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{stats.averageProfessionalism.toFixed(1)}/5</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-[#1E2029] rounded-full h-2">
                  <div
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ width: `${(stats.averageProfessionalism / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Completeness</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{stats.averageCompleteness.toFixed(1)}/5</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-[#1E2029] rounded-full h-2">
                  <div
                    className="bg-orange-500 h-2 rounded-full"
                    style={{ width: `${(stats.averageCompleteness / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Improvement Tip Banner */}
        {stats && stats.averageScore < 70 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 mb-8"
          >
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
              <div>
                <h4 className="text-lg font-bold text-yellow-400 mb-2">Improvement Opportunity</h4>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Your average score is below 70%. Focus on improving your weakest checkpoint to boost your overall rating.
                  Consider reviewing customer feedback and implementing their suggestions.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex items-center gap-4 mb-6"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <span className="text-sm text-gray-500 dark:text-gray-400">Filter by verdict:</span>
          </div>
          <div className="flex gap-2">
            {['all', 'EXCELLENT', 'GOOD', 'ACCEPTABLE', 'NEEDS_IMPROVEMENT'].map((filter) => (
              <button
                key={filter}
                onClick={() => {
                  setVerdictFilter(filter);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  verdictFilter === filter
                    ? 'bg-[#FF6A3D] text-white'
                    : 'bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#FF6A3D]'
                }`}
              >
                {filter === 'all' ? 'All' : filter.replace('_', ' ')}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Audits List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="space-y-4"
        >
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
            </div>
          ) : audits.length === 0 ? (
            <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-12 text-center">
              <Award className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No audits yet</h3>
              <p className="text-gray-500 dark:text-gray-400">Complete more bookings to receive quality audits</p>
            </div>
          ) : (
            audits.map((audit, index) => (
              <motion.div
                key={audit.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 hover:border-[#FF6A3D]/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{audit.booking.service.title}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Customer: {audit.booking.consumer.name} •{' '}
                      {new Date(audit.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border ${getVerdictColor(
                      audit.verdict
                    )}`}
                  >
                    {getVerdictIcon(audit.verdict)}
                    {audit.verdict.replace('_', ' ')}
                  </span>
                </div>

                {/* Ratings */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Overall</p>
                    {renderStars(audit.overallRating)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Cleanliness</p>
                    {renderStars(audit.cleanliness)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Timeliness</p>
                    {renderStars(audit.timeliness)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Professionalism</p>
                    {renderStars(audit.professionalism)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Completeness</p>
                    {renderStars(audit.completeness)}
                  </div>
                </div>

                {/* Review */}
                {audit.review && (
                  <div className="bg-gray-100 dark:bg-[#1E2029] rounded-lg p-4 mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-300">{audit.review}</p>
                  </div>
                )}

                {/* Issue Reported */}
                {audit.issueReported && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-400 mb-1">Issue Reported: {audit.issueType}</p>
                        {audit.issueDescription && (
                          <p className="text-sm text-gray-600 dark:text-gray-300">{audit.issueDescription}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </motion.div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-between mt-8"
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="p-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default QualityAuditResultsPage;
