import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from './common/Badge';
import Button from './common/Button';
import EmptyState from './common/EmptyState';
import HandoverOtpModal from './HandoverOtpModal';
import AccountDeletionModal from './AccountDeletionModal';
import FulfillQuizTopicModal from './FulfillQuizTopicModal';
import ExchangeAcceptModal from './ExchangeAcceptModal';
import ExchangeHandoverModal from './ExchangeHandoverModal';
import {
  Shield,
  BookOpen,
  GraduationCap,
  Download,
  KeyRound,
  CheckCircle2,
  XCircle,
  Clock,
  PlusCircle,
  FileText,
  Cpu,
  Layers,
  MapPin,
  ExternalLink,
  Lock,
  Sparkles,
  Search,
  Filter,
  AlertCircle,
  AlertTriangle,
  UserCheck,
  Trash2,
  HelpCircle,
  MessageSquareQuote
} from 'lucide-react';

export default function FacultyDashboard({ user }) {
  const { updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('pending_approvals'); // 'pending_approvals', 'vault', 'uploads', 'lab_loans', 'exchanges', 'quiz_requests'
  const [deletionModalOpen, setDeletionModalOpen] = useState(false);
  const [facultyVault, setFacultyVault] = useState([]);
  const [myUploads, setMyUploads] = useState([]);
  const [lendingRequests, setLendingRequests] = useState([]);
  const [receivedExchanges, setReceivedExchanges] = useState([]);
  const [pendingUploads, setPendingUploads] = useState([]);
  const [searchPending, setSearchPending] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [actionInProgress, setActionInProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  // Student Quiz Requests State
  const [quizRequests, setQuizRequests] = useState([]);
  const [selectedQuizRequest, setSelectedQuizRequest] = useState(null);
  const [fulfillModalOpen, setFulfillModalOpen] = useState(false);
  const [quizFilterStatus, setQuizFilterStatus] = useState('ALL');

  // Handover / Return modal state
  const [selectedBorrow, setSelectedBorrow] = useState(null);
  const [otpModalMode, setOtpModalMode] = useState('handover');
  const [otpModalOpen, setOtpModalOpen] = useState(false);

  // Exchange Handover & Accept modal state
  const [selectedExchangeForAccept, setSelectedExchangeForAccept] = useState(null);
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [selectedExchangeForHandover, setSelectedExchangeForHandover] = useState(null);
  const [exchangeHandoverModalOpen, setExchangeHandoverModalOpen] = useState(false);

  const isExchangePending = (status) => status === 'REQUESTED' || status === 'PENDING';
  const isExchangeActive = (status) => status === 'READY_FOR_EXCHANGE' || status === 'HANDOVER_PENDING' || status === 'ACCEPTED';

  const handleOpenAcceptExchange = (ex) => {
    setSelectedExchangeForAccept(ex);
    setAcceptModalOpen(true);
  };

  const handleDeclineExchange = async (id) => {
    const reason = prompt('Please provide a reason for declining this swap proposal:', 'Item no longer available');
    if (reason === null) return;
    try {
      await api.declineExchange(id, reason.trim());
      loadFacultyData();
    } catch (err) {
      alert(err.message || 'Failed to decline exchange');
    }
  };

  const handleOpenHandover = (ex) => {
    setSelectedExchangeForHandover(ex);
    setExchangeHandoverModalOpen(true);
  };

  const loadFacultyData = async () => {
    setLoading(true);
    try {
      const [vaultData, uploadsData, lendingsData, exData, pendingData, quizReqs] = await Promise.all([
        api.getFacultyOnlyResources(),
        api.getMyUploads(),
        api.getMyLendingRequests(),
        api.getMyReceivedExchanges(),
        api.getPendingVerification(),
        api.getFacultyQuizRequests().catch(() => []),
      ]);
      setFacultyVault(vaultData || []);
      setMyUploads(uploadsData || []);
      setLendingRequests(lendingsData || []);
      setReceivedExchanges(exData || []);
      setPendingUploads(pendingData || []);
      setQuizRequests(quizReqs || []);
    } catch (err) {
      console.error('Failed to load faculty portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFacultyData();
  }, []);

  const handleApproveBorrow = async (id) => {
    try {
      setActionInProgress(id);
      await api.approveBorrow(id);
      await loadFacultyData();
    } catch (err) {
      alert(err.message || 'Failed to approve student request');
    } finally {
      setActionInProgress(null);
    }
  };

  const handleRejectBorrow = async (id) => {
    const reason = prompt('Please enter a brief note for declining this student borrow request:');
    if (reason === null) return;
    try {
      setActionInProgress(id);
      await api.rejectBorrow(id, reason.trim() || 'Declined by faculty');
      await loadFacultyData();
    } catch (err) {
      alert(err.message || 'Failed to decline request');
    } finally {
      setActionInProgress(null);
    }
  };

  const handleApproveResource = async (id, title) => {
    try {
      setActionInProgress(id);
      await api.verifyResource(id, {
        status: 'APPROVED',
        notes: `Verified & approved by faculty ${user?.name || 'Instructor'} (${user?.department || 'Department'})`,
      });
      await loadFacultyData();
    } catch (err) {
      alert(err.message || 'Failed to approve resource');
    } finally {
      setActionInProgress(null);
    }
  };

  const handleRejectResource = async (id, title) => {
    const reason = prompt(
      `Please provide specific feedback/reason for declining "${title}":`,
      'Resource requires syllabus correction or syllabus-approved content.'
    );
    if (reason === null) return;

    try {
      setActionInProgress(id);
      await api.verifyResource(id, {
        status: 'REJECTED',
        notes: reason.trim(),
      });
      await loadFacultyData();
    } catch (err) {
      alert(err.message || 'Failed to decline resource');
    } finally {
      setActionInProgress(null);
    }
  };

  const handleCancelDeletionRequest = async () => {
    if (!confirm('Are you sure you want to withdraw your faculty account deletion request?')) return;
    try {
      const updated = await api.cancelAccountDeletionRequest();
      if (updateUser) updateUser(updated);
      alert('Your account deletion request has been withdrawn.');
    } catch (err) {
      alert(err.message || 'Failed to cancel deletion request');
    }
  };

  const isBorrowPending = (s) => s === 'REQUESTED' || s === 'PENDING';
  const isBorrowHandoverPending = (s) => s === 'HANDOVER_PENDING' || s === 'APPROVED';
  const isBorrowActive = (s) => s === 'BORROWED' || s === 'COLLECTED';
  const isBorrowReturning = (s) => s === 'RETURN_INITIATED';

  const pendingStudentRequests = lendingRequests.filter((r) => isBorrowPending(r.status)).length;
  const activeLoans = lendingRequests.filter((r) => isBorrowHandoverPending(r.status) || isBorrowActive(r.status) || isBorrowReturning(r.status)).length;
  const pendingQuizRequestsCount = quizRequests.filter((r) => r.status === 'PENDING').length;

  const filteredPending = pendingUploads.filter((item) => {
    if (filterDept && item.department?.toLowerCase() !== filterDept.toLowerCase()) return false;
    if (searchPending.trim()) {
      const q = searchPending.toLowerCase();
      const matchTitle = item.title?.toLowerCase().includes(q);
      const matchCode = item.courseCode?.toLowerCase().includes(q);
      const matchUploader = item.uploaderName?.toLowerCase().includes(q);
      if (!matchTitle && !matchCode && !matchUploader) return false;
    }
    return true;
  });

  const uniqueDepartments = Array.from(new Set(pendingUploads.map((p) => p.department).filter(Boolean)));

  return (
    <div className="space-y-6">
      {/* Pending Account Deletion Request Banner */}
      {user?.deletionRequested && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-amber-950">Faculty Account Deletion Request Pending Review</h4>
              <p className="text-xs text-amber-800 mt-0.5">
                You requested account deletion{user.deletionRequestedAt ? ` on ${new Date(user.deletionRequestedAt).toLocaleDateString()}` : ''}. An administrator will review your request and conclude pending course reviews and vault permissions.
              </p>
              {user.deletionReason && (
                <p className="text-xs text-amber-900 mt-1 italic font-medium">
                  Reason: "{user.deletionReason}"
                </p>
              )}
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancelDeletionRequest}
            className="bg-white hover:bg-amber-100 text-amber-900 border-amber-300 shrink-0 text-xs font-semibold"
          >
            Withdraw Deletion Request
          </Button>
        </div>
      )}

      {/* Faculty Portal Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 rounded-xl p-6 sm:p-8 text-white shadow-md border border-indigo-900/40">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-xs font-semibold">
              <GraduationCap className="w-4 h-4 text-purple-300" aria-hidden="true" />
              <span>Institutional Faculty &amp; Academic Review Portal</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {user?.name || 'Professor'}
              </h1>
              {user?.employeeId && (
                <span className="font-mono text-xs bg-purple-500/20 text-purple-200 px-2.5 py-1 rounded-md border border-purple-400/30 font-semibold" title="Official Faculty Employee ID">
                  Employee ID: {user.employeeId}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              {user?.department} • {user?.email}
            </p>
            <div className="flex items-center gap-3 pt-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Authorized Faculty Evaluator
              </span>
              <span>•</span>
              <span className="text-slate-300">Course Resource Approval &amp; Confidential Vault Authority</span>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
            <Link to="/upload">
              <Button variant="primary" size="md" className="bg-purple-600 hover:bg-purple-700 border-none text-white shadow-sm">
                <PlusCircle className="w-4 h-4 mr-2" />
                Publish Course Material
              </Button>
            </Link>
            <Link to="/catalog">
              <Button variant="outline" size="md" className="bg-white/10 hover:bg-white/20 text-white border-white/20">
                <BookOpen className="w-4 h-4 mr-2" />
                Browse Catalog
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => user?.deletionRequested ? handleCancelDeletionRequest() : setDeletionModalOpen(true)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                user?.deletionRequested
                  ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/40 text-amber-200'
                  : 'bg-red-500/20 hover:bg-red-500/30 border-red-400/40 text-red-200'
              }`}
              title={user?.deletionRequested ? 'Withdraw pending deletion request' : 'Request account deletion from administrator'}
            >
              {user?.deletionRequested ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                  <span>Withdraw Deletion</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5 text-red-300" />
                  <span>Delete Account</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick KPI Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-8 pt-6 border-t border-indigo-800/50">
          <div
            onClick={() => setActiveTab('pending_approvals')}
            className={`border rounded-lg p-3 cursor-pointer transition-all ${
              activeTab === 'pending_approvals' ? 'bg-amber-500/20 border-amber-400/60' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <span className="text-[11px] text-amber-300 block font-medium">Student Approvals</span>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-bold text-amber-300">{pendingUploads.length}</span>
              {pendingUploads.length > 0 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-400/30 text-amber-200 font-semibold animate-pulse">Action</span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 block">Pending verification</span>
          </div>

          <div
            onClick={() => setActiveTab('quiz_requests')}
            className={`border rounded-lg p-3 cursor-pointer transition-all ${
              activeTab === 'quiz_requests' ? 'bg-indigo-500/20 border-indigo-400/60' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <span className="text-[11px] text-indigo-300 block font-medium">Quiz Topic Requests</span>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-bold text-indigo-300">{pendingQuizRequestsCount}</span>
              {pendingQuizRequestsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/40 text-indigo-200 font-semibold animate-pulse">New Query</span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 block">From active students</span>
          </div>

          <div
            onClick={() => setActiveTab('vault')}
            className={`border rounded-lg p-3 cursor-pointer transition-all ${
              activeTab === 'vault' ? 'bg-purple-500/20 border-purple-400/60' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <span className="text-[11px] text-slate-400 block font-medium">Confidential Vault</span>
            <span className="text-xl sm:text-2xl font-bold text-purple-300">{facultyVault.length}</span>
            <span className="text-[10px] text-slate-400 block">Restricted materials</span>
          </div>

          <div
            onClick={() => setActiveTab('uploads')}
            className={`border rounded-lg p-3 cursor-pointer transition-all ${
              activeTab === 'uploads' ? 'bg-white/15 border-white/30' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <span className="text-[11px] text-slate-400 block font-medium">My Teaching Notes</span>
            <span className="text-xl sm:text-2xl font-bold text-white">{myUploads.length}</span>
            <span className="text-[10px] text-slate-400 block">Published courses</span>
          </div>

          <div
            onClick={() => setActiveTab('lab_loans')}
            className={`border rounded-lg p-3 cursor-pointer transition-all ${
              activeTab === 'lab_loans' ? 'bg-emerald-500/20 border-emerald-400/60' : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}
          >
            <span className="text-[11px] text-slate-400 block font-medium">Active Lab Loans</span>
            <span className="text-xl sm:text-2xl font-bold text-emerald-400">{activeLoans}</span>
            <span className="text-[10px] text-slate-400 block">Hardware in field</span>
          </div>

          <div
            onClick={() => setActiveTab('lab_loans')}
            className={`border rounded-lg p-3 cursor-pointer transition-all ${
              pendingStudentRequests > 0 ? 'bg-amber-500/20 border-amber-400/60' : 'bg-white/5 border-white/10'
            }`}
          >
            <span className="text-[11px] text-slate-400 block font-medium">Loan Requests</span>
            <span className="text-xl sm:text-2xl font-bold text-amber-300">{pendingStudentRequests}</span>
            <span className="text-[10px] text-slate-400 block">Borrow queue</span>
          </div>
        </div>
      </div>

      {/* Faculty Portal Navigation Tabs */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs">
        <div className="border-b border-slate-200 px-4">
          <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto" aria-label="Faculty Portal Tabs">
            <button
              type="button"
              onClick={() => setActiveTab('pending_approvals')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'pending_approvals'
                  ? 'border-amber-600 text-amber-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4 text-amber-600" />
              <span>Student Upload Approvals</span>
              {pendingUploads.length > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500 text-white font-bold animate-pulse">
                  {pendingUploads.length}
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">0</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('quiz_requests')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'quiz_requests'
                  ? 'border-indigo-600 text-indigo-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <HelpCircle className="w-4 h-4 text-indigo-600" />
              <span>Student Quiz Requests</span>
              {pendingQuizRequestsCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-600 text-white font-bold animate-pulse">
                  {pendingQuizRequestsCount}
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">
                  {quizRequests.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('vault')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'vault'
                  ? 'border-purple-600 text-purple-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shield className="w-4 h-4 text-purple-600" />
              <span>Faculty-Only Vault</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-100 text-purple-800">
                {facultyVault.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('uploads')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'uploads'
                  ? 'border-purple-600 text-purple-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4 text-blue-600" />
              <span>My Course Uploads</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">
                {myUploads.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('lab_loans')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'lab_loans'
                  ? 'border-purple-600 text-purple-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cpu className="w-4 h-4 text-emerald-600" />
              <span>Student Borrow Requests &amp; Loans</span>
              {pendingStudentRequests > 0 ? (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold animate-pulse">
                  {pendingStudentRequests}
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">
                  {lendingRequests.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('exchanges')}
              className={`py-3.5 px-3 border-b-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'exchanges'
                  ? 'border-purple-600 text-purple-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4 text-slate-600" />
              <span>Department Exchanges</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">
                {receivedExchanges.length}
              </span>
            </button>
          </nav>
        </div>

        {/* Tab 0: Student Upload Approvals (Core Feature) */}
        {activeTab === 'pending_approvals' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-amber-50/80 border border-amber-200 rounded-lg">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-700" />
                  Academic Quality &amp; Course Listing Verification
                </h2>
                <p className="text-xs text-amber-900 leading-relaxed max-w-3xl">
                  Under campus integrity rules, student uploads (lecture notes, past papers, lab kits, and textbook swaps) are held in pending status until approved by faculty. Inspect uploads below to ensure correct course codes and adherence to institutional honor codes.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-amber-200/80 text-amber-900 rounded-full shrink-0">
                {pendingUploads.length} awaiting review
              </span>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="relative flex-1 w-full sm:w-auto">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchPending}
                  onChange={(e) => setSearchPending(e.target.value)}
                  placeholder="Filter by title, course code (e.g. CS101), or student name..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-xs focus:outline-none focus:border-amber-600"
                />
              </div>

              {uniqueDepartments.length > 0 && (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-3.5 h-3.5 text-slate-500" />
                  <select
                    value={filterDept}
                    onChange={(e) => setFilterDept(e.target.value)}
                    className="px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-xs focus:outline-none focus:border-amber-600"
                  >
                    <option value="">All Departments ({pendingUploads.length})</option>
                    {uniqueDepartments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {loading ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-28 bg-slate-100 rounded-lg border border-slate-200"></div>
                ))}
              </div>
            ) : filteredPending.length === 0 ? (
              <EmptyState
                title="All student uploads are reviewed!"
                description={
                  searchPending || filterDept
                    ? 'No pending student listings match your current search/filter.'
                    : 'There are currently no student listings awaiting faculty approval. New uploads will appear here.'
                }
              />
            ) : (
              <div className="space-y-4">
                {filteredPending.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-lg border border-amber-200/90 bg-white hover:border-amber-300 shadow-xs transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-200">
                            {item.courseCode}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-50 text-amber-800 border border-amber-200">
                            Pending Faculty Approval
                          </span>
                          <Badge variant={item.category} />
                          <Badge variant={item.listingType} />
                          {item.conditionStatus && <Badge variant={item.conditionStatus} />}
                        </div>

                        <h3 className="text-base font-bold text-slate-900 pt-1">
                          <Link to={`/resources/${item.id}`} className="hover:text-blue-700 transition-colors">
                            {item.title}
                          </Link>
                        </h3>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {item.description || 'No detailed description provided.'}
                        </p>
                      </div>

                      <div className="sm:text-right shrink-0 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Student Uploader</span>
                        <p className="font-semibold text-slate-900">{item.uploaderName}</p>
                        <p className="text-slate-500 text-[11px]">{item.department}</p>
                        <div className="flex items-center gap-1 sm:justify-end text-[11px] text-blue-700 font-medium">
                          <Shield className="w-3 h-3 text-blue-600" />
                          <span>Trust: {item.uploaderTrustScore ?? 100}/100</span>
                        </div>
                      </div>
                    </div>

                    {/* File Attachment Strip */}
                    {item.fileName && (
                      <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                          <span className="font-medium text-slate-800 truncate">{item.fileName}</span>
                          {item.fileSize && (
                            <span className="text-slate-500 text-[11px] shrink-0">
                              ({(item.fileSize / 1024 / 1024).toFixed(2)} MB)
                            </span>
                          )}
                        </div>

                        <a
                          href={api.downloadResourceFileUrl(item.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 shrink-0 ml-3"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Inspect Attached File
                        </a>
                      </div>
                    )}

                    {/* Faculty Action Buttons */}
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-[11px] text-slate-500">
                        Submitted: {new Date(item.createdAt).toLocaleDateString()} at{' '}
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link to={`/resources/${item.id}`}>
                          <Button size="sm" variant="outline">
                            <ExternalLink className="w-3.5 h-3.5 mr-1" />
                            Full Details
                          </Button>
                        </Link>

                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-300 text-red-700 hover:bg-red-50"
                          disabled={actionInProgress === item.id}
                          onClick={() => handleRejectResource(item.id, item.title)}
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1.5 text-red-600" />
                          Decline Listing
                        </Button>

                        <Button
                          size="sm"
                          variant="primary"
                          className="bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs"
                          loading={actionInProgress === item.id}
                          onClick={() => handleApproveResource(item.id, item.title)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                          Approve Listing
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 1: Faculty-Only Vault */}
        {activeTab === 'vault' && (
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-purple-50/70 border border-purple-200/80 rounded-lg">
              <div>
                <h2 className="text-sm font-bold text-purple-950 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-purple-700" />
                  Exclusive Confidential Instructor Archive
                </h2>
                <p className="text-xs text-purple-800 mt-0.5">
                  These materials are strictly confidential and inaccessible to students. Contains official solutions, midterm marking keys, and lab calibration setups.
                </p>
              </div>
              <Link to="/upload">
                <Button size="sm" variant="primary" className="bg-purple-700 hover:bg-purple-800 text-white shrink-0">
                  <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                  Upload Vault Item
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 bg-slate-100 rounded-lg border border-slate-200"></div>
                ))}
              </div>
            ) : facultyVault.length === 0 ? (
              <EmptyState
                title="No faculty vault items found"
                description="Upload the first confidential solution key or course syllabus test bank for your department."
                action={
                  <Link to="/upload">
                    <Button variant="primary" size="sm">
                      Upload Faculty Resource
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {facultyVault.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-lg border border-purple-200/90 bg-white hover:border-purple-300 hover:shadow-xs transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-purple-800 bg-purple-100 px-2 py-0.5 rounded border border-purple-200">
                            {item.courseCode}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-300">
                            <Shield className="w-3 h-3 text-purple-700" />
                            Faculty Only
                          </span>
                        </div>
                        <Badge variant={item.category} />
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 hover:text-purple-700 transition-colors">
                        <Link to={`/resources/${item.id}`}>{item.title}</Link>
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.description || 'Confidential faculty instructional material.'}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1">
                        <span>{item.department}</span>
                        {item.fileSize && (
                          <>
                            <span>•</span>
                            <span>{(item.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">By {item.uploaderName}</span>
                      <a
                        href={api.downloadResourceFileUrl(item.id)}
                        className="font-semibold text-purple-700 hover:text-purple-800 flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Course Uploads */}
        {activeTab === 'uploads' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Your Published Materials</h2>
                <p className="text-xs text-slate-500">Course notes, past papers and lab hardware listed by your faculty profile.</p>
              </div>
              <Link to="/upload">
                <Button size="sm" variant="primary">
                  <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                  New Upload
                </Button>
              </Link>
            </div>

            {myUploads.length === 0 ? (
              <EmptyState
                title="No uploads published yet"
                description="Share verified lecture slides, practice sheets, or lab hardware kits with your department students."
                action={
                  <Link to="/upload">
                    <Button variant="primary" size="sm">
                      Upload Resource
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myUploads.map((item) => (
                  <div key={item.id} className="p-4 rounded-lg border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {item.courseCode}
                      </span>
                      <Badge variant={item.verificationStatus || 'APPROVED'} />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">
                      <Link to={`/resources/${item.id}`}>{item.title}</Link>
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                      <span>{item.department}</span>
                      <span>{item.downloadCount || 0} downloads</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Student Borrow Requests & Loans */}
        {activeTab === 'lab_loans' && (
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-emerald-600" />
                  Student Borrow Requests &amp; Academic Loans
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review and accept borrow requests submitted by students for your course materials, textbooks, and laboratory equipment.
                </p>
              </div>
              {pendingStudentRequests > 0 && (
                <span className="px-2.5 py-1 rounded-full text-xs bg-amber-100 text-amber-800 font-semibold border border-amber-200 self-start sm:self-auto">
                  {pendingStudentRequests} Action Required
                </span>
              )}
            </div>

            {lendingRequests.length === 0 ? (
              <EmptyState
                title="No student borrow requests"
                description="When students submit borrow requests for your listed textbooks or lab equipment, they will appear here."
              />
            ) : (
              <div className="space-y-4">
                {lendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {req.resourceCourseCode && (
                            <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                              {req.resourceCourseCode}
                            </span>
                          )}
                          <h3 className="font-bold text-sm text-slate-900">{req.resourceTitle}</h3>
                          <Badge variant={req.status} />
                          {req.conditionStatus && (
                            <Badge variant={req.conditionStatus} />
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
                          <span>Requested by <strong className="text-slate-900">{req.borrowerName}</strong></span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-medium text-emerald-700">
                            <Shield className="w-3.5 h-3.5 text-emerald-600" />
                            Trust Score: {req.borrowerTrustScore ?? 100}/100
                          </span>
                          <span>•</span>
                          <span>Duration: <strong>{req.borrowDays} days</strong></span>
                          {req.createdAt && (
                            <>
                              <span>•</span>
                              <span className="text-slate-400">
                                {new Date(req.createdAt).toLocaleDateString()}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {req.requestMessage && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 space-y-1">
                        <span className="font-semibold text-slate-600 uppercase text-[10px] tracking-wider block">
                          Borrower Note / Message:
                        </span>
                        <p className="italic">&ldquo;{req.requestMessage}&rdquo;</p>
                      </div>
                    )}

                    {/* State banner & actions */}
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="text-slate-600">
                        {isBorrowPending(req.status) && (
                          <span className="text-amber-800 font-medium flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            Pending your acceptance. Accept to reserve the item and generate a 6-digit mutual handover OTP for the student.
                          </span>
                        )}
                        {isBorrowHandoverPending(req.status) && (
                          <span className="text-blue-800 font-medium flex items-center gap-1.5">
                            <KeyRound className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            Request accepted! The student holds a 6-digit handover OTP. Meet in person, inspect condition, and enter their OTP below.
                          </span>
                        )}
                        {isBorrowActive(req.status) && (
                          <span className="text-slate-700">
                            Item currently borrowed. Expected return: <strong>{req.expectedReturnDate ? new Date(req.expectedReturnDate).toLocaleDateString() : 'scheduled return'}</strong>.
                          </span>
                        )}
                        {isBorrowReturning(req.status) && (
                          <span className="text-purple-800 font-medium flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                            Student has initiated return. Inspect the returned item condition and enter return OTP to complete.
                          </span>
                        )}
                        {req.status === 'RETURNED' && (
                          <span className="text-emerald-700 font-medium flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            Returned on {req.actualReturnDate ? new Date(req.actualReturnDate).toLocaleDateString() : 'completed'}. Condition audit log recorded.
                          </span>
                        )}
                        {req.status === 'REJECTED' && (
                          <span className="text-rose-700">
                            Request declined: {req.rejectionReason || 'Declined by faculty.'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isBorrowPending(req.status) && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRejectBorrow(req.id)}
                              disabled={actionInProgress === req.id}
                            >
                              Decline
                            </Button>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleApproveBorrow(req.id)}
                              loading={actionInProgress === req.id}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                              Accept Borrow Request
                            </Button>
                          </>
                        )}

                        {isBorrowHandoverPending(req.status) && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setSelectedBorrow(req);
                              setOtpModalMode('handover');
                              setOtpModalOpen(true);
                            }}
                          >
                            <KeyRound className="w-3.5 h-3.5 mr-1.5" />
                            Verify Handover OTP
                          </Button>
                        )}

                        {(isBorrowActive(req.status) || isBorrowReturning(req.status)) && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setSelectedBorrow(req);
                              setOtpModalMode('return');
                              setOtpModalOpen(true);
                            }}
                            className="bg-purple-600 hover:bg-purple-700 text-white"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            Inspect &amp; Complete Return
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Department Exchanges */}
        {activeTab === 'exchanges' && (
          <div className="p-6 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Department Exchanges &amp; Swaps</h2>
              <p className="text-xs text-slate-500">Review peer-to-peer exchanges proposed within your academic department.</p>
            </div>

            {receivedExchanges.length === 0 ? (
              <EmptyState
                title="No department exchange proposals"
                description="Incoming peer exchange proposals for your listings will appear here."
              />
            ) : (
              <div className="space-y-4">
                {receivedExchanges.map((ex) => (
                  <div key={ex.id} className="p-4 rounded-lg border border-slate-200 bg-white space-y-3 shadow-sm">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={ex.status} />
                          <span className="font-semibold text-xs text-slate-900">
                            {ex.offeredTitle} ⇄ {ex.targetItemTitle}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Initiated by <strong>{ex.proposerName || ex.requesterName || 'Student Peer'}</strong>
                          {ex.proposerTrustScore && <span> • Trust: {ex.proposerTrustScore}/100</span>}
                        </p>
                      </div>

                      <Link to={`/resources/${ex.targetItemId}`}>
                        <Button size="sm" variant="outline">
                          View Material
                        </Button>
                      </Link>
                    </div>

                    {ex.offeredDescription && (
                      <p className="text-xs text-slate-600 italic bg-slate-50 p-2.5 rounded border border-slate-100">
                        "{ex.offeredDescription}"
                      </p>
                    )}

                    {/* Meetup Details Callout */}
                    {ex.meetingLocation && (
                      <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg flex items-start gap-2 text-xs text-slate-800">
                        <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <span className="font-semibold text-blue-900 block text-[11px] uppercase tracking-wider">Meetup Note &amp; Location:</span>
                          <span className="text-slate-900 font-medium">{ex.meetingLocation}</span>
                        </div>
                      </div>
                    )}

                    {/* Active State Details & OTP */}
                    {isExchangeActive(ex.status) && (
                      <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <span className="font-semibold text-amber-900 flex items-center gap-1.5">
                            <KeyRound className="w-4 h-4 text-amber-700" />
                            Exchange Handshake Active
                          </span>
                          <p className="text-[11px] text-slate-600">
                            {ex.ownerConfirmed ? '✓ You inspected offered item' : '• Pending physical item inspection'}
                          </p>
                        </div>
                        {ex.ownerHandoverOtp && (
                          <div className="bg-white border border-amber-300 rounded px-3 py-1 text-center shadow-xs">
                            <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold">Your Code For Student</span>
                            <span className="font-mono font-bold text-blue-700 tracking-wider text-sm">{ex.ownerHandoverOtp}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 pt-1">
                      {isExchangePending(ex.status) && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeclineExchange(ex.id)}
                          >
                            Decline
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleOpenAcceptExchange(ex)}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            Accept &amp; Set Meetup Note
                          </Button>
                        </>
                      )}

                      {isExchangeActive(ex.status) && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenHandover(ex)}
                        >
                          <KeyRound className="w-3.5 h-3.5 mr-1.5" />
                          {ex.ownerConfirmed ? 'View Handshake' : 'Verify Handover (OTP)'}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Student Quiz Requests */}
        {activeTab === 'quiz_requests' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-indigo-50/80 border border-indigo-200 rounded-lg">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-indigo-950 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-700" />
                  Student Quiz Topic Requests &amp; Question Addition Pipeline
                </h3>
                <p className="text-xs text-indigo-800">
                  Students request practice questions for specific subjects and syllabus topics. Review what questions each student is asking for, then write and publish verified multiple-choice questions directly to the system.
                </p>
              </div>

              {/* Status filter */}
              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <span className="text-xs text-indigo-900 font-medium">Filter:</span>
                <select
                  value={quizFilterStatus}
                  onChange={(e) => setQuizFilterStatus(e.target.value)}
                  className="text-xs border border-indigo-200 rounded-md p-1.5 bg-white text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="ALL">All Requests ({quizRequests.length})</option>
                  <option value="PENDING">Pending Only ({pendingQuizRequestsCount})</option>
                  <option value="FULFILLED">Fulfilled Only ({quizRequests.filter((r) => r.status === 'FULFILLED').length})</option>
                </select>
              </div>
            </div>

            {(() => {
              const displayRequests = quizRequests.filter((r) => {
                if (quizFilterStatus === 'ALL') return true;
                return r.status === quizFilterStatus;
              });

              if (displayRequests.length === 0) {
                return (
                  <EmptyState
                    title="No quiz topic requests found"
                    description={
                      quizFilterStatus === 'PENDING'
                        ? 'All student quiz topic requests have been fulfilled! New queries from students will appear here.'
                        : 'Students can request practice questions and new syllabus topics from the AI Study Tools page.'
                    }
                  />
                );
              }

              return (
                <div className="space-y-4">
                  {displayRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4 hover:border-indigo-300 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                              {req.courseCode || 'GENERAL'}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              Department of {req.department}
                            </span>
                            {req.status === 'PENDING' ? (
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                Pending Faculty Action
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Added to System &amp; Fulfilled
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-bold text-slate-900 leading-snug">
                            {req.topicTitle}
                          </h4>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <span className="text-[11px] text-slate-400 block">Requested on</span>
                          <span className="text-xs font-semibold text-slate-700">
                            {new Date(req.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Requester Identity */}
                      <div className="flex items-center gap-2 text-xs bg-slate-50 p-2.5 rounded-md border border-slate-200">
                        <span className="text-slate-500">Student:</span>
                        <span className="font-semibold text-slate-900">{req.requesterName}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500">Registered Roll No:</span>
                        <span className="font-mono font-bold text-blue-700">{req.requesterRollNumber || 'N/A'}</span>
                      </div>

                      {/* Student's Exact Requested Questions */}
                      <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-3.5 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                          <MessageSquareQuote className="w-4 h-4 text-indigo-700" />
                          <span>Student Query — Questions &amp; Concepts Requested:</span>
                        </div>
                        <p className="text-xs text-indigo-900 leading-relaxed font-sans whitespace-pre-wrap pl-5">
                          &ldquo;{req.studentQuestions}&rdquo;
                        </p>
                        <p className="text-[11px] text-indigo-700 italic pl-5 pt-0.5">
                          Notice to Faculty: Student {req.requesterName} is asking for these questions to be added to your system.
                        </p>
                      </div>

                      {/* Action or Fulfillment Info */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                        {req.status === 'PENDING' ? (
                          <>
                            <p className="text-xs text-slate-500">
                              Write 2–5 questions addressing the student&apos;s request and publish them directly to the student quiz engine.
                            </p>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                setSelectedQuizRequest(req);
                                setFulfillModalOpen(true);
                              }}
                              className="bg-indigo-700 hover:bg-indigo-800 text-xs font-semibold"
                            >
                              <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                              Add Questions for This Topic
                            </Button>
                          </>
                        ) : (
                          <div className="text-xs text-slate-600 bg-emerald-50/60 p-2.5 rounded border border-emerald-200 w-full space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-emerald-900">Fulfilled by:</span>
                              <span className="font-medium text-emerald-800">{req.fulfilledByName || 'Department Faculty'}</span>
                              <span className="text-slate-400">•</span>
                              <span className="text-slate-500">
                                {req.fulfilledAt ? new Date(req.fulfilledAt).toLocaleDateString() : 'Completed'}
                              </span>
                            </div>
                            {req.facultyNotes && (
                              <p className="text-slate-700 italic">
                                Note to Student: &ldquo;{req.facultyNotes}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Handover OTP Modal */}
      {otpModalOpen && selectedBorrow && (
        <HandoverOtpModal
          isOpen={otpModalOpen}
          onClose={() => {
            setOtpModalOpen(false);
            setSelectedBorrow(null);
          }}
          borrowRequest={selectedBorrow}
          mode={otpModalMode}
          isLender={true}
          onSuccess={() => {
            loadFacultyData();
            setOtpModalOpen(false);
            setSelectedBorrow(null);
          }}
        />
      )}

      {/* Account Deletion Request Modal */}
      <AccountDeletionModal
        isOpen={deletionModalOpen}
        onClose={() => setDeletionModalOpen(false)}
        user={user}
        onSuccess={(updated) => {
          if (updateUser) updateUser(updated);
        }}
      />

      {/* Fulfill Quiz Topic Request Modal */}
      {fulfillModalOpen && selectedQuizRequest && (
        <FulfillQuizTopicModal
          isOpen={fulfillModalOpen}
          onClose={() => {
            setFulfillModalOpen(false);
            setSelectedQuizRequest(null);
          }}
          request={selectedQuizRequest}
          user={user}
          onSuccess={() => {
            loadFacultyData();
          }}
        />
      )}

      {/* Exchange Accept Modal */}
      {selectedExchangeForAccept && (
        <ExchangeAcceptModal
          isOpen={acceptModalOpen}
          onClose={() => {
            setAcceptModalOpen(false);
            setSelectedExchangeForAccept(null);
          }}
          exchange={selectedExchangeForAccept}
          onSuccess={loadFacultyData}
        />
      )}

      {/* Exchange Handover Modal */}
      {selectedExchangeForHandover && (
        <ExchangeHandoverModal
          isOpen={exchangeHandoverModalOpen}
          onClose={() => {
            setExchangeHandoverModalOpen(false);
            setSelectedExchangeForHandover(null);
          }}
          exchange={selectedExchangeForHandover}
          isOwner={true}
          onSuccess={loadFacultyData}
        />
      )}
    </div>
  );
}
