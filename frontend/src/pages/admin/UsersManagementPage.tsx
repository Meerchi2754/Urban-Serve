import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { userManagementService, type User, type UserFilters } from '../../services/userManagement.service';

type RoleFilter = 'ALL' | 'CONSUMER' | 'PROVIDER' | 'ADMIN' | 'SUB_ADMIN';

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  // Bulk action modal
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<'activate' | 'deactivate'>('activate');
  const [bulkReason, setBulkReason] = useState('');

  // Single toggle modal
  const [toggleTarget, setToggleTarget] = useState<User | null>(null);
  const [isToggleLoading, setIsToggleLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [currentPage, roleFilter, searchQuery]);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const filters: UserFilters = {
        page: currentPage,
        limit: 20,
      };

      if (searchQuery) filters.search = searchQuery;
      if (roleFilter !== 'ALL') filters.role = roleFilter as any;

      const response = await userManagementService.getUsers(filters);
      setUsers(response.data.users || []);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectUser = (userId: number) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(u => u.id));
    }
  };

  const handleBulkAction = async () => {
    if (selectedUsers.length === 0) {
      toast.error('No users selected');
      return;
    }

    if (!bulkReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }

    try {
      const isActive = bulkActionType === 'activate';
      await userManagementService.bulkUpdateStatus(selectedUsers, isActive, bulkReason);
      toast.success(`${selectedUsers.length} user(s) ${bulkActionType}d`);
      setSelectedUsers([]);
      setShowBulkModal(false);
      setBulkReason('');
      loadUsers();
    } catch (error: any) {
      toast.error('Failed to update users');
    }
  };

  const handleToggleStatus = async (userId: number, _currentStatus: boolean) => {
    const user = users.find(u => u.id === userId);
    if (user) setToggleTarget(user);
  };

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    setIsToggleLoading(true);
    try {
      await userManagementService.updateUserStatus(toggleTarget.id, !toggleTarget.isActive);
      toast.success(`User ${toggleTarget.isActive ? 'deactivated' : 'activated'}`);
      setToggleTarget(null);
      loadUsers();
    } catch (error: any) {
      toast.error('Failed to update user status');
    } finally {
      setIsToggleLoading(false);
    }
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      ADMIN: 'bg-purple-500/10 text-purple-400',
      SUB_ADMIN: 'bg-blue-500/10 text-blue-400',
      PROVIDER: 'bg-orange-500/10 text-orange-400',
      CONSUMER: 'bg-green-500/10 text-green-400',
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[role] || 'bg-gray-500/10 text-gray-500 dark:text-gray-400'}`}>
        {role}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
        <p className="text-gray-500 dark:text-[#A1A1AA] mt-1">Manage all platform users</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-4 space-y-4">
        {/* Role Tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {(['ALL', 'CONSUMER', 'PROVIDER', 'ADMIN', 'SUB_ADMIN'] as RoleFilter[]).map(role => (
            <button
              key={role}
              onClick={() => {
                setRoleFilter(role);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                roleFilter === role
                  ? 'bg-[#FF6A3D] text-white'
                  : 'bg-gray-100 dark:bg-[#0F1014] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {role.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-2 pl-10 bg-white dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D]"
          />
          <svg
            className="w-5 h-5 text-gray-500 dark:text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#0F1014] rounded-lg border border-gray-200 dark:border-none">
            <span className="text-sm text-gray-500 dark:text-[#A1A1AA]">
              {selectedUsers.length} selected
            </span>
            <button
              onClick={() => {
                setBulkActionType('activate');
                setShowBulkModal(true);
              }}
              className="px-3 py-1.5 bg-green-500/10 text-green-400 rounded-lg text-sm font-medium hover:bg-green-500/20 transition-colors"
            >
              Activate
            </button>
            <button
              onClick={() => {
                setBulkActionType('deactivate');
                setShowBulkModal(true);
              }}
              className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors"
            >
              Deactivate
            </button>
            <button
              onClick={() => setSelectedUsers([])}
              className="px-3 py-1.5 bg-gray-200 dark:bg-[#2A2D3A] text-gray-500 dark:text-[#A1A1AA] rounded-lg text-sm font-medium hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Users Table */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-[#FF6A3D] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : users.length === 0 ? (
        <div className="bg-gray-100 dark:bg-[#1E1F26] rounded-xl p-12 text-center">
          <svg
            className="w-16 h-16 text-gray-500 dark:text-[#A1A1AA] mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p className="text-gray-500 dark:text-[#A1A1AA]">No users found</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-[#0F1014]">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedUsers.length === users.length}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-gray-200 dark:border-[#2A2D3A] bg-white dark:bg-[#0F1014] text-[#FF6A3D] focus:ring-[#FF6A3D]"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">User</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Contact</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Joined</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-[#A1A1AA]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2D3A]">
                {users.map((user) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50 dark:hover:bg-[#252730] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => handleSelectUser(user.id)}
                        className="w-4 h-4 rounded border-gray-200 dark:border-[#2A2D3A] bg-white dark:bg-[#0F1014] text-[#FF6A3D] focus:ring-[#FF6A3D]"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-gray-900 dark:text-white font-medium">{user.name}</p>
                        <p className="text-sm text-gray-500 dark:text-[#A1A1AA]">{user.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900 dark:text-white">{user.phoneNumber || 'N/A'}</p>
                        <p className="text-gray-500 dark:text-[#A1A1AA]">{user.city || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        user.isActive
                          ? 'bg-green-500/10 text-green-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-[#A1A1AA]">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/admin/users/${user.id}`)}
                          className="px-3 py-1.5 bg-blue-500/10 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-500/20 transition-colors"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleToggleStatus(user.id, user.isActive)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            user.isActive
                              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                          }`}
                        >
                          {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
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
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-100 dark:bg-[#0F1014] text-gray-900 dark:text-white border border-gray-200 dark:border-none rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
              >
                Previous
              </button>
              <span className="text-gray-500 dark:text-[#A1A1AA]">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-100 dark:bg-[#0F1014] text-gray-900 dark:text-white border border-gray-200 dark:border-none rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bulk Action Modal */}
      <AnimatePresence>
        {showBulkModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-none rounded-xl p-6 max-w-md w-full shadow-xl"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                {bulkActionType === 'activate' ? 'Activate' : 'Deactivate'} {selectedUsers.length} User(s)
              </h3>
              <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-4">
                This will {bulkActionType} all selected accounts.
              </p>
              <div className="mb-5">
                <label className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-1.5 block">
                  Reason <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={bulkReason}
                  onChange={(e) => setBulkReason(e.target.value)}
                  placeholder="Explain the reason for this action..."
                  rows={3}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0F1014] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => { setShowBulkModal(false); setBulkReason(''); }}
                  className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-[#0F1014] text-gray-700 dark:text-[#A1A1AA] rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkAction}
                  disabled={!bulkReason.trim()}
                  className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 text-white ${
                    bulkActionType === 'activate' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'
                  }`}
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Single Toggle Confirm Modal */}
      <AnimatePresence>
        {toggleTarget && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.15 }}
              className="bg-white dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-xl shadow-xl w-full max-w-md p-6"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
                toggleTarget.isActive ? 'bg-red-500/10' : 'bg-green-500/10'
              }`}>
                <svg className={`w-6 h-6 ${toggleTarget.isActive ? 'text-red-400' : 'text-green-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">
                {toggleTarget.isActive ? 'Deactivate' : 'Activate'} Account
              </h3>
              <p className="text-sm text-gray-500 dark:text-[#A1A1AA] text-center mb-6">
                Are you sure you want to {toggleTarget.isActive ? 'deactivate' : 'activate'}{' '}
                <span className="font-medium text-gray-900 dark:text-white">{toggleTarget.name}</span>'s account?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => !isToggleLoading && setToggleTarget(null)}
                  disabled={isToggleLoading}
                  className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-[#0F1014] text-gray-700 dark:text-[#A1A1AA] rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmToggle}
                  disabled={isToggleLoading}
                  className={`flex-1 px-4 py-2.5 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${
                    toggleTarget.isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                  }`}
                >
                  {isToggleLoading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
                  {isToggleLoading ? 'Processing...' : (toggleTarget.isActive ? 'Deactivate' : 'Activate')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
