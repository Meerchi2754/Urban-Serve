import { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import toast from 'react-hot-toast';
import { adminAnalyticsService } from '../../services/adminAnalytics.service';

// ─── Colour palette ───────────────────────────────────────────────────────────
const COLORS = ['#FF6A3D', '#2EE6A6', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444'];
const VERDICT_COLORS: Record<string, string> = {
  EXCELLENT: '#2EE6A6',
  GOOD: '#3B82F6',
  ACCEPTABLE: '#F59E0B',
  NEEDS_IMPROVEMENT: '#EF4444',
};
const STATUS_COLORS: Record<string, string> = {
  COMPLETED: '#2EE6A6',
  PENDING: '#F59E0B',
  ACCEPTED: '#3B82F6',
  IN_PROGRESS: '#8B5CF6',
  CANCELLED: '#6B7280',
  DISPUTED: '#EF4444',
};
const SKILL_COLORS: Record<string, string> = {
  BRONZE: 'text-orange-400 bg-orange-500/10',
  SILVER: 'text-gray-400 bg-gray-500/10',
  GOLD: 'text-yellow-400 bg-yellow-500/10',
  PLATINUM: 'text-cyan-400 bg-cyan-500/10',
  DIAMOND: 'text-blue-400 bg-blue-500/10',
};

// ─── Shared chart tooltip style ───────────────────────────────────────────────
const tooltipStyle = {
  contentStyle: { backgroundColor: '#1E1F26', border: '1px solid #2A2D3A', borderRadius: '8px', color: '#fff' },
  labelStyle: { color: '#A1A1AA' },
};

// ─── Reusable card wrapper ────────────────────────────────────────────────────
function Card({ title, children, className = '' }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-5 ${className}`}>
      {title && <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>}
      {children}
    </div>
  );
}

function StatMini({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-gray-50 dark:bg-[#0F1014] rounded-xl p-4">
      <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mb-1">{label}</p>
      <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
      {sub && <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mt-0.5">{sub}</p>}
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex items-center justify-center h-48">
      <div className="w-7 h-7 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ─── Period selector ──────────────────────────────────────────────────────────
const PERIODS = [
  { label: '3M', value: 3 },
  { label: '6M', value: 6 },
  { label: '12M', value: 12 },
];

function PeriodSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {PERIODS.map(p => (
        <button key={p.value} onClick={() => onChange(p.value)}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
            value === p.value ? 'bg-[#FF6A3D] text-white' : 'bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white'
          }`}>
          {p.label}
        </button>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AnalyticsDashboardPage() {
  const [revenuePeriod, setRevenuePeriod] = useState(12);
  const [userPeriod, setUserPeriod] = useState(12);
  const [bookingPeriod, setBookingPeriod] = useState(6);
  const [qualityPeriod, setQualityPeriod] = useState(6);
  const [revenueToggle, setRevenueToggle] = useState<'gross' | 'net'>('gross');

  const [revenueData, setRevenueData] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [bookingData, setBookingData] = useState<any>(null);
  const [qualityData, setQualityData] = useState<any>(null);
  const [topPerformers, setTopPerformers] = useState<any[]>([]);

  const [loadingRevenue, setLoadingRevenue] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingQuality, setLoadingQuality] = useState(true);
  const [loadingTop, setLoadingTop] = useState(true);

  const fetchRevenue = useCallback(async () => {
    setLoadingRevenue(true);
    try { setRevenueData(await adminAnalyticsService.getRevenue(revenuePeriod)); }
    catch { toast.error('Failed to load revenue data'); }
    finally { setLoadingRevenue(false); }
  }, [revenuePeriod]);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try { setUserData(await adminAnalyticsService.getUsers(userPeriod)); }
    catch { toast.error('Failed to load user data'); }
    finally { setLoadingUsers(false); }
  }, [userPeriod]);

  const fetchBookings = useCallback(async () => {
    setLoadingBookings(true);
    try { setBookingData(await adminAnalyticsService.getBookings(bookingPeriod)); }
    catch { toast.error('Failed to load booking data'); }
    finally { setLoadingBookings(false); }
  }, [bookingPeriod]);

  const fetchQuality = useCallback(async () => {
    setLoadingQuality(true);
    try { setQualityData(await adminAnalyticsService.getQuality(qualityPeriod)); }
    catch { toast.error('Failed to load quality data'); }
    finally { setLoadingQuality(false); }
  }, [qualityPeriod]);

  const fetchTop = useCallback(async () => {
    setLoadingTop(true);
    try { setTopPerformers(await adminAnalyticsService.getTopPerformers()); }
    catch { toast.error('Failed to load top performers'); }
    finally { setLoadingTop(false); }
  }, []);

  useEffect(() => { fetchRevenue(); }, [fetchRevenue]);
  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => { fetchBookings(); }, [fetchBookings]);
  useEffect(() => { fetchQuality(); }, [fetchQuality]);
  useEffect(() => { fetchTop(); }, [fetchTop]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
        <p className="text-gray-500 dark:text-[#A1A1AA] mt-1">Platform-wide performance overview</p>
      </div>

      {/* ── Overview Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatMini label="Total GMV" value={revenueData ? `₹${(revenueData.summary.totalGmv / 1000).toFixed(1)}K` : '—'} sub="All paid bookings" />
        <StatMini label="Gross Revenue" value={revenueData ? `₹${(revenueData.summary.totalGross / 1000).toFixed(1)}K` : '—'} sub="Platform commission" />
        <StatMini label="Net Revenue" value={revenueData ? `₹${(revenueData.summary.totalNet / 1000).toFixed(1)}K` : '—'} sub="After loyalty deductions" />
        <StatMini label="Cancellation Rate" value={bookingData ? `${bookingData.cancellationRate}%` : '—'} sub={`of ${bookingData?.totalBookings ?? 0} bookings`} />
      </div>

      {/* ── Revenue Section ── */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Revenue</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Line chart */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Monthly Revenue</h3>
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  {(['gross', 'net'] as const).map(t => (
                    <button key={t} onClick={() => setRevenueToggle(t)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                        revenueToggle === t ? 'bg-[#FF6A3D] text-white' : 'bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA]'
                      }`}>
                      {t === 'gross' ? 'Gross' : 'Net'}
                    </button>
                  ))}
                </div>
                <PeriodSelector value={revenuePeriod} onChange={setRevenuePeriod} />
              </div>
            </div>
            {loadingRevenue ? <Spinner /> : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={revenueData?.trend ?? []} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
                  <XAxis dataKey="month" stroke="#A1A1AA" style={{ fontSize: 11 }} />
                  <YAxis stroke="#A1A1AA" style={{ fontSize: 11 }} tickFormatter={v => `₹${v.toLocaleString()}`} />
                  <Tooltip {...tooltipStyle} formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, revenueToggle === 'gross' ? 'Gross' : 'Net']} />
                  <Line type="monotone" dataKey={revenueToggle} stroke="#FF6A3D" strokeWidth={2} dot={{ fill: '#FF6A3D', r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Revenue by category */}
          <Card title="Revenue by Category">
            {loadingRevenue ? <Spinner /> : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={revenueData?.byCategory ?? []} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" horizontal={false} />
                  <XAxis type="number" stroke="#A1A1AA" style={{ fontSize: 10 }} tickFormatter={v => `₹${v}`} />
                  <YAxis type="category" dataKey="category" stroke="#A1A1AA" style={{ fontSize: 10 }} width={80} />
                  <Tooltip {...tooltipStyle} formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, 'Revenue']} />
                  <Bar dataKey="revenue" fill="#2EE6A6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>
      </div>

      {/* ── User Growth Section ── */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">User Growth</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Growth line chart */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">New Registrations</h3>
              <PeriodSelector value={userPeriod} onChange={setUserPeriod} />
            </div>
            {loadingUsers ? <Spinner /> : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={userData?.trend ?? []} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
                  <XAxis dataKey="month" stroke="#A1A1AA" style={{ fontSize: 11 }} />
                  <YAxis stroke="#A1A1AA" style={{ fontSize: 11 }} />
                  <Tooltip {...tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 12, color: '#A1A1AA' }} />
                  <Line type="monotone" dataKey="consumers" stroke="#2EE6A6" strokeWidth={2} dot={{ fill: '#2EE6A6', r: 3 }} name="Consumers" />
                  <Line type="monotone" dataKey="providers" stroke="#FF6A3D" strokeWidth={2} dot={{ fill: '#FF6A3D', r: 3 }} name="Providers" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Users by role pie */}
          <Card title="Users by Role">
            {loadingUsers ? <Spinner /> : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={userData?.byRole ?? []} dataKey="count" nameKey="role" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                      {(userData?.byRole ?? []).map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip {...tooltipStyle} formatter={(v: any, n: any) => [v, n]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(userData?.byRole ?? []).map((r: any, i: number) => (
                    <div key={r.role} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-[#A1A1AA]">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      {r.role} ({r.count})
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>

      {/* ── Bookings Section ── */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Bookings</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Trend bar chart */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Booking Trends</h3>
              <PeriodSelector value={bookingPeriod} onChange={setBookingPeriod} />
            </div>
            {loadingBookings ? <Spinner /> : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={bookingData?.trend ?? []} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
                  <XAxis dataKey="month" stroke="#A1A1AA" style={{ fontSize: 11 }} />
                  <YAxis stroke="#A1A1AA" style={{ fontSize: 11 }} />
                  <Tooltip {...tooltipStyle} formatter={(v: any) => [v, 'Bookings']} />
                  <Bar dataKey="bookings" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Status distribution donut */}
          <Card title="Status Distribution">
            {loadingBookings ? <Spinner /> : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={bookingData?.statusDistribution ?? []} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                      {(bookingData?.statusDistribution ?? []).map((s: any) => (
                        <Cell key={s.status} fill={STATUS_COLORS[s.status] ?? '#6B7280'} />
                      ))}
                    </Pie>
                    <Tooltip {...tooltipStyle} formatter={(v: any, n: any) => [v, n]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(bookingData?.statusDistribution ?? []).filter((s: any) => s.count > 0).map((s: any) => (
                    <div key={s.status} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-[#A1A1AA]">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] ?? '#6B7280' }} />
                      {s.status} ({s.count})
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>

      {/* ── Quality Section ── */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Quality</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Avg score trend */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Avg Quality Score Trend</h3>
                {qualityData && (
                  <p className="text-xs text-gray-500 dark:text-[#A1A1AA] mt-0.5">
                    Overall avg: <span className="text-[#2EE6A6] font-semibold">{qualityData.overallAvgScore}/5</span>
                    {' · '}Rating: <span className="text-[#2EE6A6] font-semibold">{qualityData.overallAvgRating}/5</span>
                  </p>
                )}
              </div>
              <PeriodSelector value={qualityPeriod} onChange={setQualityPeriod} />
            </div>
            {loadingQuality ? <Spinner /> : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={qualityData?.trend ?? []} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
                  <XAxis dataKey="month" stroke="#A1A1AA" style={{ fontSize: 11 }} />
                  <YAxis stroke="#A1A1AA" style={{ fontSize: 11 }} domain={[0, 5]} />
                  <Tooltip {...tooltipStyle} formatter={(v: any) => [v, 'Avg Score']} />
                  <Line type="monotone" dataKey="avgScore" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: '#8B5CF6', r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Verdict donut */}
          <Card title="Verdict Distribution">
            {loadingQuality ? <Spinner /> : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={qualityData?.verdictDistribution ?? []} dataKey="count" nameKey="verdict" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                      {(qualityData?.verdictDistribution ?? []).map((v: any) => (
                        <Cell key={v.verdict} fill={VERDICT_COLORS[v.verdict] ?? '#6B7280'} />
                      ))}
                    </Pie>
                    <Tooltip {...tooltipStyle} formatter={(v: any, n: any) => [v, n]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(qualityData?.verdictDistribution ?? []).filter((v: any) => v.count > 0).map((v: any) => (
                    <div key={v.verdict} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-[#A1A1AA]">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: VERDICT_COLORS[v.verdict] ?? '#6B7280' }} />
                      {v.verdict.replace('_', ' ')} ({v.count})
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>

      {/* ── Top Performers ── */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Top Performers This Month</h2>
        <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl overflow-hidden">
          {loadingTop ? <Spinner /> : topPerformers.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-[#A1A1AA] py-10 text-sm">No completed bookings this month yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-[#0F1014]">
                  <tr>
                    {['#', 'Provider', 'Skill Level', 'Confidence', 'Bookings (Month)', 'Earnings (Month)', 'Total Bookings'].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-[#A1A1AA] uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-[#2A2D3A]">
                  {topPerformers.map((p, i) => (
                    <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-[#252730] transition-colors">
                      <td className="px-5 py-3 text-sm font-bold text-gray-500 dark:text-[#A1A1AA]">{i + 1}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          {p.photo ? (
                            <img src={p.photo} alt={p.name} className="w-8 h-8 rounded-full object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF6A3D] to-[#FF8C61] flex items-center justify-center text-white text-xs font-bold">
                              {p.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{p.name}</p>
                            <p className="text-xs text-gray-500 dark:text-[#A1A1AA]">{p.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${SKILL_COLORS[p.skillLevel] ?? 'bg-gray-500/10 text-gray-400'}`}>
                          {p.skillLevel}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-900 dark:text-white">{p.confidenceScore.toFixed(1)}%</td>
                      <td className="px-5 py-3 text-sm font-semibold text-[#2EE6A6]">{p.bookingsThisMonth}</td>
                      <td className="px-5 py-3 text-sm font-semibold text-[#FF6A3D]">₹{p.earningsThisMonth.toLocaleString()}</td>
                      <td className="px-5 py-3 text-sm text-gray-500 dark:text-[#A1A1AA]">{p.totalBookings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
