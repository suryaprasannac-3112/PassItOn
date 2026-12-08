import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import EmptyState from '../components/common/EmptyState';
import HandoverOtpModal from '../components/HandoverOtpModal';
import ExchangeHandoverModal from '../components/ExchangeHandoverModal';
import ExchangeAcceptModal from '../components/ExchangeAcceptModal';
import ExchangeAuditLogsModal from '../components/ExchangeAuditLogsModal';
import FacultyDashboard from '../components/FacultyDashboard';
import AdminDashboard from '../components/AdminDashboard';
import AccountDeletionModal from '../components/AccountDeletionModal';
import {
  Shield,
  BookOpen,
  ArrowLeftRight,
  Clock,
  KeyRound,
  CheckCircle2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Upload,
  Plus,
  MapPin,
  ClipboardList,
  GraduationCap,
  ShieldCheck,
  Lock,
  Download,
  ExternalLink,
  RefreshCw,
  Eye,
  EyeOff,
  Trash2,
  Star,
  Heart
} from 'lucide-react';

export default function Dashboard() {
  const { user, isAuthenticated, loading: authLoading, updateUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('borrowings'); // 'borrowings', 'lendings', 'uploads', 'exchanges', 'courses', 'security'
  const [deletionModalOpen, setDeletionModalOpen] = useState(false);

  const [borrowRequests, setBorrowRequests] = useState([]);
  const [lendingRequests, setLendingRequests] = useState([]);
  const [myUploads, setMyUploads] = useState([]);
  const [sentExchanges, setSentExchanges] = useState([]);
  const [receivedExchanges, setReceivedExchanges] = useState([]);

  // Enrolled Paid Courses
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [coursesSubTab, setCoursesSubTab] = useState('enrolled'); // 'enrolled' | 'wishlist'

  // Student Favorites & Course Wishlist
  const [myFavorites, setMyFavorites] = useState([]);
  const [courseWishlist, setCourseWishlist] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Security & Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);
  const [twoFactorHandovers, setTwoFactorHandovers] = useState(() => {
    return localStorage.getItem('passiton_2fa_handovers') !== 'false';
  });
  const [twoFactorMessage, setTwoFactorMessage] = useState(null);
  const [marketingOptIn, setMarketingOptIn] = useState(user?.marketingConsent || false);

  const [loading, setLoading] = useState(true);

  // Handover / Return modal state
  const [selectedBorrow, setSelectedBorrow] = useState(null);
  const [otpModalMode, setOtpModalMode] = useState('handover');
  const [isLenderFlow, setIsLenderFlow] = useState(false);
  const [otpModalOpen, setOtpModalOpen] = useState(false);

  // Exchange Handshake & Audit Modal State
  const [selectedExchange, setSelectedExchange] = useState(null);
  const [isExchangeOwnerFlow, setIsExchangeOwnerFlow] = useState(false);
  const [exchangeModalOpen, setExchangeModalOpen] = useState(false);
  const [selectedExchangeForAccept, setSelectedExchangeForAccept] = useState(null);
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [auditLogsExchangeId, setAuditLogsExchangeId] = useState(null);
  const [auditLogsExchangeTitle, setAuditLogsExchangeTitle] = useState('');
  const [auditLogsModalOpen, setAuditLogsModalOpen] = useState(false);

  // Load enrolled courses from localStorage
  const loadEnrolledCourses = () => {
    try {
      const stored = JSON.parse(localStorage.getItem('passiton_enrolled_courses') || '[]');
      setEnrolledCourses(stored);
    } catch {
      setEnrolledCourses([]);
    }
  };

  useEffect(() => {
    loadEnrolledCourses();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [borrows, lendings, uploads, sentEx, recEx, favs, cWish] = await Promise.all([
        api.getMyBorrowRequests(),
        api.getMyLendingRequests(),
        api.getMyUploads(),
        api.getMySentExchanges(),
        api.getMyReceivedExchanges(),
        api.getMyFavorites().catch(() => []),
        api.getMyWishlist().catch(() => []),
      ]);
      setBorrowRequests(borrows || []);
      setLendingRequests(lendings || []);
      setMyUploads(uploads || []);
      setSentExchanges(sentEx || []);
      setReceivedExchanges(recEx || []);
      setMyFavorites(favs || []);
      setCourseWishlist(cWish || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (resourceId) => {
    try {
      setFavoritesLoading(true);
      await api.removeFromFavorites(resourceId);
      setMyFavorites((prev) => prev.filter((f) => (f.resourceId || f.resource?.id) !== resourceId));
    } catch (err) {
      alert(err.message || 'Failed to remove from favourites');
    } finally {
      setFavoritesLoading(false);
    }
  };

  const handleRemoveCourseWishlist = async (resourceId) => {
    try {
      setWishlistLoading(true);
      await api.removeFromWishlist(resourceId);
      setCourseWishlist((prev) => prev.filter((w) => (w.resourceId || w.resource?.id) !== resourceId && (w.id || w.wishlistId) !== resourceId));
    } catch (err) {
      alert(err.message || 'Failed to remove item from wishlist');
    } finally {
      setWishlistLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role === 'ROLE_ADMIN') {
      setLoading(false);
      return;
    }
    loadDashboardData();
  }, [isAuthenticated, authLoading, user]);

  const handleApprove = async (id) => {
    try {
      await api.approveBorrow(id);
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to approve request');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Please enter a brief reason for declining this borrow request:');
    if (reason === null) return;
    try {
      await api.rejectBorrow(id, reason);
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to decline request');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this borrow request?')) return;
    try {
      await api.cancelBorrow(id);
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to cancel request');
    }
  };

  const handleInitiateReturn = async (id) => {
    try {
      await api.initiateReturn(id);
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to initiate return');
    }
  };

  const isExchangePending = (status) => status === 'REQUESTED' || status === 'PENDING';
  const isExchangeActive = (status) => status === 'READY_FOR_EXCHANGE' || status === 'HANDOVER_PENDING' || status === 'ACCEPTED';
  const isExchangeCompleted = (status) => status === 'COMPLETED' || status === 'RETURNED';

  const handleOpenAcceptModal = (exchange) => {
    setSelectedExchangeForAccept(exchange);
    setAcceptModalOpen(true);
  };

  const handleDeclineExchange = async (id) => {
    const reason = prompt('Please provide a reason for declining this swap proposal:', 'Item no longer available');
    if (reason === null) return;

    try {
      await api.declineExchange(id, reason.trim());
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to decline exchange');
    }
  };

  const handleCancelExchange = async (id) => {
    const reason = prompt('Please provide a reason for cancelling this exchange:', 'Schedule conflict / Unable to complete in-person handover');
    if (reason === null) return;

    try {
      await api.cancelExchange(id, reason.trim());
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to cancel exchange');
    }
  };

  const openExchangeHandover = (ex, isOwner) => {
    setSelectedExchange(ex);
    setIsExchangeOwnerFlow(isOwner);
    setExchangeModalOpen(true);
  };

  const openExchangeAuditLogs = (ex) => {
    setAuditLogsExchangeId(ex.id);
    setAuditLogsExchangeTitle(`${ex.offeredTitle} ⇄ ${ex.targetItemTitle}`);
    setAuditLogsModalOpen(true);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordSuccess(null);
    setPasswordError(null);

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long');
      setPasswordLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation password do not match');
      setPasswordLoading(false);
      return;
    }

    try {
      const res = await api.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setPasswordSuccess(res.message || 'Password changed successfully! Your next login will require the new credentials.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleToggle2FA = (checked) => {
    setTwoFactorHandovers(checked);
    localStorage.setItem('passiton_2fa_handovers', checked ? 'true' : 'false');
    setTwoFactorMessage(
      checked
        ? 'Two-factor OTP security is now REQUIRED for all physical resource handovers.'
        : 'Two-factor OTP requirement for peer handovers has been disabled.'
    );
    setTimeout(() => setTwoFactorMessage(null), 4000);
  };

  const handleToggleMarketing = async (checked) => {
    setMarketingOptIn(checked);
    try {
      await api.updateMarketingConsent(checked);
    } catch (err) {
      console.error('Failed to update marketing preference:', err);
    }
  };

  const handleDownloadSyllabus = (courseTitle, courseCode) => {
    const content = `PASSITON CAMPUS MASTERCLASS SYLLABUS\n` +
      `Course: ${courseTitle} (${courseCode})\n` +
      `Status: VERIFIED & ENROLLED\n` +
      `Date: ${new Date().toLocaleDateString()}\n\n` +
      `MODULE 1: Foundations & Core Paradigms\n` +
      `- Structural analysis, core concepts and prerequisites\n` +
      `- Syllabus blueprint and lecture notes\n\n` +
      `MODULE 2: Problem Sets & Standard Benchmarks\n` +
      `- Midterm preparation and worked examples\n` +
      `- Step-by-step problem sets and numerical analysis\n\n` +
      `MODULE 3: Laboratory & Simulation Workshops\n` +
      `- Lab codes, hardware schematics, and viva prep\n\n` +
      `MODULE 4: Comprehensive Exam Preparation & Capstone\n` +
      `- Past 5 years semester paper solutions with answer keys\n` +
      `- Capstone project rubrics and submission guidelines\n\n` +
      `Happy Learning!\nPassItOn Campus Resource System`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${courseCode}_Syllabus_Pack.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCancelDeletionRequest = async () => {
    if (!confirm('Are you sure you want to withdraw your account deletion request?')) return;
    try {
      const updated = await api.cancelAccountDeletionRequest();
      if (updateUser) updateUser(updated);
      alert('Your account deletion request has been withdrawn.');
    } catch (err) {
      alert(err.message || 'Failed to cancel deletion request');
    }
  };

  if (authLoading && !user) {
    return (
      <main id="main-content" className="flex-1 flex items-center justify-center min-h-[60vh] bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-500 font-medium">Verifying campus session...</p>
        </div>
      </main>
    );
  }

  if (user?.role === 'ROLE_ADMIN') {
    return (
      <main id="main-content" className="flex-1 py-8 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdminDashboard user={user} />
        </div>
      </main>
    );
  }

  if (user?.role === 'ROLE_FACULTY') {
    return (
      <main id="main-content" className="flex-1 py-8 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FacultyDashboard user={user} />
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="flex-1 py-8 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* User Summary Header */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{user?.name}</h1>
              <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                {user?.role?.replace('ROLE_', '')}
              </span>
              {user?.rollNumber && (
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200" title="Registered Student Roll Number">
                  Roll No: {user.rollNumber}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {user?.department} • {user?.email}
            </p>
          </div>

          {/* Trust Score Card */}
          <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="p-2 bg-blue-100 text-blue-800 rounded-md">
              <Shield className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block uppercase font-bold tracking-wider">
                Campus Trust Score
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900">{user?.trustScore ?? 100}</span>
                <span className="text-xs text-slate-500">/ 100</span>
              </div>
              <p className="text-[10px] text-slate-500">
                {(user?.trustScore ?? 100) >= 75 ? 'Eligible for all lab hardware loans' : 'Build score with on-time returns'}
              </p>
            </div>
          </div>
        </div>

        {/* Pending Deletion Request Warning Banner */}
        {user?.deletionRequested && (
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-amber-950">Account Deletion Request Pending Review</h4>
                <p className="text-xs text-amber-800 mt-0.5">
                  You requested account deletion{user.deletionRequestedAt ? ` on ${new Date(user.deletionRequestedAt).toLocaleDateString()}` : ''}. An administrator will review and process your request.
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
              Withdraw Request
            </Button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="border-b border-slate-200 flex space-x-1 sm:space-x-4 text-xs sm:text-sm font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('borrowings')}
            className={`pb-3 px-2 border-b-2 transition-colors ${
              activeTab === 'borrowings'
                ? 'border-blue-700 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            My Borrowings ({borrowRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lendings')}
            className={`pb-3 px-2 border-b-2 transition-colors ${
              activeTab === 'lendings'
                ? 'border-blue-700 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Lending Requests ({lendingRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('uploads')}
            className={`pb-3 px-2 border-b-2 transition-colors ${
              activeTab === 'uploads'
                ? 'border-blue-700 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            My Listings ({myUploads.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('exchanges')}
            className={`pb-3 px-2 border-b-2 transition-colors ${
              activeTab === 'exchanges'
                ? 'border-blue-700 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Material Exchanges ({sentExchanges.length + receivedExchanges.length})
          </button>
          <button
            type="button"
            onClick={() => {
              loadEnrolledCourses();
              setActiveTab('courses');
            }}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'courses'
                ? 'border-blue-700 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Courses &amp; Wishlist ({enrolledCourses.length + courseWishlist.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('favorites')}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'favorites'
                ? 'border-blue-700 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            Favourites ({myFavorites.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'security'
                ? 'border-blue-700 text-blue-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Security & Privacy
          </button>
        </div>

        {/* Tab 1: My Borrowings */}
        {activeTab === 'borrowings' && (
          <div className="space-y-4">
            {loading ? (
              <div className="h-32 bg-white rounded-lg border border-slate-200 animate-pulse"></div>
            ) : borrowRequests.length === 0 ? (
              <EmptyState
                title="No active borrowing requests"
                description="Browse the campus catalog to find textbooks or lab equipment to borrow."
                action={
                  <Link to="/catalog">
                    <Button variant="primary" size="sm">
                      Browse Catalog
                    </Button>
                  </Link>
                }
              />
            ) : (
              borrowRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {req.resourceCourseCode}
                      </span>
                      <h2 className="text-base font-semibold text-slate-900 mt-1">
                        {req.resourceTitle}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Lender: <strong>{req.lenderName}</strong> • Duration: {req.borrowDays} days
                      </p>
                    </div>

                    <Badge variant={req.status} />
                  </div>

                  {/* Lifecycle State Progress */}
                  <div className="p-3 bg-slate-50 rounded-md border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      {req.status === 'REQUESTED' && (
                        <p className="text-slate-600">
                          Waiting for lender to approve your loan request.
                        </p>
                      )}
                      {req.status === 'HANDOVER_PENDING' && (
                        <p className="text-blue-800 font-medium flex items-center gap-1.5">
                          <KeyRound className="w-4 h-4 text-blue-600" aria-hidden="true" />
                          Approved! Present your 6-digit mutual OTP to lender at physical meetup.
                        </p>
                      )}
                      {req.status === 'BORROWED' && (
                        <p className="text-slate-700">
                          Item in your possession. Expected return date:{' '}
                          <strong>
                            {req.expectedReturnDate
                              ? new Date(req.expectedReturnDate).toLocaleDateString()
                              : 'Due soon'}
                          </strong>
                        </p>
                      )}
                      {req.status === 'RETURN_INITIATED' && (
                        <p className="text-emerald-800 font-medium">
                          Return initiated. Meet lender to provide the 6-digit return confirmation code.
                        </p>
                      )}
                      {req.status === 'RETURNED' && (
                        <p className="text-slate-500">
                          Returned and condition inspected on{' '}
                          {new Date(req.actualReturnDate).toLocaleDateString()}.
                        </p>
                      )}
                      {req.status === 'REJECTED' && (
                        <p className="text-red-600">
                          Declined by lender: {req.rejectionReason || 'No reason provided.'}
                        </p>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2">
                      {req.status === 'HANDOVER_PENDING' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setSelectedBorrow(req);
                            setOtpModalMode('handover');
                            setIsLenderFlow(false);
                            setOtpModalOpen(true);
                          }}
                        >
                          View Handover OTP Code
                        </Button>
                      )}

                      {req.status === 'BORROWED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleInitiateReturn(req.id)}
                        >
                          Initiate Return
                        </Button>
                      )}

                      {req.status === 'RETURN_INITIATED' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setSelectedBorrow(req);
                            setOtpModalMode('return');
                            setIsLenderFlow(false);
                            setOtpModalOpen(true);
                          }}
                        >
                          View Return Code
                        </Button>
                      )}

                      {(req.status === 'REQUESTED' || req.status === 'HANDOVER_PENDING') && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCancel(req.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Lending Requests */}
        {activeTab === 'lendings' && (
          <div className="space-y-4">
            {loading ? (
              <div className="h-32 bg-white rounded-lg border border-slate-200 animate-pulse"></div>
            ) : lendingRequests.length === 0 ? (
              <EmptyState
                title="No incoming lending requests"
                description="When peers request to borrow your listed textbooks or lab equipment, they will appear here."
              />
            ) : (
              lendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {req.resourceCourseCode}
                      </span>
                      <h2 className="text-base font-semibold text-slate-900 mt-1">
                        {req.resourceTitle}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Borrower: <strong>{req.borrowerName}</strong> (Trust Score: {req.borrowerTrustScore}/100) • {req.borrowDays} days
                      </p>
                      {req.requestMessage && (
                        <p className="text-xs text-slate-600 italic mt-1 bg-slate-50 p-2 rounded">
                          "{req.requestMessage}"
                        </p>
                      )}
                    </div>

                    <Badge variant={req.status} />
                  </div>

                  {/* Actions according to deterministic state machine */}
                  <div className="p-3 bg-slate-50 rounded-md border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-3">
                    <div className="text-slate-600">
                      {req.status === 'REQUESTED' && 'Review borrower trust score before approving loan.'}
                      {req.status === 'HANDOVER_PENDING' && 'Meet on campus and enter borrower’s 6-digit OTP code to finalize handover.'}
                      {req.status === 'BORROWED' && `Item loaned out until ${req.expectedReturnDate ? new Date(req.expectedReturnDate).toLocaleDateString() : 'scheduled return'}.`}
                      {req.status === 'RETURN_INITIATED' && 'Borrower has initiated return. Inspect condition and enter return OTP.'}
                      {req.status === 'RETURNED' && 'Return complete. Condition audit log recorded.'}
                    </div>

                    <div className="flex items-center gap-2">
                      {req.status === 'REQUESTED' && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleApprove(req.id)}
                          >
                            Approve Loan
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReject(req.id)}
                          >
                            Decline
                          </Button>
                        </>
                      )}

                      {req.status === 'HANDOVER_PENDING' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setSelectedBorrow(req);
                            setOtpModalMode('handover');
                            setIsLenderFlow(true);
                            setOtpModalOpen(true);
                          }}
                        >
                          Verify Handover OTP
                        </Button>
                      )}

                      {(req.status === 'RETURN_INITIATED' || req.status === 'BORROWED') && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setSelectedBorrow(req);
                            setOtpModalMode('return');
                            setIsLenderFlow(true);
                            setOtpModalOpen(true);
                          }}
                        >
                          Inspect &amp; Confirm Return
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: My Uploads */}
        {activeTab === 'uploads' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link to="/upload">
                <Button variant="primary" size="sm">
                  <Plus className="w-4 h-4 mr-1.5" aria-hidden="true" />
                  List New Resource
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="h-32 bg-white rounded-lg border border-slate-200 animate-pulse"></div>
            ) : myUploads.length === 0 ? (
              <EmptyState
                title="No resources listed"
                description="Share lecture notes, textbook swaps, or lab kits with campus peers."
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
                  <div
                    key={item.id}
                    className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                          {item.courseCode}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {item.verificationStatus === 'PENDING' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200" title="Item will appear publicly in catalog once approved by department faculty">
                              <Clock className="w-3 h-3 text-amber-600" />
                              Awaiting Faculty Approval
                            </span>
                          )}
                          {item.verificationStatus === 'APPROVED' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <CheckCircle className="w-3 h-3 text-emerald-600" />
                              Approved by Faculty
                            </span>
                          )}
                          {item.verificationStatus === 'REJECTED' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-red-50 text-red-800 border border-red-200">
                              <XCircle className="w-3 h-3 text-red-600" />
                              Revision Requested
                            </span>
                          )}
                          <Badge variant={item.availability} />
                        </div>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {item.category.replace('_', ' ')} • {item.listingType.replace('_', ' ')}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {item.downloadCount} downloads • {item.reviewCount} reviews
                      </span>
                      <Link
                        to={`/resources/${item.id}`}
                        className="font-semibold text-blue-700 hover:text-blue-800"
                      >
                        View Listing &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Exchanges */}
        {activeTab === 'exchanges' && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Incoming Swap Proposals ({receivedExchanges.length})
                </h2>
                <span className="text-xs text-slate-500">
                  You are the owner of the listed target item
                </span>
              </div>

              {receivedExchanges.length === 0 ? (
                <EmptyState
                  title="No incoming exchange proposals"
                  description="When a peer offers to swap their book or hardware for your item, it will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {receivedExchanges.map((ex) => (
                    <div
                      key={ex.id}
                      className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm space-y-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900 text-sm">
                              {ex.proposerName}
                            </span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-500">Trust: {ex.proposerTrustScore}/100</span>
                          </div>

                          <p className="text-slate-600">
                            Offers to swap: <strong className="text-slate-900">{ex.offeredTitle}</strong>
                            {ex.offeredCondition && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200">
                                {ex.offeredCondition}
                              </span>
                            )}
                          </p>

                          {ex.offeredDescription && (
                            <p className="text-slate-500 italic text-[11px]">"{ex.offeredDescription}"</p>
                          )}

                          <p className="text-slate-700 font-medium pt-1">
                            In exchange for your listing: <span className="text-blue-700 font-semibold">{ex.targetItemTitle}</span>
                          </p>
                        </div>
                        <Badge variant={ex.status} />
                      </div>

                      {/* Location & Handover details for active states */}
                      {ex.meetingLocation && (
                        <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg flex items-start gap-2.5 text-slate-800 text-xs">
                          <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <div>
                            <span className="font-semibold text-blue-900 block text-[11px] uppercase tracking-wider">Meetup Note &amp; Location:</span>
                            <span className="text-slate-900 font-medium">{ex.meetingLocation}</span>
                          </div>
                        </div>
                      )}

                      {/* Handover Pending Step Progress */}
                      {isExchangeActive(ex.status) && (
                        <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg space-y-2.5">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                            <div className="space-y-1">
                              <span className="font-semibold text-amber-900 text-xs flex items-center gap-1.5">
                                <ArrowLeftRight className="w-4 h-4 text-amber-700" />
                                In-Person Exchange Handshake in Progress
                              </span>
                              <div className="flex items-center gap-4 text-[11px]">
                                <span className={ex.ownerConfirmed ? 'text-emerald-700 font-semibold' : 'text-slate-600'}>
                                  {ex.ownerConfirmed ? '✓ You inspected offered item' : '• Pending your inspection'}
                                </span>
                                <span className={ex.proposerConfirmed ? 'text-emerald-700 font-semibold' : 'text-slate-600'}>
                                  {ex.proposerConfirmed ? '✓ Proposer confirmed target item' : '• Pending peer confirmation'}
                                </span>
                              </div>
                            </div>

                            {ex.ownerHandoverOtp && (
                              <div className="bg-white border border-amber-300 rounded px-2.5 py-1 text-center shadow-xs">
                                <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold">Your Code For Peer</span>
                                <span className="font-mono font-bold text-blue-700 tracking-wider text-sm">{ex.ownerHandoverOtp}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Reason message if rejected or cancelled */}
                      {(ex.rejectionReason || ex.cancellationReason) && (
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded text-slate-600 text-[11px]">
                          <strong>Note:</strong> {ex.rejectionReason || ex.cancellationReason}
                        </div>
                      )}

                      {/* Card Action Buttons */}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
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
                              onClick={() => handleOpenAcceptModal(ex)}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                              Accept &amp; Set Meetup Note
                            </Button>
                          </>
                        )}

                        {isExchangeActive(ex.status) && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelExchange(ex.id)}
                            >
                              Cancel Exchange
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => openExchangeHandover(ex, true)}
                            >
                              <KeyRound className="w-3.5 h-3.5 mr-1.5" />
                              {ex.ownerConfirmed ? 'View Exchange Handshake' : 'Verify & Inspect Peer Item (OTP)'}
                            </Button>
                          </>
                        )}

                        {isExchangeCompleted(ex.status) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openExchangeAuditLogs(ex)}
                          >
                            <ClipboardList className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                            View Condition Audit Logs
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  My Proposed Swaps ({sentExchanges.length})
                </h2>
                <span className="text-xs text-slate-500">
                  Items you have offered in exchange for campus listings
                </span>
              </div>

              {sentExchanges.length === 0 ? (
                <EmptyState
                  title="No proposed swaps sent"
                  description="Find an exchange listing in the catalog to propose a book or kit swap."
                />
              ) : (
                <div className="space-y-4">
                  {sentExchanges.map((ex) => (
                    <div
                      key={ex.id}
                      className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm space-y-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-slate-500">
                            You offered: <strong className="text-slate-900">{ex.offeredTitle}</strong>
                            {ex.offeredCondition && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200">
                                {ex.offeredCondition}
                              </span>
                            )}
                          </p>

                          <p className="text-slate-700 font-medium">
                            Target Listing: <strong className="text-blue-700">{ex.targetItemTitle}</strong>
                            <span className="text-slate-500 ml-1.5 font-normal">
                              (Owner: {ex.ownerName}{ex.ownerTrustScore ? ` • Trust ${ex.ownerTrustScore}/100` : ''})
                            </span>
                          </p>
                        </div>
                        <Badge variant={ex.status} />
                      </div>

                      {/* Location details */}
                      {ex.meetingLocation && (
                        <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg flex items-start gap-2.5 text-slate-800 text-xs">
                          <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <div>
                            <span className="font-semibold text-blue-900 block text-[11px] uppercase tracking-wider">Meetup Note &amp; Location from Owner:</span>
                            <span className="text-slate-900 font-medium">{ex.meetingLocation}</span>
                          </div>
                        </div>
                      )}

                      {/* Handover Pending Step Progress */}
                      {isExchangeActive(ex.status) && (
                        <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg space-y-2.5">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                            <div className="space-y-1">
                              <span className="font-semibold text-amber-900 text-xs flex items-center gap-1.5">
                                <ArrowLeftRight className="w-4 h-4 text-amber-700" />
                                In-Person Exchange Handshake in Progress
                              </span>
                              <div className="flex items-center gap-4 text-[11px]">
                                <span className={ex.proposerConfirmed ? 'text-emerald-700 font-semibold' : 'text-slate-600'}>
                                  {ex.proposerConfirmed ? '✓ You inspected target item' : '• Pending your inspection'}
                                </span>
                                <span className={ex.ownerConfirmed ? 'text-emerald-700 font-semibold' : 'text-slate-600'}>
                                  {ex.ownerConfirmed ? '✓ Owner confirmed your offered item' : '• Pending peer confirmation'}
                                </span>
                              </div>
                            </div>

                            {ex.proposerHandoverOtp && (
                              <div className="bg-white border border-amber-300 rounded px-2.5 py-1 text-center shadow-xs">
                                <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold">Your Code For Peer</span>
                                <span className="font-mono font-bold text-blue-700 tracking-wider text-sm">{ex.proposerHandoverOtp}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Reason message if rejected or cancelled */}
                      {(ex.rejectionReason || ex.cancellationReason) && (
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded text-slate-600 text-[11px]">
                          <strong>Note:</strong> {ex.rejectionReason || ex.cancellationReason}
                        </div>
                      )}

                      {/* Card Action Buttons */}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                        {isExchangePending(ex.status) && (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 w-full">
                            <span className="text-amber-800 bg-amber-50 px-2.5 py-1 rounded border border-amber-200 text-[11px] font-medium flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              Awaiting item owner to accept and confirm meetup details
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelExchange(ex.id)}
                            >
                              Cancel Proposal
                            </Button>
                          </div>
                        )}

                        {isExchangeActive(ex.status) && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelExchange(ex.id)}
                            >
                              Cancel Exchange
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => openExchangeHandover(ex, false)}
                            >
                              <KeyRound className="w-3.5 h-3.5 mr-1.5" />
                              {ex.proposerConfirmed ? 'View Exchange Handshake' : 'Verify & Inspect Target Item (OTP)'}
                            </Button>
                          </>
                        )}

                        {isExchangeCompleted(ex.status) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openExchangeAuditLogs(ex)}
                          >
                            <ClipboardList className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                            View Condition Audit Logs
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: Courses & Wishlist */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                  Departmental Courses &amp; Paid Masterclasses
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage your enrolled masterclasses and review paid courses saved in your personal wishlist.
                </p>
              </div>
              <Link to="/catalog?listingType=PAID_COURSE">
                <Button variant="primary" size="sm">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Browse Branch Courses
                </Button>
              </Link>
            </div>

            {/* Sub-tabs: Enrolled vs Course Wishlist */}
            <div className="flex items-center gap-2 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setCoursesSubTab('enrolled')}
                className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  coursesSubTab === 'enrolled'
                    ? 'border-blue-700 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Enrolled Courses ({enrolledCourses.length})
              </button>
              <button
                type="button"
                onClick={() => setCoursesSubTab('wishlist')}
                className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                  coursesSubTab === 'wishlist'
                    ? 'border-rose-600 text-rose-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                Saved Wishlist ({courseWishlist.length})
              </button>
            </div>

            {coursesSubTab === 'enrolled' && (
              <>
                {enrolledCourses.length === 0 ? (
                  <div className="space-y-6">
                    <EmptyState
                      title="No enrolled courses yet"
                      description="Explore structured paid courses curated for each branch, including computer science algorithms, VLSI design, thermodynamics, structural engineering, and machine learning."
                      action={
                        <Link to="/catalog?listingType=PAID_COURSE">
                          <Button variant="primary" size="sm">
                            Explore Paid Branch Masterclasses
                          </Button>
                        </Link>
                      }
                    />

                    {/* Popular Branch Courses Spotlight */}
                    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">Featured Branch Paid Courses</h3>
                          <p className="text-xs text-slate-500">Instant lifetime access to syllabus blueprints & exam prep sets</p>
                        </div>
                        <Link to="/catalog?listingType=PAID_COURSE" className="text-xs text-blue-600 font-semibold hover:underline">
                          View All Branches →
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 rounded-lg border border-blue-100 bg-blue-50/40 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">CS350</span>
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">₹499</span>
                            </div>
                            <h4 className="text-sm font-semibold text-slate-900">Advanced Data Structures & Algorithms</h4>
                            <p className="text-xs text-slate-600 line-clamp-2">Complete semester course with dynamic programming, graph algorithms, and code problem sets.</p>
                          </div>
                          <Link to="/catalog?listingType=PAID_COURSE" className="mt-4">
                            <Button variant="outline" size="sm" className="w-full text-xs">
                              Explore Course
                            </Button>
                          </Link>
                        </div>

                        <div className="p-4 rounded-lg border border-indigo-100 bg-indigo-50/40 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">AIML301</span>
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">₹549</span>
                            </div>
                            <h4 className="text-sm font-semibold text-slate-900">Machine Learning & Neural Networks</h4>
                            <p className="text-xs text-slate-600 line-clamp-2">Hands-on machine learning syllabus pack, PyTorch implementations, and dataset projects.</p>
                          </div>
                          <Link to="/catalog?listingType=PAID_COURSE" className="mt-4">
                            <Button variant="outline" size="sm" className="w-full text-xs">
                              Explore Course
                            </Button>
                          </Link>
                        </div>

                        <div className="p-4 rounded-lg border border-purple-100 bg-purple-50/40 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">EE380</span>
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">₹449</span>
                            </div>
                            <h4 className="text-sm font-semibold text-slate-900">Digital Signal Processing & Microcontrollers</h4>
                            <p className="text-xs text-slate-600 line-clamp-2">Filter design, FFT algorithms, MATLAB labs, and past examination papers.</p>
                          </div>
                          <Link to="/catalog?listingType=PAID_COURSE" className="mt-4">
                            <Button variant="outline" size="sm" className="w-full text-xs">
                              Explore Course
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {enrolledCourses.map((c) => (
                      <div
                        key={c.enrollmentId || c.courseId}
                        className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                                  {c.courseCode}
                                </span>
                                <span className="text-xs px-2 py-0.5 rounded font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                  PAID COURSE
                                </span>
                              </div>
                              <h3 className="text-base font-bold text-slate-900 leading-snug">{c.courseTitle}</h3>
                              <p className="text-xs text-slate-500">{c.department}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-xs text-slate-500 block">Fee Paid</span>
                              <span className="text-base font-bold text-emerald-700">₹{Number(c.price || 499).toFixed(0)}</span>
                            </div>
                          </div>

                          <div className="bg-slate-50 rounded-md p-3 border border-slate-200 text-xs space-y-1.5">
                            <div className="flex justify-between text-slate-600">
                              <span>Enrollment ID:</span>
                              <span className="font-mono font-bold text-slate-800">{c.enrollmentId}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                              <span>Transaction Ref:</span>
                              <span className="font-mono text-slate-700">{c.transactionRef}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                              <span>Payment Method:</span>
                              <span className="font-medium text-slate-800">{c.paymentMethod || 'UPI / Campus Card'}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                              <span>Enrolled On:</span>
                              <span className="text-slate-700">{new Date(c.enrolledAt).toLocaleDateString()}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50/80 p-2.5 rounded border border-emerald-200">
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                            <span>Lifetime Access Active • Full 4-Module Curriculum & Laboratory Packs Unlocked</span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                          <Link to={`/resource/${c.courseId}`} className="flex-1">
                            <Button variant="primary" size="sm" className="w-full">
                              <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                              Access Course Material
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadSyllabus(c.courseTitle, c.courseCode)}
                          >
                            <Download className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                            Syllabus Pack
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Course & Resources Wishlist View */}
            {coursesSubTab === 'wishlist' && (
              <>
                {courseWishlist.length === 0 ? (
                  <EmptyState
                    title="Your wishlist is empty"
                    description="You can wishlist paid departmental courses, lecture notes, textbooks, and lab gear from the catalog to keep track of topics you plan to study or borrow."
                    action={
                      <Link to="/catalog">
                        <Button variant="primary" size="sm">
                          Browse Catalog &amp; Courses
                        </Button>
                      </Link>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {courseWishlist.map((item) => {
                      const resId = item.resourceId || item.resource?.id;
                      const title = item.title || item.resource?.title || 'Academic Resource';
                      const courseCode = item.courseCode || item.resource?.courseCode;
                      const department = item.department || item.resource?.department;
                      const uploaderName = item.uploaderName || item.resource?.uploaderName || 'Campus Faculty / Student';
                      const price = item.price !== null && item.price !== undefined ? item.price : item.resource?.price;
                      const description = item.description || item.resource?.description;
                      const listingType = item.listingType || item.resource?.listingType;
                      const isCourse = listingType === 'PAID_COURSE' || item.category === 'ONLINE_COURSE';

                      return (
                        <div
                          key={item.wishlistId || item.id || resId}
                          className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-rose-300 transition-colors"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {courseCode && (
                                    <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                                      {courseCode}
                                    </span>
                                  )}
                                  <span className="text-xs px-2 py-0.5 rounded font-semibold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                                    <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                                    {isCourse ? 'WISHLISTED COURSE' : 'WISHLISTED ITEM'}
                                  </span>
                                </div>
                                <h3 className="text-base font-bold text-slate-900 leading-snug">{title}</h3>
                                <p className="text-xs text-slate-500">
                                  {department ? `${department} • ` : ''}Instructor / Uploader: {uploaderName}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-xs text-slate-500 block">
                                  {isCourse ? 'Course Price' : 'Access / Price'}
                                </span>
                                <span className="text-base font-bold text-emerald-700">
                                  {price && Number(price) > 0 ? `₹${Number(price).toFixed(0)}` : 'Campus Free'}
                                </span>
                              </div>
                            </div>

                            {description && (
                              <p className="text-xs text-slate-600 line-clamp-2">
                                {description}
                              </p>
                            )}

                            <div className="text-[11px] text-slate-400">
                              Wishlisted on {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'recently'}
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-slate-100">
                            <Link to={`/resources/${resId}`} className="flex-1">
                              <Button variant="primary" size="sm" className="w-full bg-emerald-700 hover:bg-emerald-800">
                                <GraduationCap className="w-3.5 h-3.5 mr-1.5" />
                                {isCourse ? 'Enroll / View Details' : 'View Resource Details'}
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={wishlistLoading}
                              onClick={() => handleRemoveCourseWishlist(resId)}
                              className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs"
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Tab: Student Favourites */}
        {activeTab === 'favorites' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                  Your Favourited Academic Resources ({myFavorites.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fast access to starred notes, textbooks, lab equipment, and exam problem sets.
                </p>
              </div>
              <Link to="/catalog">
                <Button variant="primary" size="sm">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Explore Catalog
                </Button>
              </Link>
            </div>

            {myFavorites.length === 0 ? (
              <EmptyState
                title="No favourited resources yet"
                description="Click the Star icon on any study material, question bank, or laboratory device across the catalog to pin it here for quick semester study."
                action={
                  <Link to="/catalog">
                    <Button variant="primary" size="sm">
                      Browse Academic Catalog
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myFavorites.map((fav) => (
                  <div
                    key={fav.favoriteId || fav.resourceId}
                    className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-3 hover:border-amber-300 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                          {fav.courseCode || 'GENERAL'}
                        </span>
                        <div className="flex items-center gap-1">
                          <Badge variant={fav.category} />
                          <Badge variant={fav.listingType} />
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">
                          {fav.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {fav.department} • By {fav.uploaderName} ({fav.uploaderTrustScore ?? 100}/100 Trust)
                        </p>
                      </div>

                      {fav.description && (
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {fav.description}
                        </p>
                      )}

                      {fav.price != null && (
                        <div className="text-xs font-semibold text-emerald-700">
                          Price: ₹{Number(fav.price).toFixed(0)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <Link to={`/resource/${fav.resourceId}`} className="flex-1">
                        <Button variant="primary" size="sm" className="w-full text-xs">
                          <BookOpen className="w-3.5 h-3.5 mr-1" />
                          View Resource
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={favoritesLoading}
                        onClick={() => handleRemoveFavorite(fav.resourceId)}
                        className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs"
                        title="Remove from favourites"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Security & Privacy */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            {/* Security Overview Callout */}
            <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-lg p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/10 rounded-lg text-emerald-400 border border-white/10 shrink-0">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold">Campus Security & Account Protection</h2>
                    <span className="text-[11px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                      ACTIVE & ENFORCED
                    </span>
                  </div>
                  <p className="text-xs text-blue-200 max-w-xl">
                    Your institutional account is protected with cryptographic JWT tokens, OWASP security headers, and automated brute-force rate limiting (accounts automatically lock after 5 consecutive failed login attempts for 15 minutes).
                  </p>
                </div>
              </div>
              <div className="bg-white/10 p-3 rounded-lg border border-white/10 text-xs space-y-1 shrink-0">
                <p className="text-blue-200">Account ID: <strong className="text-white font-mono">{user?.id}</strong></p>
                <p className="text-blue-200">Campus Trust: <strong className="text-emerald-300">{user?.trustScore ?? 100}/100</strong></p>
                <p className="text-blue-200">OWASP Protection: <strong className="text-white">Active (CSP, XSS, NoSniff)</strong></p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form 1: Change Password */}
              <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-5">
                <div className="border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-blue-600" />
                    Change Account Password
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update your login credentials. We enforce modern institutional security standards.
                  </p>
                </div>

                {passwordSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                {passwordError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-800 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <Input
                    label="Current Password"
                    type="password"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />

                  <Input
                    label="New Password"
                    type="password"
                    placeholder="Minimum 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    helperText="Must contain at least 8 characters with uppercase, lowercase, digit, and special symbol (@$!%*?&)"
                    required
                  />

                  <Input
                    label="Confirm New Password"
                    type="password"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />

                  <div className="pt-2 flex justify-end">
                    <Button type="submit" variant="primary" disabled={passwordLoading}>
                      {passwordLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                          Updating Password...
                        </>
                      ) : (
                        'Update Password'
                      )}
                    </Button>
                  </div>
                </form>
              </div>

              {/* Security Preferences & Info Sidebar */}
              <div className="space-y-6">
                {/* 2FA Handover Settings */}
                <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-blue-600" />
                    Handover 2-Factor OTP
                  </h3>
                  <p className="text-xs text-slate-500">
                    Require real-time single-use cryptographic OTP verification between student pairs before handing over physical books, lab devices, or calculators.
                  </p>

                  {twoFactorMessage && (
                    <div className="p-2.5 bg-blue-50 border border-blue-200 text-blue-800 rounded text-[11px]">
                      {twoFactorMessage}
                    </div>
                  )}

                  <label className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200 rounded-md cursor-pointer hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={twoFactorHandovers}
                      onChange={(e) => handleToggle2FA(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <span className="text-xs font-semibold text-slate-800 block">Enforce Handover OTP</span>
                      <span className="text-[11px] text-slate-500 block">
                        Prevents unauthorized checkouts by requiring borrower and lender handshake confirmation.
                      </span>
                    </div>
                  </label>
                </div>

                {/* Privacy & Communications */}
                <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-600" />
                    Privacy & Preferences
                  </h3>
                  <label className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200 rounded-md cursor-pointer hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={marketingOptIn}
                      onChange={(e) => handleToggleMarketing(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <span className="text-xs font-semibold text-slate-800 block">Academic Notifications & Course Alerts</span>
                      <span className="text-[11px] text-slate-500 block">
                        Receive email alerts when new paid masterclasses or branch resources are added.
                      </span>
                    </div>
                  </label>
                </div>

                {/* Active Session Details */}
                <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">Current Session Details</h3>
                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="flex justify-between border-b border-slate-100 pb-1.5">
                      <span>Auth Type:</span>
                      <strong className="text-slate-800 font-mono">Bearer JWT (HMAC-SHA256)</strong>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1.5">
                      <span>Status:</span>
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Authenticated
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1.5">
                      <span>Brute-force Shield:</span>
                      <strong className="text-slate-800">5 Max Attempts / 15m Lockout</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>OWASP Headers:</span>
                      <strong className="text-slate-800">SAMEORIGIN / nosniff</strong>
                    </div>
                  </div>
                </div>

                {/* Danger Zone: Account Deletion */}
                <div className="bg-red-50/70 border border-red-200 rounded-lg p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-red-900 flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-red-600" />
                    Danger Zone — Account Deletion
                  </h3>
                  <p className="text-xs text-red-700 leading-relaxed">
                    Need to remove your account from the PassItOn platform? Submitting a deletion request sends your profile to the campus platform administrator for verification and permanent removal.
                  </p>
                  {user?.deletionRequested ? (
                    <div className="p-3 bg-white border border-amber-300 rounded-md text-xs space-y-2">
                      <div className="flex items-center gap-2 text-amber-800 font-semibold">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Deletion request pending review
                      </div>
                      <p className="text-[11px] text-slate-600">
                        Submitted: {user.deletionRequestedAt ? new Date(user.deletionRequestedAt).toLocaleString() : 'Recently'}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCancelDeletionRequest}
                        className="w-full text-xs text-amber-900 border-amber-300 hover:bg-amber-50"
                      >
                        Cancel Deletion Request
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setDeletionModalOpen(true)}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold text-xs shadow-sm"
                    >
                      Request Account Deletion
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Handover / Return OTP Modal for Borrows */}
      {selectedBorrow && (
        <HandoverOtpModal
          isOpen={otpModalOpen}
          onClose={() => {
            setOtpModalOpen(false);
            setSelectedBorrow(null);
          }}
          borrowRequest={selectedBorrow}
          mode={otpModalMode}
          isLender={isLenderFlow}
          onSuccess={loadDashboardData}
        />
      )}

      {/* Exchange Handover & Condition Audit Modal */}
      {selectedExchange && (
        <ExchangeHandoverModal
          isOpen={exchangeModalOpen}
          onClose={() => {
            setExchangeModalOpen(false);
            setSelectedExchange(null);
          }}
          exchange={selectedExchange}
          isOwner={isExchangeOwnerFlow}
          onSuccess={loadDashboardData}
        />
      )}

      {/* Exchange Accept & Meetup Details Modal */}
      {selectedExchangeForAccept && (
        <ExchangeAcceptModal
          isOpen={acceptModalOpen}
          onClose={() => {
            setAcceptModalOpen(false);
            setSelectedExchangeForAccept(null);
          }}
          exchange={selectedExchangeForAccept}
          onSuccess={loadDashboardData}
        />
      )}

      {/* Exchange Condition Audit Trail Modal */}
      {auditLogsModalOpen && (
        <ExchangeAuditLogsModal
          isOpen={auditLogsModalOpen}
          onClose={() => {
            setAuditLogsModalOpen(false);
            setAuditLogsExchangeId(null);
          }}
          exchangeId={auditLogsExchangeId}
          exchangeTitle={auditLogsExchangeTitle}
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
    </main>
  );
}
