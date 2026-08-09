import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  User,
  Search,
  Filter,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
  RotateCcw,
  IndianRupee,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingService, type Booking } from '../services/booking.service';

type BookingTab = 'all' | 'pending' | 'approved' | 'accepted' | 'completed' | 'cancelled';

const MyBookingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<BookingTab>('all');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const bookingsPerPage = 5;

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    filterBookings();
    setCurrentPage(1); // Reset to first page when filters change
  }, [activeTab, bookings, searchQuery]);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      // Fetch both upcoming and recent bookings
      const [upcoming, recent] = await Promise.all([
        bookingService.getUpcomingBookings(100),
        bookingService.getRecentBookings(100),
      ]);
      
      // Combine and sort by date
      const allBookings = [...upcoming, ...recent].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      setBookings(allBookings);
    } catch (error: any) {
      console.error('Failed to fetch bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  };

  const filterBookings = () => {
    let filtered = bookings;

    // Filter by tab
    if (activeTab === 'pending') {
      filtered = filtered.filter((b) => b.status === 'PENDING');
    } else if (activeTab === 'approved') {
      filtered = filtered.filter((b) => b.status === 'APPROVED');
    } else if (activeTab === 'accepted') {
      filtered = filtered.filter((b) => ['ACCEPTED', 'IN_PROGRESS'].includes(b.status));
    } else if (activeTab === 'completed') {
      filtered = filtered.filter((b) => b.status === 'COMPLETED');
    } else if (activeTab === 'cancelled') {
      filtered = filtered.filter((b) =>
        ['CANCELLED', 'REJECTED'].includes(b.status)
      );
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.service?.title.toLowerCase().includes(query) ||
          b.provider?.user?.name.toLowerCase().includes(query)
      );
    }

    setFilteredBookings(filtered);
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { color: string; icon: any; label: string }> = {
      PENDING: { color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30', icon: Clock, label: 'Pending' },
      ACCEPTED: { color: 'bg-blue-500/10 text-blue-500 border-blue-500/30', icon: CheckCircle, label: 'Accepted' },
      APPROVED: { color: 'bg-gray-500/10 text-gray-500 border-blue-500/30', icon: CheckCircle, label: 'Approved' },
      IN_PROGRESS: { color: 'bg-purple-500/10 text-purple-500 border-purple-500/30', icon: AlertCircle, label: 'In Progress' },
      COMPLETED: { color: 'bg-green-500/10 text-green-500 border-green-500/30', icon: CheckCircle, label: 'Completed' },
      CANCELLED: { color: 'bg-red-500/10 text-red-500 border-red-500/30', icon: XCircle, label: 'Cancelled' },
      REJECTED: { color: 'bg-red-500/10 text-red-500 border-red-500/30', icon: XCircle, label: 'Rejected' },
    };

    const badge = badges[status] || badges.PENDING;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.color}`}>
        <Icon className="w-3.5 h-3.5" />
        {badge.label}
      </span>
    );
  };

  const handleBookAgain = (booking: Booking) => {
    navigate(`/consumer/book/${booking.serviceId}`);
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredBookings.length / bookingsPerPage);
  const startIndex = (currentPage - 1) * bookingsPerPage;
  const endIndex = startIndex + bookingsPerPage;
  const currentBookings = filteredBookings.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabs = [
    { id: 'all' as BookingTab, label: 'All', count: bookings.length },
    { id: 'pending' as BookingTab, label: 'Pending', count: bookings.filter(b => b.status === 'PENDING').length },
    { id: 'approved' as BookingTab, label: 'Approved', count: bookings.filter(b => b.status === 'APPROVED').length },
    { id: 'accepted' as BookingTab, label: 'Accepted', count: bookings.filter(b => ['ACCEPTED', 'IN_PROGRESS'].includes(b.status)).length },
    { id: 'completed' as BookingTab, label: 'Completed', count: bookings.filter(b => b.status === 'COMPLETED').length },
    { id: 'cancelled' as BookingTab, label: 'Cancelled', count: bookings.filter(b => ['CANCELLED', 'REJECTED'].includes(b.status)).length },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Bookings</h1>
          <p className="text-gray-500 dark:text-gray-400">View and manage all your service bookings</p>
        </motion.div>

        {/* Search & Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
              <input
                type="text"
                placeholder="Search by service or provider..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
              />
            </div>

            {/* Filter Button */}
            <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors">
              <Filter className="w-5 h-5" />
              <span className="hidden md:inline">Filters</span>
            </button>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-2 mb-6 overflow-x-auto"
        >
          <div className="flex gap-2 min-w-max">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium whitespace-nowrap transition-all
                  ${
                    activeTab === tab.id
                      ? 'bg-[#FF6A3D] text-white shadow-lg shadow-[#FF6A3D]/30'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#1E2029]'
                  }
                `}
              >
                {tab.label}
                <span
                  className={`
                    px-2 py-0.5 rounded-full text-xs font-semibold
                    ${
                      activeTab === tab.id
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 dark:bg-[#2A2D3A] text-gray-600 dark:text-gray-400'
                    }
                  `}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Bookings List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
          </div>
        ) : filteredBookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-12 text-center"
          >
            <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {activeTab === 'all' && 'No bookings found'}
              {activeTab === 'pending' && 'No pending bookings'}
              {activeTab === 'approved' && 'No approved bookings'}
              {activeTab === 'accepted' && 'No accepted bookings'}
              {activeTab === 'completed' && 'No completed bookings'}
              {activeTab === 'cancelled' && 'No cancelled bookings'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {searchQuery
                ? 'Try adjusting your search query'
                : activeTab === 'all'
                ? 'Start booking services to see them here'
                : activeTab === 'pending'
                ? 'Bookings waiting for provider acceptance will appear here'
                : activeTab === 'approved'
                ? 'Bookings approved by provider (awaiting payment) will appear here'
                : activeTab === 'accepted'
                ? 'Paid bookings and services in progress will appear here'
                : activeTab === 'completed'
                ? 'Your completed services will appear here'
                : 'Cancelled or rejected bookings will appear here'}
            </p>
            {activeTab === 'all' && !searchQuery && (
              <button
                onClick={() => navigate('/services')}
                className="px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-semibold rounded-lg transition-colors"
              >
                Browse Services
              </button>
            )}
          </motion.div>
        ) : (
          <>
            {/* Section Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4"
            >
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {activeTab === 'all' && `All Bookings (${filteredBookings.length})`}
                {activeTab === 'pending' && `Pending Bookings (${filteredBookings.length})`}
                {activeTab === 'approved' && `Approved Bookings (${filteredBookings.length})`}
                {activeTab === 'accepted' && `Accepted Bookings (${filteredBookings.length})`}
                {activeTab === 'completed' && `Completed Bookings (${filteredBookings.length})`}
                {activeTab === 'cancelled' && `Cancelled Bookings (${filteredBookings.length})`}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {activeTab === 'all' && 'All your bookings across all statuses'}
                {activeTab === 'pending' && 'Waiting for provider to accept your booking request'}
                {activeTab === 'approved' && 'Provider approved - Complete payment to confirm'}
                {activeTab === 'accepted' && 'Payment completed - Service scheduled or in progress'}
                {activeTab === 'completed' && 'Services that have been successfully completed'}
                {activeTab === 'cancelled' && 'Bookings that were cancelled or rejected'}
              </p>
            </motion.div>

            <div className="space-y-4">
            {currentBookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 hover:border-[#FF6A3D]/50 transition-all cursor-pointer"
                onClick={() => navigate(`/consumer/bookings/${booking.id}`)}
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Service Image */}
                  <div className="w-full md:w-32 h-32 bg-gray-100 dark:bg-[#2A2D3A] rounded-lg overflow-hidden flex-shrink-0">
                    {booking.service?.images?.[0] ? (
                      <img
                        src={booking.service.images[0]}
                        alt={booking.service.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Calendar className="w-8 h-8 text-gray-600" />
                      </div>
                    )}
                  </div>

                  {/* Booking Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                          {booking.service?.title || 'Service'}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Booking ID: #{booking.id}
                        </p>
                      </div>
                      {getStatusBadge(booking.status)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <User className="w-4 h-4 text-[#FF6A3D]" />
                        <span>{booking.provider?.user?.name || 'Provider'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Calendar className="w-4 h-4 text-[#FF6A3D]" />
                        <span>
                          {new Date(booking.scheduledDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Clock className="w-4 h-4 text-[#FF6A3D]" />
                        <span>{booking.scheduledTime}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <IndianRupee  className="w-4 h-4 text-[#FF6A3D]" />
                        <span className="font-semibold">
                          {booking.totalAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/consumer/bookings/${booking.id}`);
                        }}
                        className="px-4 py-2 bg-gray-100 text-black dark:bg-[#1E2029] hover:bg-gray-200 dark:hover:bg-[#252834] text-gray-900 dark:text-white text-sm font-medium rounded-lg transition-colors border border-gray-200 dark:border-[#2A2D3A]"
                      >
                        View Details
                      </button>
                      {booking.status === 'COMPLETED' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookAgain(booking);
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Book Again
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              {/* Page Info */}
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredBookings.length)} of {filteredBookings.length} bookings
              </div>

              {/* Pagination Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-gray-200 dark:disabled:hover:border-[#2A2D3A]"
                >
                  Previous
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    // Show first page, last page, current page, and pages around current
                    const showPage =
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1);

                    const showEllipsisBefore = page === currentPage - 2 && currentPage > 3;
                    const showEllipsisAfter = page === currentPage + 2 && currentPage < totalPages - 2;

                    if (showEllipsisBefore || showEllipsisAfter) {
                      return (
                        <span
                          key={page}
                          className="px-3 py-2 text-gray-500 dark:text-gray-400"
                        >
                          ...
                        </span>
                      );
                    }

                    if (!showPage) return null;

                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`
                          px-4 py-2 rounded-lg font-medium transition-colors
                          ${
                            currentPage === page
                              ? 'bg-[#FF6A3D] text-white'
                              : 'bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] text-gray-900 dark:text-white hover:border-[#FF6A3D]'
                          }
                        `}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-gray-200 dark:disabled:hover:border-[#2A2D3A]"
                >
                  Next
                </button>
              </div>
            </motion.div>
          )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;
