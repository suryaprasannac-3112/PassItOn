import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Textarea from '../components/common/Textarea';
import BorrowModal from '../components/BorrowModal';
import ExchangeModal from '../components/ExchangeModal';
import CopyrightReportModal from '../components/CopyrightReportModal';
import CourseEnrollmentModal from '../components/CourseEnrollmentModal';
import {
  Download,
  BookOpen,
  MapPin,
  Calendar,
  User as UserIcon,
  ShieldCheck,
  ShieldAlert,
  Star,
  Heart,
  MessageSquare,
  Sparkles,
  ArrowLeft,
  Share2,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  GraduationCap,
  Award,
  PlayCircle,
  FileText,
  CheckCircle2
} from 'lucide-react';

export default function ResourceDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [resource, setResource] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Faculty/Admin review actions state
  const [reviewActionLoading, setReviewActionLoading] = useState(false);

  // Modals state
  const [borrowModalOpen, setBorrowModalOpen] = useState(false);
  const [exchangeModalOpen, setExchangeModalOpen] = useState(false);
  const [copyrightModalOpen, setCopyrightModalOpen] = useState(false);
  const [enrollmentModalOpen, setEnrollmentModalOpen] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  // Favorites and Course Wishlist state
  const [isFavorited, setIsFavorited] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Review submission state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState(null);

  // Comment submission state
  const [commentContent, setCommentContent] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState(null);

  const fetchResourceData = async () => {
    setLoading(true);
    try {
      const [resData, reviewsData, commentsData] = await Promise.all([
        api.getResourceById(id),
        api.getReviews(id),
        api.getComments(id),
      ]);
      setResource(resData);
      setReviews(reviewsData || []);
      setComments(commentsData || []);

      if (isAuthenticated) {
        try {
          const favCheck = await api.checkIsFavorite(id);
          setIsFavorited(Boolean(favCheck?.isFavorited));
        } catch (_) {}

        try {
          const wishCheck = await api.checkIsWishlisted(id);
          setIsWishlisted(Boolean(wishCheck?.wishlisted));
        } catch (_) {
          try {
            const myWishlist = await api.getMyWishlist();
            const wishlisted = Array.isArray(myWishlist) && myWishlist.some((w) => String(w.resourceId || w.resource?.id) === String(id));
            setIsWishlisted(wishlisted);
          } catch (__) {}
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load resource details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResourceData();
    try {
      const enrolledList = JSON.parse(localStorage.getItem('passiton_enrolled_courses') || '[]');
      const enrolled = enrolledList.some((item) => String(item.courseId) === String(id));
      setIsEnrolled(enrolled);
    } catch (e) {
      setIsEnrolled(false);
    }
  }, [id, isAuthenticated]);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) return navigate('/login');
    try {
      setFavoriteLoading(true);
      if (isFavorited) {
        await api.removeFromFavorites(resource.id);
        setIsFavorited(false);
      } else {
        await api.addToFavorites(resource.id);
        setIsFavorited(true);
      }
    } catch (err) {
      alert(err.message || 'Failed to update favourites');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) return navigate('/login');
    try {
      setWishlistLoading(true);
      if (isWishlisted) {
        await api.removeFromWishlist(resource.id);
        setIsWishlisted(false);
      } else {
        await api.addToWishlist(resource.id);
        setIsWishlisted(true);
      }
    } catch (err) {
      alert(err.message || 'Failed to update course wishlist');
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    setReviewError(null);
    try {
      await api.submitReview(id, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewComment('');
      fetchResourceData();
    } catch (err) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSubmittingComment(true);
    setCommentError(null);
    try {
      await api.postComment(id, {
        content: commentContent,
      });
      setCommentContent('');
      fetchResourceData();
    } catch (err) {
      setCommentError(err.message || 'Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleFacultyApprove = async () => {
    try {
      setReviewActionLoading(true);
      await api.verifyResource(resource.id, {
        status: 'APPROVED',
        notes: `Verified & approved by ${user?.name || 'Faculty Member'} (${user?.department || 'Department'})`,
      });
      await fetchResourceData();
    } catch (err) {
      alert(err.message || 'Failed to approve resource');
    } finally {
      setReviewActionLoading(false);
    }
  };

  const handleFacultyReject = async () => {
    const reason = prompt(
      `Please provide feedback/reason for declining "${resource.title}":`,
      'Resource requires syllabus correction or syllabus-approved content.'
    );
    if (reason === null) return;

    try {
      setReviewActionLoading(true);
      await api.verifyResource(resource.id, {
        status: 'REJECTED',
        notes: reason.trim(),
      });
      await fetchResourceData();
    } catch (err) {
      alert(err.message || 'Failed to decline resource');
    } finally {
      setReviewActionLoading(false);
    }
  };

  if (loading) {
    return (
      <main id="main-content" className="flex-1 py-12 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 animate-pulse space-y-6">
          <div className="h-6 w-32 bg-slate-200 rounded"></div>
          <div className="h-10 w-3/4 bg-slate-200 rounded"></div>
          <div className="h-64 bg-white rounded-lg border border-slate-200"></div>
        </div>
      </main>
    );
  }

  if (error || !resource) {
    return (
      <main id="main-content" className="flex-1 py-16 bg-slate-50">
        <div className="max-w-md mx-auto px-4 text-center">
          <h1 className="text-lg font-bold text-slate-900 mb-2">Resource Not Available</h1>
          <p className="text-xs text-slate-600 mb-6">{error || 'This academic resource could not be found.'}</p>
          <Link to="/catalog">
            <Button variant="primary" size="sm">
              Return to Catalog
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  const isOwner = isAuthenticated && user?.id === resource.uploaderId;
  const isFacultyOrAdmin = user?.role === 'ROLE_FACULTY' || user?.role === 'ROLE_ADMIN';
  const isApproved = resource.verificationStatus === 'APPROVED';

  return (
    <main id="main-content" className="flex-1 py-8 bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Navigation */}
        <div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded p-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Catalog
          </Link>
        </div>

        {/* Verification Status Banner */}
        {resource.verificationStatus === 'PENDING' && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 text-amber-800 rounded-md shrink-0 mt-0.5">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-900">
                  {isFacultyOrAdmin
                    ? 'Faculty Review Required'
                    : isOwner
                    ? 'Awaiting Faculty Approval'
                    : 'Resource Under Faculty Review'}
                </h3>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  {isFacultyOrAdmin
                    ? `This resource was submitted by student ${resource.uploaderName} and requires faculty review to ensure academic compliance before public release.`
                    : isOwner
                    ? 'Your upload has been submitted and is currently in the review queue for department faculty. It will appear publicly in the catalog once approved.'
                    : 'This student upload is currently undergoing faculty review and is not yet available for public distribution.'}
                </p>
              </div>
            </div>

            {isFacultyOrAdmin && (
              <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleFacultyReject}
                  disabled={reviewActionLoading}
                  className="border-amber-300 text-amber-900 hover:bg-amber-100"
                >
                  <XCircle className="w-4 h-4 mr-1 text-red-600" aria-hidden="true" />
                  Decline
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleFacultyApprove}
                  loading={reviewActionLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <CheckCircle className="w-4 h-4 mr-1" aria-hidden="true" />
                  Approve Listing
                </Button>
              </div>
            )}
          </div>
        )}

        {resource.verificationStatus === 'REJECTED' && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 flex items-start gap-3">
            <div className="p-2 bg-rose-100 text-rose-800 rounded-md shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-900">Revision Requested / Declined by Faculty</h3>
              <p className="text-xs text-rose-800 mt-1 leading-relaxed">
                This listing did not pass academic review. Please check syllabus requirements or update your listing.
              </p>
            </div>
          </div>
        )}

        {/* Resource Header Card */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                {resource.courseCode}
              </span>
              <Badge variant={resource.category} />
              <Badge variant={resource.listingType} />
              {isApproved && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Faculty Approved
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Favorites toggle */}
              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={favoriteLoading}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-all ${
                  isFavorited
                    ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
                title={isFavorited ? 'Remove from Favourites' : 'Add to Favourites'}
              >
                <Star className={`w-3.5 h-3.5 ${isFavorited ? 'text-amber-500 fill-amber-400' : 'text-slate-400'}`} />
                <span>{isFavorited ? 'Favourited' : 'Add to Favourites'}</span>
              </button>

              {/* Wishlist toggle */}
              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={wishlistLoading}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-all ${
                  isWishlisted
                    ? 'bg-rose-50 text-rose-900 border-rose-300 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
                title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
              >
                <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-slate-400'}`} />
                <span>
                  {isWishlisted
                    ? (resource.listingType === 'PAID_COURSE' ? 'Course Wishlisted' : 'In Wishlist')
                    : (resource.listingType === 'PAID_COURSE' ? 'Wishlist Course' : 'Add to Wishlist')}
                </span>
              </button>

              <Badge variant={resource.availability} />
            </div>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
              {resource.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1.5">
              Department of {resource.department} • Listed on {new Date(resource.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line border-t border-slate-100 pt-4">
            {resource.description || 'No description provided.'}
          </div>

          {/* Physical Specifications / Meetup Location */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
            <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
              <span className="text-slate-500 block mb-0.5">Condition Grade</span>
              <Badge variant={resource.conditionStatus} />
            </div>

            {resource.location && (
              <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
                <span className="text-slate-500 block mb-0.5">Handover Location</span>
                <span className="font-medium text-slate-800 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" aria-hidden="true" />
                  {resource.location}
                </span>
              </div>
            )}

            <div className="p-3 bg-slate-50 rounded-md border border-slate-200">
              <span className="text-slate-500 block mb-0.5">Listed By</span>
              <span className="font-medium text-slate-800 flex items-center gap-1">
                <UserIcon className="w-3 h-3 text-slate-400" aria-hidden="true" />
                {resource.uploaderName} ({resource.uploaderTrustScore}/100 Trust)
              </span>
            </div>
          </div>

          {/* Primary Operations & Handover Triggers */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Digital Download */}
              {resource.listingType === 'DIGITAL_DOWNLOAD' && (
                (isApproved || isFacultyOrAdmin || isOwner) ? (
                  <a
                    href={api.downloadResourceFileUrl(resource.id)}
                    download={resource.fileName || 'resource.pdf'}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md bg-blue-700 text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 transition-colors"
                  >
                    <Download className="w-4 h-4 mr-2" aria-hidden="true" />
                    Download Academic File ({resource.fileName || 'PDF'})
                  </a>
                ) : (
                  <Button variant="outline" size="sm" disabled>
                    Pending Faculty Approval
                  </Button>
                )
              )}

              {/* Physical Borrow */}
              {resource.listingType === 'PHYSICAL_BORROW' && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="primary"
                    onClick={() => {
                      if (!isAuthenticated) return navigate('/login');
                      setBorrowModalOpen(true);
                    }}
                    disabled={!isApproved || isOwner || resource.availability !== 'AVAILABLE'}
                  >
                    {!isApproved ? 'Awaiting Faculty Approval' : 'Request to Borrow'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (!isAuthenticated) return navigate('/login');
                      setExchangeModalOpen(true);
                    }}
                    disabled={!isApproved || isOwner || resource.availability !== 'AVAILABLE'}
                  >
                    Propose Material Swap
                  </Button>
                </div>
              )}

              {/* Physical Exchange */}
              {resource.listingType === 'PHYSICAL_EXCHANGE' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    if (!isAuthenticated) return navigate('/login');
                    setExchangeModalOpen(true);
                  }}
                  disabled={!isApproved || isOwner || resource.availability !== 'AVAILABLE'}
                >
                  {!isApproved ? 'Awaiting Faculty Approval' : 'Request Exchange'}
                </Button>
              )}

              {/* Physical Buy */}
              {resource.listingType === 'PHYSICAL_BUY' && (
                <div className="flex items-center gap-3">
                  <div className="text-sm font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200">
                    Price: ₹{resource.price ? Number(resource.price).toFixed(2) : 'Negotiable'}
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => {
                      if (!isAuthenticated) return navigate('/login');
                      alert(`To purchase, arrange in-person campus handover at ${resource.location || 'campus library'}. PassItOn facilitates direct peer exchanges without intermediary fees.`);
                    }}
                    disabled={isOwner}
                  >
                    Arrange In-Person Purchase
                  </Button>
                </div>
              )}

              {/* Paid Academic Course / Masterclass */}
              {resource.listingType === 'PAID_COURSE' && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full">
                  <div className="text-sm font-bold text-emerald-950 bg-emerald-50 px-3.5 py-1.5 rounded-md border border-emerald-200 font-mono">
                    Course Fee: ₹{resource.price ? Number(resource.price).toFixed(2) : '499.00'}
                  </div>

                  {isEnrolled ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-emerald-600 text-white shadow-xs">
                        <CheckCircle2 className="w-4 h-4" />
                        Enrolled Member
                      </span>
                      {resource.fileName && (
                        <a
                          href={api.downloadResourceFileUrl(resource.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="primary" size="sm">
                            <Download className="w-4 h-4 mr-1.5" />
                            Download Complete Course Material
                          </Button>
                        </a>
                      )}
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      className="bg-emerald-700 hover:bg-emerald-800"
                      onClick={() => {
                        if (!isAuthenticated) return navigate('/login');
                        setEnrollmentModalOpen(true);
                      }}
                    >
                      <GraduationCap className="w-4 h-4 mr-1.5" />
                      Enroll in Masterclass (Instant Access)
                    </Button>
                  )}
                </div>
              )}

              {/* AI Study tools generator link - for students and general learners */}
              {user?.role !== 'ROLE_FACULTY' && (
                <Link
                  to={`/ai-study-tools?resourceId=${resource.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Generate AI Flashcards &amp; Quiz
                </Link>
              )}
            </div>

            {/* Copyright Violation Report trigger */}
            <button
              type="button"
              onClick={() => setCopyrightModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-700 font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-600 rounded px-1"
            >
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              Report Copyright Violation
            </button>
          </div>
        </div>

        {/* Course Curriculum & Syllabus Section (For Paid Masterclasses) */}
        {resource.listingType === 'PAID_COURSE' && (
          <section className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 space-y-6" aria-labelledby="curriculum-heading">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Comprehensive Curriculum
                  </span>
                  <span className="text-xs text-slate-500 font-medium">36 Total Hours • 24 Video Lectures</span>
                </div>
                <h2 id="curriculum-heading" className="text-xl font-bold text-slate-900">
                  Course Syllabus &amp; Learning Modules
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Structured branch syllabus designed for semester exam preparation and industry placement competency.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-center gap-2 font-medium">
                  <Award className="w-4 h-4 text-blue-700" />
                  <span>Institutional Certificate Included</span>
                </div>
              </div>
            </div>

            {/* Modules Grid */}
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-blue-700 text-white text-xs flex items-center justify-center font-bold">1</span>
                    Module 1: Fundamental Theory &amp; Core Architecture
                  </span>
                  <span className="text-xs text-slate-500">6 Lessons • 8 hrs</span>
                </div>
                <p className="text-xs text-slate-600 pl-8">
                  Theoretical foundations, mathematical modeling, system specifications, and core academic principles required for university examinations.
                </p>
                <div className="pl-8 pt-1 flex items-center gap-3 text-[11px] text-blue-700 font-medium">
                  <span className="flex items-center gap-1"><PlayCircle className="w-3.5 h-3.5" /> High-definition lecture stream</span>
                  <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Downloadable formula sheet &amp; slides</span>
                </div>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-blue-700 text-white text-xs flex items-center justify-center font-bold">2</span>
                    Module 2: Practical Lab Simulation &amp; Hands-On Implementation
                  </span>
                  <span className="text-xs text-slate-500">8 Lessons • 12 hrs</span>
                </div>
                <p className="text-xs text-slate-600 pl-8">
                  Step-by-step laboratory exercises, debugging walkthroughs, component interfacing, and software modeling environments.
                </p>
                <div className="pl-8 pt-1 flex items-center gap-3 text-[11px] text-blue-700 font-medium">
                  <span className="flex items-center gap-1"><PlayCircle className="w-3.5 h-3.5" /> Live code &amp; schematic demos</span>
                  <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Lab kit starter source files</span>
                </div>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-blue-700 text-white text-xs flex items-center justify-center font-bold">3</span>
                    Module 3: Industry Projects &amp; Optimization
                  </span>
                  <span className="text-xs text-slate-500">6 Lessons • 10 hrs</span>
                </div>
                <p className="text-xs text-slate-600 pl-8">
                  Commercial best practices, scalability benchmarks, industrial design standards, and real-world problem breakdowns.
                </p>
                <div className="pl-8 pt-1 flex items-center gap-3 text-[11px] text-blue-700 font-medium">
                  <span className="flex items-center gap-1"><PlayCircle className="w-3.5 h-3.5" /> Industry case study analysis</span>
                  <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Production project template</span>
                </div>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-blue-700 text-white text-xs flex items-center justify-center font-bold">4</span>
                    Module 4: Examination Problem Banks, Faculty Q&amp;A &amp; Certification
                  </span>
                  <span className="text-xs text-slate-500">4 Lessons • 6 hrs</span>
                </div>
                <p className="text-xs text-slate-600 pl-8">
                  Review of past 5 years university question patterns, worked solutions, faculty office hours schedule, and verified certificate issuance.
                </p>
                <div className="pl-8 pt-1 flex items-center gap-3 text-[11px] text-blue-700 font-medium">
                  <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" /> Certificate of Course Completion</span>
                  <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Master test paper solutions</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Academic Reviews & Ratings */}
        <section className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 space-y-6" aria-labelledby="reviews-heading">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 id="reviews-heading" className="text-lg font-bold text-slate-900">
                Peer Reviews &amp; Ratings
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Authentic feedback from students who borrowed or studied this material
              </p>
            </div>
            {reviews.length > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-50 text-amber-900 px-2.5 py-1 rounded border border-amber-200 text-xs font-semibold">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                <span>{resource.averageRating} / 5 ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</span>
              </div>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="p-6 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
              <p className="text-xs font-semibold text-slate-700">No reviews yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Be the first to review this resource after reading or borrowing.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="p-4 bg-slate-50 rounded-md border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">
                      {r.userName} ({r.userDepartment})
                    </span>
                    <div className="flex items-center gap-1 text-amber-600 font-semibold">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                      {r.rating}/5
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{r.comment}</p>
                  <p className="text-[10px] text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}

          {/* Submit Review Form */}
          {isAuthenticated && !isOwner && (
            <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-slate-100 space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Submit Your Review
              </h3>

              {reviewError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded text-xs font-medium text-red-700">
                  {reviewError}
                </div>
              )}

              <div className="flex items-center gap-2">
                <label htmlFor="review-rating" className="text-xs font-medium text-slate-700">
                  Rating:
                </label>
                <select
                  id="review-rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="text-xs border border-slate-300 rounded px-2 py-1 bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value={5}>5 Stars - Highly Recommended</option>
                  <option value={4}>4 Stars - Very Good</option>
                  <option value={3}>3 Stars - Adequate</option>
                  <option value={2}>2 Stars - Needs Improvement</option>
                  <option value={1}>1 Star - Poor Quality / Missing Pages</option>
                </select>
              </div>

              <Textarea
                label="Review Feedback"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share constructive feedback regarding syllabus relevance, legibility of notes, or hardware condition..."
                rows={3}
                required
              />

              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="sm" loading={submittingReview}>
                  Submit Review
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* Discussion Q&A Thread */}
        <section className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 space-y-6" aria-labelledby="discussion-heading">
          <div className="border-b border-slate-100 pb-4">
            <h2 id="discussion-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" aria-hidden="true" />
              Academic Q&amp;A Discussion Thread
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ask questions about specific chapters, hardware compatibility, or exam prep
            </p>
          </div>

          {comments.length === 0 ? (
            <div className="p-6 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
              <p className="text-xs font-semibold text-slate-700">No questions posted yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Have a question about this material? Ask the author or peers in your course.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {comments.map((c) => (
                <div key={c.id} className="p-3.5 bg-slate-50 rounded-md border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">
                      {c.authorName} <span className="font-normal text-slate-500">({c.authorDepartment})</span>
                    </span>
                    <span className="text-[10px]">{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">{c.content}</p>
                </div>
              ))}
            </div>
          )}

          {/* Post Question Form */}
          {isAuthenticated ? (
            <form onSubmit={handleCommentSubmit} className="pt-4 border-t border-slate-100 space-y-3">
              {commentError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded text-xs font-medium text-red-700">
                  {commentError}
                </div>
              )}
              <Textarea
                label="Ask a Question / Post Comment"
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="Ask about chapter scope, pinouts for lab hardware, or textbook edition differences..."
                rows={2}
                required
              />
              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="sm" loading={submittingComment}>
                  Post Comment
                </Button>
              </div>
            </form>
          ) : (
            <div className="pt-4 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-500">
                <Link to="/login" className="text-blue-700 font-semibold underline">
                  Sign in
                </Link>{' '}
                to participate in academic Q&amp;A discussions.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Modals */}
      <BorrowModal
        isOpen={borrowModalOpen}
        onClose={() => setBorrowModalOpen(false)}
        resource={resource}
        onSuccess={() => {
          fetchResourceData();
          navigate('/dashboard');
        }}
      />

      <ExchangeModal
        isOpen={exchangeModalOpen}
        onClose={() => setExchangeModalOpen(false)}
        resource={resource}
        onSuccess={() => {
          fetchResourceData();
          navigate('/dashboard');
        }}
      />

      <CopyrightReportModal
        isOpen={copyrightModalOpen}
        onClose={() => setCopyrightModalOpen(false)}
        resource={resource}
      />

      <CourseEnrollmentModal
        isOpen={enrollmentModalOpen}
        onClose={() => setEnrollmentModalOpen(false)}
        course={resource}
        onEnrollmentSuccess={() => {
          setIsEnrolled(true);
          fetchResourceData();
        }}
      />
    </main>
  );
}
