import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { userManagementService } from '../../services/userManagement.service';

// ─── Types ────────────────────────────────────────────────────────────────────

interface UserDetail {
  id: number;
  name: string;
  email: string;
  role: string;
  phoneNumber: string | null;
  city: string | null;
  profilePhoto: string | null;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  lastLogin: string | null;
  provider?: {
    id: number;
    skillLevel: string;
    confidenceScore: number;
    commissionRate: number;
    totalServices: number;
    achievements: { id: number; type: string; earnedAt: string }[];
    bookings: BookingRow[];
  };
  consumerBookings?: BookingRow[];
}

interface BookingRow {
  id: number;
  status: string;
  scheduledDate: string;
  totalAmount: number;
  finalPayableAmount: number | null;
  service: { title: string; category: { name: string } };
  consumer?: { name: string; email: string };
  provider?: { user: { name: string } };
}

interface ConsumerStats {
  totalBookings: number;
  totalSpent: number;
  loyaltyPoints: number;
  lastBooking: { createdAt: string; status: string } | null;
}

interface ProviderStats {
  confidenceScore: number;
  skillLevel: string;
  totalServices: number;
  commissionRate: number;
  totalEarnings: number;
  achievements: { id: number; type: string; earnedAt: string }[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ACHIEVEMENT_LABELS: Record<string, string> = {
  FIRST_SERVICE: '🥇 First Service',
  TEN_SERVICES: '🔟 10 Services',
  FIFTY_SERVICES: '🏆 50 Services',
  FIVE_STAR_STREAK: '⭐ 5-Star Streak',
  ZERO_CANCELLATIONS: '✅ Zero Cancellations',
};

const SKILL_COLORS: Record<string, string> = {
  BRONZE: 'text-orange-400 bg-orange-500/10',
  SILVER: 'text-gray-400 bg-gray-500/10',
  GOLD: 'text-yellow-400 bg-yellow-500/10',
  PLATINUM: 'text-cyan-400 bg-cyan-500/10',
  DIAMOND: 'text-blue-400 bg-blue-500/10',
};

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
    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${map[status] ?? 'bg-gray-500/10 text-gray-400'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  confirmClass: string;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({ title, message, confirmLabel, confirmClass, isLoading, onConfirm, onCancel }: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={!isLoading ? onCancel : undefined} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }} transition={{ duration: 0.15 }}
        className="relative bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl shadow-xl w-full max-w-md p-6">
        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-[#A1A1AA] text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-[#0F1014] text-gray-700 dark:text-[#A1A1AA] rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={isLoading}
            className={`flex-1 px-4 py-2.5 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${confirmClass}`}>
            {isLoading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
            {isLoading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<UserDetail | null>(null);
  const [consumerStats, setConsumerStats] = useState<ConsumerStats | null>(null);
  const [providerStats, setProviderStats] = useState<ProviderStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [notes, setNotes] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);

  const [modal, setModal] = useState<'toggle' | 'delete' | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  useEffect(() => {
    if (id) loadUser();
  }, [id]);

  const loadUser = async () => {
    try {
      setIsLoading(true);
      const res = await userManagementService.getUserDetail(Number(id));
      setUser(res.data.user);
      setConsumerStats(res.data.consumerStats);
      setProviderStats(res.data.providerStats);
      // Load saved notes from localStorage (simple local persistence)
      const saved = localStorage.getItem(`admin_notes_user_${id}`);
      if (saved) setNotes(saved);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load user');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = async () => {
    setIsActionLoading(true);
    try {
      const res = await userManagementService.toggleUser(Number(id));
      toast.success(res.message);
      setModal(null);
      loadUser();
    } catch (e: any) {
      toast.error(e.message || 'Failed to update user');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsActionLoading(true);
    try {
      await userManagementService.deleteUser(Number(id));
      toast.success('Account deactivated');
      setModal(null);
      navigate('/admin/users');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete user');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSaveNotes = () => {
    localStorage.setItem(`admin_notes_user_${id}`, notes);
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <div className="w-8 h-8 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-24 text-gray-500 dark:text-[#A1A1AA]">User not found.</div>
    );
  }

  const bookings = user.role === 'PROVIDER'
    ? (user.provider?.bookings ?? [])
    : (user.consumerBookings ?? []);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Confirm Modals */}
      <AnimatePresence>
        {modal === 'toggle' && (
          <ConfirmModal
            title={user.isActive ? 'Deactivate Account' : 'Activate Account'}
            message={`Are you sure you want to ${user.isActive ? 'deactivate' : 'activate'} ${user.name}'s account?`}
            confirmLabel={user.isActive ? 'Deactivate' : 'Activate'}
            confirmClass={user.isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}
            isLoading={isActionLoading}
            onConfirm={handleToggle}
            onCancel={() => !isActionLoading && setModal(null)}
          />
        )}
        {modal === 'delete' && (
          <ConfirmModal
            title="Delete Account"
            message={`This will permanently deactivate ${user.name}'s account. They will be redirected to the blocked page on next login.`}
            confirmLabel="Delete Account"
            confirmClass="bg-red-500 hover:bg-red-600"
            isLoading={isActionLoading}
            onConfirm={handleDelete}
            onCancel={() => !isActionLoading && setModal(null)}
          />
        )}
      </AnimatePresence>

      {/* Back */}
      <button onClick={() => navigate('/admin/users')}
        className="flex items-center gap-2 text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white transition-colors text-sm">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Users
      </button>

      {/* Profile Card */}
      <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {user.profilePhoto ? (
              <img src={user.profilePhoto} alt={user.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-gray-200 dark:border-[#2A2D3A]" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FF6A3D] to-[#FF8C61] flex items-center justify-center text-white text-2xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{user.name}</h1>
              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                user.isActive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
              }`}>
                {user.isActive ? 'Active' : 'Inactive'}
              </span>
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-purple-500/10 text-purple-400">
                {user.role.replace('_', ' ')}
              </span>
              {user.isVerified && (
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-500/10 text-blue-400">Verified</span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 mt-3 text-sm">
              <div className="flex items-center gap-2 text-gray-500 dark:text-[#A1A1AA]">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                <span className="truncate">{user.email}</span>
              </div>
              {user.phoneNumber && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-[#A1A1AA]">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                  <span>{user.phoneNumber}</span>
                </div>
              )}
              {user.city && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-[#A1A1AA]">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  <span>{user.city}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-gray-500 dark:text-[#A1A1AA]">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
              {user.lastLogin && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-[#A1A1AA]">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  <span>Last login {new Date(user.lastLogin).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Admin Actions */}
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button onClick={() => setModal('toggle')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                user.isActive
                  ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                  : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
              }`}>
              {user.isActive ? 'Deactivate' : 'Activate'}
            </button>
            <button onClick={() => setModal('delete')}
              className="px-4 py-2 bg-red-500/10 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors">
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      {consumerStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Bookings', value: consumerStats.totalBookings },
            { label: 'Total Spent', value: `₹${consumerStats.totalSpent.toFixed(0)}` },
            { label: 'Loyalty Points', value: consumerStats.loyaltyPoints.toLocaleString() },
            { label: 'Last Booking', value: consumerStats.lastBooking ? new Date(consumerStats.lastBooking.createdAt).toLocaleDateString() : 'N/A' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-4">
              <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mb-1">{label}</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{value}</p>
            </div>
          ))}
        </div>
      )}

      {providerStats && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Confidence Score', value: `${providerStats.confidenceScore.toFixed(1)}%` },
              { label: 'Total Services', value: providerStats.totalServices },
              { label: 'Total Earnings', value: `₹${providerStats.totalEarnings.toFixed(0)}` },
              { label: 'Commission Rate', value: `${providerStats.commissionRate}%` },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-4">
                <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mb-1">{label}</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{value}</p>
              </div>
            ))}
          </div>

          {/* Skill Level + Achievements */}
          <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${SKILL_COLORS[providerStats.skillLevel] ?? 'bg-gray-500/10 text-gray-400'}`}>
                {providerStats.skillLevel}
              </span>
              <span className="text-sm text-gray-500 dark:text-[#A1A1AA]">Skill Level</span>
            </div>
            {providerStats.achievements.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {providerStats.achievements.map(a => (
                  <span key={a.id} className="px-3 py-1.5 bg-[#2EE6A6]/10 text-[#2EE6A6] rounded-lg text-xs font-medium">
                    {ACHIEVEMENT_LABELS[a.type] ?? a.type}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-[#A1A1AA]">No achievements yet</p>
            )}
          </div>
        </div>
      )}

      {/* Booking / Service History */}
      <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-[#2A2D3A]">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {user.role === 'PROVIDER' ? 'Recent Service Bookings' : 'Recent Bookings'} (last 10)
          </h2>
        </div>
        {bookings.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-[#A1A1AA] text-sm">No bookings found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-[#0F1014]">
                <tr>
                  {['ID', 'Service', user.role === 'PROVIDER' ? 'Consumer' : 'Provider', 'Date', 'Amount', 'Status'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[#2A2D3A]">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-[#252730] transition-colors">
                    <td className="px-5 py-3 text-sm font-mono text-gray-900 dark:text-white">#{b.id}</td>
                    <td className="px-5 py-3">
                      <p className="text-sm text-gray-900 dark:text-white">{b.service.title}</p>
                      <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{b.service.category.name}</p>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-900 dark:text-white">
                      {user.role === 'PROVIDER' ? b.consumer?.name : b.provider?.user.name ?? '—'}
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-500 dark:text-[#A1A1AA] whitespace-nowrap">
                      {new Date(b.scheduledDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-sm text-[#2EE6A6] font-semibold">
                      ₹{(b.finalPayableAmount ?? b.totalAmount).toFixed(0)}
                    </td>
                    <td className="px-5 py-3">{statusBadge(b.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Admin Notes */}
      <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-5">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Admin Notes</h2>
        <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mb-2">Internal notes — not visible to the user.</p>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={4}
          placeholder="Add internal notes about this user..."
          className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-[#A1A1AA] text-sm focus:outline-none focus:border-[#FF6A3D] resize-none"
        />
        <div className="flex items-center justify-between mt-3">
          <span className={`text-xs transition-opacity ${notesSaved ? 'text-[#2EE6A6] opacity-100' : 'opacity-0'}`}>
            ✓ Notes saved
          </span>
          <button onClick={handleSaveNotes}
            className="px-4 py-2 bg-[#FF6A3D] text-white rounded-lg text-sm font-medium hover:bg-[#e55a2b] transition-colors">
            Save Notes
          </button>
        </div>
      </div>
    </div>
  );
}
