import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Badge from './common/Badge';
import Button from './common/Button';
import EmptyState from './common/EmptyState';
import {
  Shield,
  Users,
  GraduationCap,
  FileText,
  ArrowLeftRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Trash2,
  Search,
  Filter,
  Download,
  Activity,
  BarChart3,
  Clock,
  Eye,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  UserX,
  HardDrive,
  Database
} from 'lucide-react';

export default function AdminDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics', 'uploads', 'suspicious', 'users'
  const [analytics, setAnalytics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [uploadsList, setUploadsList] = useState([]);
  const [suspiciousList, setSuspiciousList] = useState([]);
  const [deletionRequestsList, setDeletionRequestsList] = useState([]);
  const [deletionStatusFilter, setDeletionStatusFilter] = useState('ALL');
  const [deletionActionLoading, setDeletionActionLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // User Management State
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userVerificationFilter, setUserVerificationFilter] = useState('');
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Uploads Monitor State
  const [uploadSearch, setUploadSearch] = useState('');
  const [uploadStatusFilter, setUploadStatusFilter] = useState('');
  const [uploadDeptFilter, setUploadDeptFilter] = useState('');

  // Suspicious Activity Filter
  const [severityFilter, setSeverityFilter] = useState('');

  const loadAdminData = async () => {
    try {
      const [analyticsData, usersData, uploadsData, suspiciousData, deletionData] = await Promise.all([
        api.getAdminAnalytics(),
        api.getAdminUsers(),
        api.getAdminUploads(),
        api.getAdminSuspiciousActivities(),
        api.getAdminDeletionRequests(),
      ]);
      setAnalytics(analyticsData);
      setUsersList(usersData || []);
      setUploadsList(uploadsData || []);
      setSuspiciousList(suspiciousData || []);
      setDeletionRequestsList(deletionData || []);
    } catch (err) {
      console.error('Failed to load admin console data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadAdminData();
  };

  // User Management Actions
  const handleToggleVerification = async (targetUser) => {
    const nextStatus = !targetUser.campusVerified;
    const confirmMsg = nextStatus
      ? `Authorize campus institutional verification for "${targetUser.name}" (${targetUser.email})?`
      : `Revoke campus verification for "${targetUser.name}"? They will be marked unauthorized.`;

    if (!window.confirm(confirmMsg)) return;

    try {
      await api.updateAdminUserVerification(targetUser.id, nextStatus);
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to update campus verification status');
    }
  };

  const handlePromoteFaculty = async (targetUser) => {
    const nextRole = targetUser.role === 'ROLE_FACULTY' ? 'ROLE_STUDENT' : 'ROLE_FACULTY';
    const roleLabel = nextRole === 'ROLE_FACULTY' ? 'Faculty Member' : 'Student';
    if (!window.confirm(`Update role of "${targetUser.name}" to ${roleLabel}?`)) return;

    try {
      await api.updateAdminUserRole(targetUser.id, nextRole);
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to update user role');
    }
  };

  const confirmDeleteStudent = async () => {
    if (!userToDelete) return;
    setDeleteLoading(true);
    try {
      await api.deleteAdminUser(userToDelete.id);
      setUserToDelete(null);
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to delete student');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleApproveDeletion = async (request) => {
    if (!window.confirm(`Permanently approve and delete account for "${request.userName}" (${request.userEmail})?\nAll listings, loans, and account credentials will be purged.`)) {
      return;
    }
    setDeletionActionLoading(true);
    try {
      await api.approveAdminDeletionRequest(request.id, 'Approved and removed by admin');
      alert(`Account for ${request.userEmail} has been permanently deleted.`);
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to approve deletion request');
    } finally {
      setDeletionActionLoading(false);
    }
  };

  const handleRejectDeletion = async (request) => {
    const reason = window.prompt('Enter reason for rejecting deletion request (optional):', 'Account maintained under institutional verification policy.');
    if (reason === null) return;
    setDeletionActionLoading(true);
    try {
      await api.rejectAdminDeletionRequest(request.id, reason);
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to reject deletion request');
    } finally {
      setDeletionActionLoading(false);
    }
  };

  // Upload Moderation Actions
  const handleApproveUpload = async (resourceId) => {
    try {
      await api.verifyResource(resourceId, {
        status: 'APPROVED',
        notes: `Approved by Administrator ${user?.name || ''}`.trim(),
      });
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to approve resource');
    }
  };

  const handleRejectUpload = async (resourceId, title) => {
    const reason = prompt(`Enter reason for declining "${title}":`, 'Violates campus academic guidelines or invalid course material');
    if (reason === null) return;
    try {
      await api.verifyResource(resourceId, {
        status: 'REJECTED',
        notes: reason.trim(),
      });
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to decline resource');
    }
  };

  const handleDeleteUpload = async (resourceId, title) => {
    if (!window.confirm(`Permanently delete and takedown listing "${title}"?`)) return;
    try {
      await api.deleteResource(resourceId);
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to delete resource');
    }
  };

  // Suspicious Activity Actions
  const handleResolveAlert = async (alertId, action, notes) => {
    try {
      await api.resolveSuspiciousActivity({
        activityId: alertId,
        action,
        notes: notes || 'Resolved from administrator console',
      });
      setSuspiciousList((prev) => prev.filter((a) => a.id !== alertId));
    } catch (err) {
      alert(err.message || 'Failed to resolve alert');
    }
  };

  // Filtered lists
  const filteredUsers = usersList.filter((u) => {
    if (userRoleFilter && u.role !== userRoleFilter) return false;
    if (userVerificationFilter === 'verified' && !u.campusVerified) return false;
    if (userVerificationFilter === 'unverified' && u.campusVerified) return false;
    if (userSearch.trim()) {
      const q = userSearch.toLowerCase();
      const mName = u.name?.toLowerCase().includes(q);
      const mEmail = u.email?.toLowerCase().includes(q);
      const mDept = u.department?.toLowerCase().includes(q);
      if (!mName && !mEmail && !mDept) return false;
    }
    return true;
  });

  const filteredUploads = uploadsList.filter((item) => {
    if (uploadStatusFilter && item.verificationStatus !== uploadStatusFilter) return false;
    if (uploadDeptFilter && item.department?.toLowerCase() !== uploadDeptFilter.toLowerCase()) return false;
    if (uploadSearch.trim()) {
      const q = uploadSearch.toLowerCase();
      const mTitle = item.title?.toLowerCase().includes(q);
      const mCode = item.courseCode?.toLowerCase().includes(q);
      const mUploader = item.uploaderName?.toLowerCase().includes(q);
      if (!mTitle && !mCode && !mUploader) return false;
    }
    return true;
  });

  const filteredSuspicious = suspiciousList.filter((a) => {
    if (severityFilter && a.severity !== severityFilter) return false;
    return true;
  });

  const uniqueDepartments = Array.from(new Set(uploadsList.map((u) => u.department).filter(Boolean)));

  return (
    <div className="space-y-6">
      {/* Admin Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 rounded-xl p-6 sm:p-8 text-white shadow-md border border-blue-900/40">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
              <Shield className="w-4 h-4 text-blue-300" aria-hidden="true" />
              <span>Campus Platform Governance &amp; Administration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Institutional Admin Console
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Centralized authority for managing students and faculties, monitoring campus uploads, analyzing usage, and detecting security anomalies.
            </p>
            <div className="flex items-center gap-3 pt-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Root Administrator Privileges
              </span>
              <span>•</span>
              <span className="text-slate-300">{user?.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              loading={refreshing}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
            >
              <RefreshCw className={`w-4 h-4 mr-1.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Metrics
            </Button>
          </div>
        </div>

        {/* Top KPI Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-8 pt-6 border-t border-blue-800/50">
          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <span className="text-[11px] text-slate-400 block font-medium">Total Registered</span>
            <span className="text-xl sm:text-2xl font-bold text-white">{analytics?.totalUsers ?? usersList.length}</span>
            <span className="text-[10px] text-slate-400 block">Campus accounts</span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <span className="text-[11px] text-slate-400 block font-medium">Students / Faculty</span>
            <span className="text-xl sm:text-2xl font-bold text-blue-300">
              {analytics?.totalStudents ?? 0} <span className="text-sm font-normal text-slate-400">/</span> {analytics?.totalFaculty ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 block">Active campus roles</span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <span className="text-[11px] text-slate-400 block font-medium">Total Uploads</span>
            <span className="text-xl sm:text-2xl font-bold text-emerald-400">{analytics?.totalResources ?? uploadsList.length}</span>
            <span className="text-[10px] text-slate-400 block">{analytics?.totalDownloads ?? 0} downloads</span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <span className="text-[11px] text-slate-400 block font-medium">Pending Approvals</span>
            <span className="text-xl sm:text-2xl font-bold text-amber-300">{analytics?.pendingResources ?? 0}</span>
            <span className="text-[10px] text-slate-400 block">Awaiting verification</span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <span className="text-[11px] text-slate-400 block font-medium">Active Exchanges</span>
            <span className="text-xl sm:text-2xl font-bold text-purple-300">{analytics?.activeExchanges ?? 0}</span>
            <span className="text-[10px] text-slate-400 block">OTP-gated loans</span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <span className="text-[11px] text-slate-400 block font-medium">Security Alerts</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-xl sm:text-2xl font-bold ${suspiciousList.length > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {suspiciousList.length}
              </span>
              {suspiciousList.length > 0 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-red-500/30 text-red-200 font-bold animate-pulse">
                  Alert
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 block">Suspicious flags</span>
          </div>
        </div>
      </div>

      {/* Admin Tab Navigation */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs">
        <div className="border-b border-slate-200 px-4">
          <nav className="flex space-x-2 sm:space-x-6 overflow-x-auto" aria-label="Admin Navigation Tabs">
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'analytics'
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span>Platform Usage &amp; Analytics</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('uploads')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'uploads'
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Uploads Monitoring</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">
                {uploadsList.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('suspicious')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'suspicious'
                  ? 'border-red-600 text-red-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-red-600" />
              <span>Suspicious Activity Detector</span>
              {suspiciousList.length > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-600 text-white font-bold animate-pulse">
                  {suspiciousList.length}
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-semibold">0</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'users'
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4 text-purple-600" />
              <span>User Management (Students &amp; Faculties)</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">
                {usersList.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('deletion_requests')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'deletion_requests'
                  ? 'border-rose-600 text-rose-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>Account Deletion Requests</span>
              {deletionRequestsList.filter((d) => d.status === 'PENDING').length > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-600 text-white font-bold animate-pulse">
                  {deletionRequestsList.filter((d) => d.status === 'PENDING').length}
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">
                  {deletionRequestsList.length}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Tab 1: Platform Usage & Analytics */}
        {activeTab === 'analytics' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Category Breakdown Card */}
              <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-blue-600" />
                    Resource Categories
                  </h3>
                  <span className="text-xs text-slate-500 font-medium">{analytics?.totalResources ?? 0} total</span>
                </div>

                <div className="space-y-3">
                  {analytics?.categoryDistribution && Object.keys(analytics.categoryDistribution).length > 0 ? (
                    Object.entries(analytics.categoryDistribution).map(([cat, count]) => {
                      const total = analytics?.totalResources || 1;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700">{cat.replace('_', ' ')}</span>
                            <span className="text-slate-500 font-mono">{count} ({pct}%)</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }}></div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-slate-500 italic">No category data recorded yet.</p>
                  )}
                </div>
              </div>

              {/* Department Distribution Card */}
              <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-purple-600" />
                    Department Distribution
                  </h3>
                  <span className="text-xs text-slate-500 font-medium">Academic domains</span>
                </div>

                <div className="space-y-3">
                  {analytics?.departmentDistribution && Object.keys(analytics.departmentDistribution).length > 0 ? (
                    Object.entries(analytics.departmentDistribution).map(([dept, count]) => (
                      <div key={dept} className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-200 text-xs">
                        <span className="font-medium text-slate-800">{dept}</span>
                        <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">{count} items</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">No department data recorded yet.</p>
                  )}
                </div>
              </div>

              {/* Campus Integrity & Governance Health Card */}
              <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-xs space-y-4">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  Campus Integrity &amp; Governance Health
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-900 block">Verified Campus Ratio</span>
                      <span className="text-[11px] text-slate-500">Domain-verified student IDs</span>
                    </div>
                    <span className="text-sm font-bold text-blue-700">
                      {analytics?.verifiedUsers ?? 0} verified / {analytics?.unverifiedUsers ?? 0} unverified
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-900 block">Open Grievance Reports</span>
                      <span className="text-[11px] text-slate-500">Copyright claims &amp; peer disputes</span>
                    </div>
                    <span className={`text-sm font-bold ${analytics?.openReports ? 'text-red-600' : 'text-slate-700'}`}>
                      {analytics?.openReports ?? 0} open
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-900 block">Active Exchange Handshakes</span>
                      <span className="text-[11px] text-slate-500">OTP verified peer handovers</span>
                    </div>
                    <span className="text-sm font-bold text-purple-700">
                      {analytics?.activeExchanges ?? 0} active
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Campus Audit Trail */}
            <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    Live Campus Audit Trail
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Real-time operational records tracking authentic student exchanges, faculty verifications, and administrative actions.
                  </p>
                </div>
              </div>

              {analytics?.recentAuditLogs && analytics.recentAuditLogs.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Timestamp</th>
                        <th className="py-2.5 px-3">Actor</th>
                        <th className="py-2.5 px-3">Action</th>
                        <th className="py-2.5 px-3">Entity</th>
                        <th className="py-2.5 px-3">Details / Metadata</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analytics.recentAuditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/70">
                          <td className="py-2 px-3 text-slate-500 font-mono whitespace-nowrap">{log.timestamp}</td>
                          <td className="py-2 px-3">
                            <span className="font-semibold text-slate-900 block">{log.actorName}</span>
                            <span className="text-[10px] text-slate-500">{log.actorEmail}</span>
                          </td>
                          <td className="py-2 px-3">
                            <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-100 text-slate-800 font-semibold border border-slate-200">
                              {log.action}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-slate-700">{log.entityType} #{log.entityId}</td>
                          <td className="py-2 px-3 text-slate-600 max-w-md truncate">{log.metadata || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-4 text-center italic">No audit trail records logged yet.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Uploads Monitoring */}
        {activeTab === 'uploads' && (
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div className="relative flex-1 w-full sm:w-auto">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={uploadSearch}
                  onChange={(e) => setUploadSearch(e.target.value)}
                  placeholder="Search uploads by title, course code (e.g. CS101), or uploader..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-xs focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                <select
                  value={uploadStatusFilter}
                  onChange={(e) => setUploadStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-xs focus:outline-none focus:border-blue-600"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending Faculty Review</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>

                <select
                  value={uploadDeptFilter}
                  onChange={(e) => setUploadDeptFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-xs focus:outline-none focus:border-blue-600"
                >
                  <option value="">All Departments</option>
                  {uniqueDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredUploads.length === 0 ? (
              <EmptyState
                title="No uploads match your filter"
                description="Try clearing search keywords or status filters."
              />
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Course &amp; Title</th>
                      <th className="py-3 px-4">Uploader</th>
                      <th className="py-3 px-4">Category &amp; Type</th>
                      <th className="py-3 px-4">Attached File</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Downloads</th>
                      <th className="py-3 px-4 text-right">Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUploads.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="space-y-0.5">
                            <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                              {item.courseCode}
                            </span>
                            <Link to={`/resources/${item.id}`} className="font-semibold text-slate-900 hover:text-blue-700 block truncate max-w-xs">
                              {item.title}
                            </Link>
                            <span className="text-[10px] text-slate-500">{item.department}</span>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-900 block">{item.uploaderName}</span>
                          <span className="text-[10px] text-slate-500">{item.department || 'Campus Member'}</span>
                        </td>

                        <td className="py-3 px-4 space-y-1">
                          <Badge variant={item.category} />
                          <div className="text-[10px] text-slate-500">{item.listingType}</div>
                        </td>

                        <td className="py-3 px-4">
                          {item.fileName ? (
                            <a
                              href={api.downloadResourceFileUrl(item.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-blue-700 hover:text-blue-800 font-medium"
                            >
                              <Download className="w-3 h-3" />
                              <span className="max-w-[120px] truncate">{item.fileName}</span>
                            </a>
                          ) : (
                            <span className="text-slate-400 text-[10px]">No file attached</span>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <Badge variant={item.verificationStatus || 'APPROVED'} />
                        </td>

                        <td className="py-3 px-4 text-slate-700 font-mono font-medium">
                          {item.downloadCount || 0}
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {item.verificationStatus === 'PENDING' && (
                              <button
                                type="button"
                                title="Approve Listing"
                                onClick={() => handleApproveUpload(item.id)}
                                className="p-1.5 rounded hover:bg-emerald-50 text-emerald-700 border border-emerald-200 transition-colors"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            )}

                            {item.verificationStatus === 'PENDING' && (
                              <button
                                type="button"
                                title="Decline Listing"
                                onClick={() => handleRejectUpload(item.id, item.title)}
                                className="p-1.5 rounded hover:bg-amber-50 text-amber-700 border border-amber-200 transition-colors"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}

                            <button
                              type="button"
                              title="Takedown / Delete Listing"
                              onClick={() => handleDeleteUpload(item.id, item.title)}
                              className="p-1.5 rounded hover:bg-red-50 text-red-700 border border-red-200 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Suspicious Activity Detector */}
        {activeTab === 'suspicious' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-red-50/80 border border-red-200 rounded-lg">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-red-950 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-red-700" />
                  Automated Security &amp; Behavioral Anomaly Detector
                </h2>
                <p className="text-xs text-red-900 leading-relaxed max-w-3xl">
                  Platform heuristic engine scans for unauthorized student uploads, rapid listing surges, unreturned lab hardware, and open copyright grievances.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-slate-700">Severity:</span>
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md shadow-xs"
                >
                  <option value="">All Severities ({suspiciousList.length})</option>
                  <option value="HIGH">High Severity</option>
                  <option value="MEDIUM">Medium Severity</option>
                  <option value="LOW">Low Severity</option>
                </select>
              </div>
            </div>

            {filteredSuspicious.length === 0 ? (
              <EmptyState
                title="No suspicious activity detected"
                description="Campus safety filters are clear. No unauthorized student uploads or anomalous exchange activity detected."
              />
            ) : (
              <div className="space-y-4">
                {filteredSuspicious.map((alert) => {
                  const isHigh = alert.severity === 'HIGH';
                  const isMed = alert.severity === 'MEDIUM';
                  return (
                    <div
                      key={alert.id}
                      className={`p-5 rounded-lg border transition-all space-y-3 ${
                        isHigh
                          ? 'bg-red-50/40 border-red-200 hover:border-red-300'
                          : isMed
                          ? 'bg-amber-50/40 border-amber-200 hover:border-amber-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                isHigh
                                  ? 'bg-red-600 text-white'
                                  : isMed
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-slate-600 text-white'
                              }`}
                            >
                              {alert.severity} Risk
                            </span>
                            <span className="font-mono text-[10px] text-slate-500 font-semibold">
                              {alert.type}
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-slate-900 pt-0.5">{alert.title}</h3>
                          <p className="text-xs text-slate-700 leading-relaxed">{alert.description}</p>
                        </div>

                        <div className="text-right shrink-0 p-2.5 bg-white border border-slate-200 rounded-md text-[11px] space-y-0.5">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Target Entity</span>
                          <span className="font-semibold text-slate-900 block">{alert.entityName}</span>
                          <span className="text-slate-500 font-mono text-[10px]">{alert.entityType} #{alert.entityId}</span>
                        </div>
                      </div>

                      <div className="p-2.5 bg-white/80 border border-slate-200 rounded text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>
                            <strong>Recommended Action:</strong> {alert.recommendedAction}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {alert.entityType === 'USER' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-300 text-red-700 hover:bg-red-50 text-[11px]"
                              onClick={() => {
                                const target = usersList.find((u) => u.id === alert.entityId);
                                if (target) setUserToDelete(target);
                              }}
                            >
                              <UserX className="w-3.5 h-3.5 mr-1" />
                              Delete Unauthorized Student
                            </Button>
                          )}

                          {alert.entityType === 'RESOURCE' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-300 text-red-700 hover:bg-red-50 text-[11px]"
                              onClick={() => handleDeleteUpload(alert.entityId, alert.entityName)}
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              Quarantine Listing
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            className="text-[11px]"
                            onClick={() => handleResolveAlert(alert.id, 'DISMISSED', 'Reviewed by admin')}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-slate-500" />
                            Dismiss Alert
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: User Management (Students & Faculty) */}
        {activeTab === 'users' && (
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div className="relative flex-1 w-full sm:w-auto">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search students or faculty by name, campus email, or department..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-xs focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-xs focus:outline-none focus:border-blue-600"
                >
                  <option value="">All Roles</option>
                  <option value="ROLE_STUDENT">Students Only</option>
                  <option value="ROLE_FACULTY">Faculty Only</option>
                  <option value="ROLE_ADMIN">Administrators Only</option>
                </select>

                <select
                  value={userVerificationFilter}
                  onChange={(e) => setUserVerificationFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-xs focus:outline-none focus:border-blue-600"
                >
                  <option value="">All Verification Status</option>
                  <option value="verified">Verified Campus Accounts</option>
                  <option value="unverified">Unauthorized / Unverified</option>
                </select>
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <EmptyState
                title="No campus users found"
                description="Try clearing search filters or selecting all roles."
              />
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Campus User</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Campus Verification</th>
                      <th className="py-3 px-4">Activity</th>
                      <th className="py-3 px-4 text-right">Governance Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((u) => {
                      const isSelf = u.id === user?.id;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="space-y-0.5">
                              <span className="font-semibold text-slate-900 block flex items-center gap-1.5">
                                {u.name}
                                {isSelf && (
                                  <span className="px-1.5 py-0.2 rounded text-[9px] bg-blue-100 text-blue-800 font-bold">You</span>
                                )}
                              </span>
                              <span className="text-[11px] text-slate-500 font-mono block">{u.email}</span>
                              {u.employeeId && (
                                <span className="text-[10px] text-purple-700 font-mono font-semibold block">
                                  Emp ID: {u.employeeId}
                                </span>
                              )}
                              {u.rollNumber && (
                                <span className="text-[10px] text-blue-700 font-mono font-semibold block">
                                  Roll No: {u.rollNumber}
                                </span>
                              )}
                              {u.deletionRequested && (
                                <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 text-rose-800 border border-rose-300 animate-pulse">
                                  Deletion Requested
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-4 text-slate-700">{u.department}</td>

                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                u.role === 'ROLE_ADMIN'
                                  ? 'bg-blue-100 text-blue-900 border border-blue-200'
                                  : u.role === 'ROLE_FACULTY'
                                  ? 'bg-purple-100 text-purple-900 border border-purple-200'
                                  : 'bg-slate-100 text-slate-800 border border-slate-200'
                              }`}
                            >
                              {u.role?.replace('ROLE_', '')}
                            </span>
                          </td>

                          <td className="py-3 px-4">
                            {u.campusVerified ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                Verified Member
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                <AlertTriangle className="w-3 h-3 text-amber-600" />
                                Unauthorized / Unverified
                              </span>
                            )}
                          </td>


                          <td className="py-3 px-4 text-[11px] text-slate-600 space-y-0.5">
                            <div>{u.uploadCount || 0} uploads</div>
                            <div>{u.exchangeCount || 0} exchanges</div>
                          </td>

                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Toggle Campus Verification */}
                              <button
                                type="button"
                                title={u.campusVerified ? 'Revoke Campus Verification' : 'Authorize Campus Verification'}
                                onClick={() => handleToggleVerification(u)}
                                className={`p-1.5 rounded border transition-colors ${
                                  u.campusVerified
                                    ? 'hover:bg-amber-50 text-amber-700 border-amber-200'
                                    : 'hover:bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}
                              >
                                {u.campusVerified ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                              </button>

                              {/* Toggle Student / Faculty Role */}
                              {!isSelf && (
                                <button
                                  type="button"
                                  title={u.role === 'ROLE_FACULTY' ? 'Change to Student Role' : 'Promote to Faculty Role'}
                                  onClick={() => handlePromoteFaculty(u)}
                                  className="p-1.5 rounded hover:bg-purple-50 text-purple-700 border border-purple-200 transition-colors"
                                >
                                  <GraduationCap className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Delete Unauthorized Student */}
                              {!isSelf && (
                                <button
                                  type="button"
                                  title="Delete Unauthorized Student / Account"
                                  onClick={() => setUserToDelete(u)}
                                  className="p-1.5 rounded hover:bg-red-50 text-red-700 border border-red-200 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Account Deletion Requests */}
        {activeTab === 'deletion_requests' && (
          <div className="p-6 space-y-6">
            {/* Header & Filter Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Trash2 className="w-5 h-5 text-rose-600" />
                  Campus Account Deletion Requests
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review and action account termination requests submitted by campus students and faculty members.
                </p>
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
                {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setDeletionStatusFilter(st)}
                    className={`px-3 py-1 rounded-md font-semibold transition-all ${
                      deletionStatusFilter === st
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
                    {st === 'PENDING' && (
                      <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-amber-200 text-amber-900">
                        {deletionRequestsList.filter((d) => d.status === 'PENDING').length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* List Table */}
            {deletionRequestsList.filter((d) => deletionStatusFilter === 'ALL' || d.status === deletionStatusFilter).length === 0 ? (
              <EmptyState
                title="No deletion requests found"
                description={
                  deletionStatusFilter === 'PENDING'
                    ? 'There are currently no pending account deletion requests awaiting administrative review.'
                    : 'No account deletion requests match the selected status filter.'
                }
              />
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-x-auto shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">User Details</th>
                      <th className="py-3 px-4">Affiliation / Identifier</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Reason for Deletion</th>
                      <th className="py-3 px-4">Requested At</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Administrative Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {deletionRequestsList
                      .filter((d) => deletionStatusFilter === 'ALL' || d.status === deletionStatusFilter)
                      .map((req) => (
                        <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-slate-900 block">{req.userName}</span>
                            <span className="text-[11px] font-mono text-slate-500">{req.userEmail}</span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                req.userRole === 'ROLE_FACULTY'
                                  ? 'bg-purple-100 text-purple-900 border border-purple-200'
                                  : 'bg-blue-100 text-blue-900 border border-blue-200'
                              }`}
                            >
                              {req.userRole?.replace('ROLE_', '')}
                            </span>
                            {req.employeeId && (
                              <span className="text-[10px] text-purple-700 font-mono font-semibold block mt-1">
                                Emp ID: {req.employeeId}
                              </span>
                            )}
                            {req.rollNumber && (
                              <span className="text-[10px] text-blue-700 font-mono font-semibold block mt-1">
                                Roll No: {req.rollNumber}
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-slate-700 font-medium">{req.department || '—'}</td>

                          <td className="py-3.5 px-4 max-w-xs">
                            <p className="text-slate-800 text-xs italic bg-slate-50 p-2 rounded border border-slate-200">
                              "{req.reason || 'No specific reason stated by user.'}"
                            </p>
                            {req.adminNotes && (
                              <p className="text-[10px] text-slate-500 mt-1">
                                <strong>Admin Note:</strong> {req.adminNotes}
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                            {new Date(req.createdAt).toLocaleString()}
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                req.status === 'PENDING'
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                  : req.status === 'APPROVED'
                                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                  : req.status === 'REJECTED'
                                  ? 'bg-rose-100 text-rose-900 border border-rose-300'
                                  : 'bg-slate-100 text-slate-700 border border-slate-300'
                              }`}
                            >
                              {req.status}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            {req.status === 'PENDING' ? (
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={deletionActionLoading}
                                  onClick={() => handleRejectDeletion(req)}
                                  className="text-slate-600 hover:text-slate-900"
                                >
                                  Reject
                                </Button>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={deletionActionLoading}
                                  onClick={() => handleApproveDeletion(req)}
                                  className="bg-red-600 hover:bg-red-700 text-white border-none shadow-xs"
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                                  Approve &amp; Delete
                                </Button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">Resolved</span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Unauthorized Student Confirmation Modal */}
      {userToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden space-y-4 p-6">
            <div className="w-12 h-12 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto">
              <UserX className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-slate-900">
                Delete Unauthorized Student?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You are about to completely delete <strong>{userToDelete.name}</strong> (
                <code>{userToDelete.email}</code>).
              </p>
              <div className="p-3 bg-red-50 border border-red-200 rounded text-left text-[11px] text-red-900 space-y-1">
                <strong>Administrative Safety Protocol:</strong>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li>Revokes platform login and JWT credentials immediately.</li>
                  <li>Purges any fraudulent or unverified listings and attachments.</li>
                  <li>Cancels open borrow requests and notifies affected peers.</li>
                  <li>Logs this deletion in the permanent platform audit trail.</li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUserToDelete(null)}
                disabled={deleteLoading}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={deleteLoading}
                className="bg-red-600 hover:bg-red-700 text-white border-none shadow-xs"
                onClick={confirmDeleteStudent}
              >
                Confirm Delete Student
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
