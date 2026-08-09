import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { adminBookingService, type AdminBooking, type BookingFilters } from '../../services/adminBooking.service';

// ─── Status helpers ───────────────────────────────────────────────────────────

const BOOKING_STATUSES = ['ALL', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED'] as const;
type StatusFilter = typeof BOOKING_STATUSES[number];

const REFUND_REASONS = [
  'Service not delivered',
  'Poor quality service',
  'Provider no-show',
  'Duplicate payment',
  'Consumer cancellation',
  'Dispute resolution',
  'Other',
];

function statusBadge(status: string) {
  const map: Record<string, string> = {
    PENDING: 'bg-yellow-500/10 text-yellow-400',
    ACCEPTED: 'bg-blue-500/10 text-blue-400',
    IN_PROGRESS: 'bg-purple-500/10 text-purple-400',
    COMPLETED: 'bg-green-500/10 text-green-400',
    CANCELLED: 'bg-gray-500/10 text-gray-400',
    DISPUTED: 'bg-red-500/10 text-red-400',
  };
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${map[status] ?? 'bg-gray-500/10 text-gray-400'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

function paymentBadge(status: string) {
  const map: Record<string, string> = {
    PENDING: 'bg-yellow-500/10 text-yellow-400',
    PAID: 'bg-green-500/10 text-green-400',
    FAILED: 'bg-red-500/10 text-red-400',
    REFUNDED: 'bg-blue-500/10 text-blue-400',
    PARTIALLY_REFUNDED: 'bg-orange-500/10 text-orange-400',
  };
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${map[status] ?? 'bg-gray-500/10 text-gray-400'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

function verdictBadge(verdict: string) {
  const map: Record<string, string> = {
    EXCELLENT: 'bg-green-500/10 text-green-400',
    GOOD: 'bg-blue-500/10 text-blue-400',
    ACCEPTABLE: 'bg-yellow-500/10 text-yellow-400',
    NEEDS_IMPROVEMENT: 'bg-red-500/10 text-red-400',
  };
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${map[verdict] ?? 'bg-gray-500/10 text-gray-400'}`}>
      {verdict.replace('_', ' ')}
    </span>
  );
}

// ─── Refund Modal ─────────────────────────────────────────────────────────────

interface RefundModalProps {
  booking: AdminBooking;
  onClose: () => void;
  onSuccess: () => void;
}

function RefundModal({ booking, onClose, onSuccess }: RefundModalProps) {
  const [refundType, setRefundType] = useState<'full' | 'partial'>('full');
  const [partialMode, setPartialMode] = useState<'percent' | 'amount'>('percent');
  const [partialValue, setPartialValue] = useState('');
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const totalPaid = booking.finalPayableAmount ?? booking.totalAmount;

  const computedAmount = (() => {
    if (refundType === 'full') return totalPaid;
    const val = parseFloat(partialValue) || 0;
    if (partialMode === 'percent') return Math.min((val / 100) * totalPaid, totalPaid);
    return Math.min(val, totalPaid);
  })();

  const handleSubmit = async () => {
    if (!reason) { toast.error('Please select a reason'); return; }
    if (computedAmount <= 0) { toast.error('Refund amount must be greater than 0'); return; }
    setIsLoading(true);
    try {
      await adminBookingService.refundBooking(booking.id, { refundAmount: computedAmount, reason });
      toast.success('Refund processed successfully');
      onSuccess();
      onClose();
    } catch (e: any) {
      toast.error(e.message || 'Failed to process refund');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={!isLoading ? onClose : undefined} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }} transition={{ duration: 0.15 }}
        className="relative bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl shadow-xl w-full max-w-md p-6">

        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Issue Refund</h3>
        <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-5">
          Booking #{booking.id} · Total paid: <span className="text-[#2EE6A6] font-semibold">₹{totalPaid.toFixed(2)}</span>
        </p>

        {/* Refund type */}
        <div className="flex gap-3 mb-4">
          {(['full', 'partial'] as const).map(t => (
            <button key={t} onClick={() => setRefundType(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                refundType === t ? 'bg-[#FF6A3D] text-white' : 'bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white'
              }`}>
              {t === 'full' ? 'Full Refund' : 'Partial Refund'}
            </button>
          ))}
        </div>

        {/* Partial controls */}
        {refundType === 'partial' && (
          <div className="mb-4 space-y-3">
            <div className="flex gap-2">
              {(['percent', 'amount'] as const).map(m => (
                <button key={m} onClick={() => setPartialMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    partialMode === m ? 'bg-[#2EE6A6]/20 text-[#2EE6A6]' : 'bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA]'
                  }`}>
                  {m === 'percent' ? '% Percentage' : '₹ Amount'}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-[#A1A1AA] text-sm">
                {partialMode === 'percent' ? '%' : '₹'}
              </span>
              <input type="number" min="0" max={partialMode === 'percent' ? 100 : totalPaid}
                value={partialValue} onChange={e => setPartialValue(e.target.value)}
                placeholder={partialMode === 'percent' ? '0–100' : `0–${totalPaid}`}
                className="w-full pl-8 pr-4 py-2 bg-gray-50 dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6A3D]" />
            </div>
          </div>
        )}

        {/* Computed amount preview */}
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#0F1014] rounded-lg mb-4">
          <span className="text-sm text-gray-500 dark:text-[#A1A1AA]">Refund amount</span>
          <span className="text-[#2EE6A6] font-bold text-lg">₹{computedAmount.toFixed(2)}</span>
        </div>

        {/* Reason */}
        <div className="mb-5">
          <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1.5 block">Reason <span className="text-red-400">*</span></label>
          <select value={reason} onChange={e => setReason(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-[#FF6A3D]">
            <option value="">Select a reason...</option>
            {REFUND_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-[#0F1014] text-gray-700 dark:text-[#A1A1AA] rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={isLoading || computedAmount <= 0 || !reason}
            className="flex-1 px-4 py-2.5 bg-[#FF6A3D] text-white rounded-lg text-sm font-medium hover:bg-[#e55a2b] transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {isLoading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
            {isLoading ? 'Processing...' : 'Confirm Refund'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Detail Panel ─────────────────────────────────────────────────────────────

interface DetailPanelProps {
  booking: AdminBooking;
  onClose: () => void;
}

function DetailPanel({ booking, onClose }: DetailPanelProps) {
  const brief = booking.smartBriefData as any;

  const timeline = [
    { label: 'Booking Created', date: booking.createdAt, done: true },
    { label: 'Accepted', date: null, done: ['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(booking.status) },
    { label: 'In Progress', date: null, done: ['IN_PROGRESS', 'COMPLETED'].includes(booking.status) },
    { label: 'Completed', date: null, done: booking.status === 'COMPLETED' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="relative w-full max-w-lg bg-white dark:bg-[#1E1F26] border-l border-gray-200 dark:border-[#2A2D3A] h-full overflow-y-auto shadow-2xl">

        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-[#1E1F26] border-b border-gray-200 dark:border-[#2A2D3A] px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Booking #{booking.id}</h2>
            <div className="flex gap-2 mt-1">{statusBadge(booking.status)}{paymentBadge(booking.paymentStatus)}</div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2A2D3A] transition-colors text-gray-500 dark:text-[#A1A1AA]">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Parties */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-[#0F1014] rounded-xl">
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mb-1">Consumer</p>
              <p className="text-gray-900 dark:text-white font-medium">{booking.consumer.name}</p>
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.consumer.email}</p>
              {booking.consumer.phoneNumber && <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.consumer.phoneNumber}</p>}
            </div>
            <div className="p-4 bg-gray-50 dark:bg-[#0F1014] rounded-xl">
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mb-1">Provider</p>
              <p className="text-gray-900 dark:text-white font-medium">{booking.provider.user.name}</p>
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.provider.user.email}</p>
            </div>
          </div>

          {/* Service & Payment */}
          <div className="p-4 bg-gray-50 dark:bg-[#0F1014] rounded-xl space-y-2">
            <p className="text-xs text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wide font-medium">Service & Payment</p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-[#A1A1AA]">Service</span>
              <span className="text-gray-900 dark:text-white font-medium">{booking.service.title}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-[#A1A1AA]">Category</span>
              <span className="text-gray-900 dark:text-white">{booking.service.category.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-[#A1A1AA]">Scheduled</span>
              <span className="text-gray-900 dark:text-white">{new Date(booking.scheduledDate).toLocaleDateString()} · {booking.scheduledTime}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-[#A1A1AA]">Total Amount</span>
              <span className="text-[#2EE6A6] font-semibold">₹{(booking.finalPayableAmount ?? booking.totalAmount).toFixed(2)}</span>
            </div>
            {booking.paymentId && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Transaction ID</span>
                <span className="text-gray-900 dark:text-white font-mono text-xs">{booking.paymentId}</span>
              </div>
            )}
            {booking.razorpayOrderId && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Order ID</span>
                <span className="text-gray-900 dark:text-white font-mono text-xs">{booking.razorpayOrderId}</span>
              </div>
            )}
          </div>

          {/* Smart Brief */}
          {brief && Object.keys(brief).length > 0 && (
            <div className="p-4 bg-gray-50 dark:bg-[#0F1014] rounded-xl space-y-2">
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wide font-medium">Smart Brief Answers</p>
              {brief.spaceSize && <div className="flex justify-between text-sm"><span className="text-gray-500 dark:text-[#A1A1AA]">Space Size</span><span className="text-gray-900 dark:text-white">{brief.spaceSize}</span></div>}
              {brief.requirements && Array.isArray(brief.requirements) && brief.requirements.length > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-[#A1A1AA]">Requirements</span>
                  <span className="text-gray-900 dark:text-white text-right">{brief.requirements.join(', ')}</span>
                </div>
              )}
              {brief.serviceHistory && <div className="flex justify-between text-sm"><span className="text-gray-500 dark:text-[#A1A1AA]">Service History</span><span className="text-gray-900 dark:text-white">{brief.serviceHistory}</span></div>}
              {brief.desiredOutcome && <div className="flex justify-between text-sm"><span className="text-gray-500 dark:text-[#A1A1AA]">Desired Outcome</span><span className="text-gray-900 dark:text-white">{brief.desiredOutcome}</span></div>}
            </div>
          )}

          {/* Timeline */}
          <div className="p-4 bg-gray-50 dark:bg-[#0F1014] rounded-xl">
            <p className="text-xs text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wide font-medium mb-3">Timeline</p>
            <div className="space-y-3">
              {timeline.map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${step.done ? 'bg-[#2EE6A6]/20' : 'bg-gray-200 dark:bg-[#2A2D3A]'}`}>
                    {step.done
                      ? <svg className="w-3.5 h-3.5 text-[#2EE6A6]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>
                      : <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-600" />
                    }
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${step.done ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600'}`}>{step.label}</p>
                    {step.date && <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{new Date(step.date).toLocaleString()}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quality Audit */}
          {booking.qualityAudit && (
            <div className="p-4 bg-gray-50 dark:bg-[#0F1014] rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wide font-medium">Quality Audit</p>
                {verdictBadge(booking.qualityAudit.verdict)}
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[
                  ['Cleanliness', booking.qualityAudit.cleanliness],
                  ['Timeliness', booking.qualityAudit.timeliness],
                  ['Professionalism', booking.qualityAudit.professionalism],
                  ['Completeness', booking.qualityAudit.completeness],
                ].map(([label, score]) => (
                  <div key={label as string} className="flex justify-between">
                    <span className="text-gray-500 dark:text-[#A1A1AA]">{label}</span>
                    <span className="text-gray-900 dark:text-white font-medium">{score}/5</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm border-t border-gray-200 dark:border-[#2A2D3A] pt-2">
                <span className="text-gray-500 dark:text-[#A1A1AA]">Overall Rating</span>
                <span className="text-[#2EE6A6] font-semibold">{booking.qualityAudit.overallRating}/5 ({booking.qualityAudit.averageScore.toFixed(1)} avg)</span>
              </div>
              {booking.qualityAudit.review && (
                <p className="text-sm text-gray-700 dark:text-gray-300 italic">"{booking.qualityAudit.review}"</p>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BookingManagementPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);
  const [refundBooking, setRefundBooking] = useState<AdminBooking | null>(null);
  const [flaggingId, setFlaggingId] = useState<number | null>(null);

  const loadBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      const filters: BookingFilters = { page: currentPage, limit: 15 };
      if (searchQuery) filters.search = searchQuery;
      if (statusFilter !== 'ALL') filters.status = statusFilter;
      if (dateFrom) filters.dateFrom = dateFrom;
      if (dateTo) filters.dateTo = dateTo;

      const response = await adminBookingService.getBookings(filters);
      setBookings(response.data?.bookings ?? []);
      setTotalPages(response.data?.pagination?.totalPages ?? 1);
      setTotalCount(response.data?.pagination?.total ?? 0);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, searchQuery, statusFilter, dateFrom, dateTo]);

  useEffect(() => { loadBookings(); }, [loadBookings]);

  const handleFlagDispute = async (booking: AdminBooking) => {
    setFlaggingId(booking.id);
    try {
      await adminBookingService.flagDispute(booking.id, 'Flagged by admin for review');
      toast.success(`Booking #${booking.id} flagged as disputed`);
      loadBookings();
    } catch (e: any) {
      toast.error(e.message || 'Failed to flag dispute');
    } finally {
      setFlaggingId(null);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Modals */}
      <AnimatePresence>
        {selectedBooking && (
          <DetailPanel booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
        )}
        {refundBooking && (
          <RefundModal booking={refundBooking} onClose={() => setRefundBooking(null)} onSuccess={loadBookings} />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Booking Management</h1>
          <p className="text-gray-500 dark:text-[#A1A1AA] mt-1">
            {totalCount > 0 ? `${totalCount} total bookings` : 'Manage all platform bookings'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-4 space-y-4">
        {/* Status tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {BOOKING_STATUSES.map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setCurrentPage(1); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                statusFilter === s
                  ? 'bg-[#FF6A3D] text-white'
                  : 'bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white'
              }`}>
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Search + date filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input type="text" placeholder="Search by booking ID, consumer, provider, or service..."
              value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full px-4 py-2 pl-10 bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D]" />
            <svg className="w-5 h-5 text-gray-500 dark:text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div className="flex gap-2">
            <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#FF6A3D]" />
            <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#FF6A3D]" />
            {(searchQuery || statusFilter !== 'ALL' || dateFrom || dateTo) && (
              <button onClick={resetFilters}
                className="px-3 py-2 bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA] rounded-lg text-sm hover:text-gray-900 dark:hover:text-white transition-colors whitespace-nowrap">
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-16 text-center">
          <svg className="w-16 h-16 text-gray-400 dark:text-[#A1A1AA] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-gray-500 dark:text-[#A1A1AA] mb-3">No bookings found</p>
          {(searchQuery || statusFilter !== 'ALL' || dateFrom || dateTo) && (
            <button onClick={resetFilters} className="text-[#FF6A3D] text-sm hover:underline">Clear filters</button>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-[#0F1014]">
                <tr>
                  {['Booking ID', 'Consumer', 'Provider', 'Service', 'Scheduled Date', 'Amount', 'Payment', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-medium text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[#2A2D3A]">
                {bookings.map(booking => (
                  <motion.tr key={booking.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="hover:bg-gray-50 dark:hover:bg-[#252730] transition-colors">
                    <td className="px-5 py-4">
                      <span className="text-gray-900 dark:text-white font-mono text-sm font-semibold">#{booking.id}</span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-gray-900 dark:text-white text-sm font-medium">{booking.consumer.name}</p>
                      <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.consumer.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-gray-900 dark:text-white text-sm">{booking.provider.user.name}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-gray-900 dark:text-white text-sm">{booking.service.title}</p>
                      <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.service.category.name}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="text-gray-900 dark:text-white text-sm">{new Date(booking.scheduledDate).toLocaleDateString()}</p>
                      <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{booking.scheduledTime}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[#2EE6A6] font-semibold text-sm">₹{(booking.finalPayableAmount ?? booking.totalAmount).toFixed(0)}</span>
                    </td>
                    <td className="px-5 py-4">{paymentBadge(booking.paymentStatus)}</td>
                    <td className="px-5 py-4">{statusBadge(booking.status)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        {/* View Details */}
                        <button onClick={() => setSelectedBooking(booking)} title="View Details"
                          className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>

                        {/* Mark Disputed */}
                        {booking.status !== 'DISPUTED' && booking.status !== 'CANCELLED' && (
                          <button onClick={() => handleFlagDispute(booking)} title="Mark Disputed"
                            disabled={flaggingId === booking.id}
                            className="p-1.5 bg-orange-500/10 text-orange-400 rounded-lg hover:bg-orange-500/20 transition-colors disabled:opacity-50">
                            {flaggingId === booking.id
                              ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                              : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                                </svg>
                            }
                          </button>
                        )}

                        {/* Issue Refund */}
                        {booking.paymentStatus === 'PAID' && (
                          <button onClick={() => setRefundBooking(booking)} title="Issue Refund"
                            className="p-1.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-[#2A2D3A]">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-100 dark:bg-[#0F1014] text-gray-900 dark:text-white border border-gray-200 dark:border-none rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors text-sm">
                Previous
              </button>
              <span className="text-gray-500 dark:text-[#A1A1AA] text-sm">Page {currentPage} of {totalPages}</span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-100 dark:bg-[#0F1014] text-gray-900 dark:text-white border border-gray-200 dark:border-none rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors text-sm">
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
