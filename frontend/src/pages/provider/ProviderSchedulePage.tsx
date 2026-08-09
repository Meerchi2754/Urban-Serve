import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  List,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Phone,
  CheckCircle,
  Loader2,
  AlertCircle,
  IndianRupee,
} from 'lucide-react';
import { providerScheduleService, type CalendarEvent, type ScheduleStats } from '../../services/providerSchedule.service';
import toast from 'react-hot-toast';

type ViewMode = 'calendar' | 'list';

const ProviderSchedulePage: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [stats, setStats] = useState<ScheduleStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    fetchSchedule();
  }, [currentMonth, currentYear]);

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      const data = await providerScheduleService.getSchedule(currentMonth, currentYear);
      setEvents(data.events);
      setStats(data.stats);
    } catch (error: any) {
      console.error('Failed to fetch schedule:', error);
      toast.error('Failed to load schedule');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteBooking = async (bookingId: number) => {
    try {
      await providerScheduleService.completeBooking(bookingId);
      toast.success('Booking marked as complete');
      fetchSchedule();
    } catch (error: any) {
      console.error('Failed to complete booking:', error);
      toast.error(error.response?.data?.message || 'Failed to complete booking');
    }
  };

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const getMonthName = (month: number) => {
    const date = new Date(currentYear, month - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const getDaysInMonth = () => {
    return new Date(currentYear, currentMonth, 0).getDate();
  };

  const getFirstDayOfMonth = () => {
    return new Date(currentYear, currentMonth - 1, 1).getDay();
  };

  const getEventsForDate = (day: number) => {
    return events.filter((event) => {
      const eventDate = new Date(event.start);
      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() + 1 === currentMonth &&
        eventDate.getFullYear() === currentYear
      );
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'ACCEPTED':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'IN_PROGRESS':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'COMPLETED':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 dark:text-gray-400 border-gray-500/20';
    }
  };

  const renderCalendarView = () => {
    const daysInMonth = getDaysInMonth();
    const firstDay = getFirstDayOfMonth();
    const days = [];

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26]" />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = getEventsForDate(day);
      const isToday =
        day === new Date().getDate() &&
        currentMonth === new Date().getMonth() + 1 &&
        currentYear === new Date().getFullYear();

      days.push(
        <div
          key={day}
          className={`h-24 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] p-2 overflow-hidden hover:bg-gray-100 dark:bg-[#1E2029] transition-colors cursor-pointer ${
            isToday ? 'ring-2 ring-[#FF6A3D]' : ''
          }`}
          onClick={() => setSelectedDate(new Date(currentYear, currentMonth - 1, day))}
        >
          <div className={`text-sm font-medium mb-1 ${isToday ? 'text-[#FF6A3D]' : 'text-gray-500 dark:text-gray-400'}`}>
            {day}
          </div>
          <div className="space-y-1">
            {dayEvents.slice(0, 2).map((event) => (
              <div
                key={event.id}
                className={`text-xs px-1 py-0.5 rounded truncate ${getStatusColor(event.status)}`}
              >
                {event.time} - {event.title}
              </div>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-gray-500">+{dayEvents.length - 2} more</div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-7 gap-px bg-gray-100 dark:bg-[#1E1F26]">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="bg-[#0F1014] p-3 text-center text-sm font-medium text-gray-500 dark:text-gray-400">
            {day}
          </div>
        ))}
        {days}
      </div>
    );
  };

  const renderListView = () => {
    const sortedEvents = [...events].sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
    );

    if (sortedEvents.length === 0) {
      return (
        <div className="text-center py-12">
          <CalendarIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-2">No bookings this month</p>
          <p className="text-sm text-gray-500">Your schedule is clear!</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {sortedEvents.map((event) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 hover:border-[#FF6A3D]/30 transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{event.title}</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                      event.status
                    )}`}
                  >
                    {event.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{event.category}</p>
              </div>
              {event.status === 'IN_PROGRESS' && (
                <button
                  onClick={() => handleCompleteBooking(event.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Mark Complete</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-gray-300">
                <CalendarIcon className="w-4 h-4 text-gray-500" />
                <span className="text-sm">
                  {new Date(event.start).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm">{event.time}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Phone className="w-4 h-4 text-gray-500" />
                <span className="text-sm">{event.consumer} - {event.consumerPhone}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-sm">{event.location}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <IndianRupee  className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">₹{event.amount}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0D14] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D14] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Schedule Calendar</h1>
            <p className="text-gray-500 dark:text-gray-400">Manage your bookings and appointments</p>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg p-1">
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-[#FF6A3D] text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span className="text-sm font-medium">Calendar</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#FF6A3D] text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
              <span className="text-sm font-medium">List</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
            <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
            <div className="bg-white dark:bg-[#151821] border border-yellow-500/20 rounded-xl p-4">
              <p className="text-sm text-yellow-400 mb-1">Pending</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
            </div>
            <div className="bg-white dark:bg-[#151821] border border-blue-500/20 rounded-xl p-4">
              <p className="text-sm text-blue-400 mb-1">Accepted</p>
              <p className="text-2xl font-bold text-blue-400">{stats.accepted}</p>
            </div>
            <div className="bg-white dark:bg-[#151821] border border-purple-500/20 rounded-xl p-4">
              <p className="text-sm text-purple-400 mb-1">In Progress</p>
              <p className="text-2xl font-bold text-purple-400">{stats.inProgress}</p>
            </div>
            <div className="bg-white dark:bg-[#151821] border border-green-500/20 rounded-xl p-4">
              <p className="text-sm text-green-400 mb-1">Completed</p>
              <p className="text-2xl font-bold text-green-400">{stats.completed}</p>
            </div>
            <div className="bg-gradient-to-br from-[#FF6A3D] to-[#FF8A5D] rounded-xl p-4">
              <p className="text-sm text-gray-900 dark:text-white/80 mb-1">Revenue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">₹{stats.totalRevenue}</p>
            </div>
          </div>
        )}

        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handlePrevMonth}
            className="p-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#FF6A3D] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{getMonthName(currentMonth)}</h2>
          <button
            onClick={handleNextMonth}
            className="p-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-[#FF6A3D] transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Calendar or List View */}
        <div className="bg-[#0F1014] rounded-xl overflow-hidden">
          {viewMode === 'calendar' ? renderCalendarView() : renderListView()}
        </div>

        {/* Selected Date Details */}
        {selectedDate && viewMode === 'calendar' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </h3>
              <button
                onClick={() => setSelectedDate(null)}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-white transition-colors"
              >
                Close
              </button>
            </div>
            <div className="space-y-3">
              {getEventsForDate(selectedDate.getDate()).map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between p-4 bg-gray-100 dark:bg-[#1E2029] rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-gray-900 dark:text-white font-medium">{event.time}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(
                          event.status
                        )}`}
                      >
                        {event.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{event.title}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {event.consumer} • {event.location}
                    </p>
                  </div>
                  {event.status === 'IN_PROGRESS' && (
                    <button
                      onClick={() => handleCompleteBooking(event.id)}
                      className="px-3 py-1.5 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 transition-colors text-sm"
                    >
                      Complete
                    </button>
                  )}
                </div>
              ))}
              {getEventsForDate(selectedDate.getDate()).length === 0 && (
                <p className="text-center text-gray-500 py-4">No bookings on this day</p>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProviderSchedulePage;
