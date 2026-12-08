import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import {
  Search,
  BookOpen,
  Cpu,
  FileText,
  HelpCircle,
  ShieldCheck,
  KeyRound,
  ArrowLeftRight,
  ChevronRight,
  GraduationCap
} from 'lucide-react';

const categories = [
  { id: 'LECTURE_NOTES', label: 'Lecture Notes & Guides', icon: FileText, desc: 'Verified student & faculty course notes' },
  { id: 'TEXTBOOK', label: 'Course Textbooks', icon: BookOpen, desc: 'Core syllabus books available for swap or loan' },
  { id: 'LAB_HARDWARE', label: 'Lab Hardware & Kits', icon: Cpu, desc: 'Breadboards, microcontrollers & instruments' },
  { id: 'EXAM_PAPER', label: 'Past Exam Papers', icon: HelpCircle, desc: 'Semester test archives with worked solutions' },
];

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [keyword, setKeyword] = useState('');
  const [recentResources, setRecentResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user?.role === 'ROLE_ADMIN') {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    async function loadRecent() {
      try {
        const data = await api.getRecentResources();
        setRecentResources(data || []);
      } catch (err) {
        console.error('Failed to load recent resources:', err);
      } finally {
        setLoading(false);
      }
    }
    loadRecent();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/catalog?keyword=${encodeURIComponent(keyword.trim())}`);
    } else {
      navigate('/catalog');
    }
  };

  return (
    <main id="main-content" className="flex-1">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200 py-12 md:py-20" aria-labelledby="hero-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-800 mb-6">
              <GraduationCap className="w-4 h-4 text-blue-700" aria-hidden="true" />
              <span>Campus Academic Exchange Platform</span>
            </div>

            <h1
              id="hero-heading"
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-tight"
            >
              Share, discover and exchange academic resources with your campus community.
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              A localized, secure web system for borrowing textbooks, lab hardware, and sharing course notes within academic institutions. Every physical handover is token-verified to prevent lost items and ensure peer accountability.
            </p>

            {/* Accessible Search Form */}
            <form onSubmit={handleSearchSubmit} className="mt-8 flex flex-col sm:flex-row gap-2 max-w-2xl">
              <div className="relative flex-1">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Search by course code (e.g. CS101, EE204), topic, or textbook title..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-md shadow-sm focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  aria-label="Search academic resources"
                />
              </div>
              <Button type="submit" variant="primary" size="lg" className="shrink-0">
                Search Catalog
              </Button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Popular Course Codes:</span>
              {['CS101', 'EE201', 'CS202', 'EE305', 'PHY101', 'ME101'].map((code) => (
                <Link
                  key={code}
                  to={`/catalog?courseCode=${code}`}
                  className="font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition-colors"
                >
                  {code}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Category Grid */}
      <section className="py-12 bg-slate-50 border-b border-slate-200" aria-labelledby="categories-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 id="categories-heading" className="text-xl font-bold text-slate-900">
                Browse Resources by Category
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Explore catalog materials organized by academic domain
              </p>
            </div>
            <Link
              to="/catalog"
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1"
            >
              View Full Catalog <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.id}
                  to={`/catalog?category=${cat.id}`}
                  className="group p-5 bg-white rounded-lg border border-slate-200 hover:border-blue-400 hover:shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="w-10 h-10 bg-slate-100 group-hover:bg-blue-50 text-slate-700 group-hover:text-blue-700 rounded-md flex items-center justify-center transition-colors mb-3">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {cat.label}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {cat.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Catalog Items */}
      <section className="py-12 bg-white border-b border-slate-200" aria-labelledby="recent-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 id="recent-heading" className="text-xl font-bold text-slate-900">
                Recently Shared Resources
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Direct peer-to-peer listings from students and faculty
              </p>
            </div>
            <Link
              to="/catalog"
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1"
            >
              Explore All <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-48 bg-slate-100 rounded-lg border border-slate-200"></div>
              ))}
            </div>
          ) : recentResources.length === 0 ? (
            <EmptyState
              title="No resources listed yet"
              description="Be the first student or faculty member to upload notes or list a textbook for exchange."
              action={
                <Link to="/upload">
                  <Button variant="primary" size="sm">
                    Upload Resource
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentResources.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col bg-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all overflow-hidden"
                >
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {item.courseCode}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {item.price && (
                          <span className="font-bold text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono">
                            ₹{Number(item.price).toFixed(2)}
                          </span>
                        )}
                        <Badge variant={item.listingType} />
                      </div>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 hover:text-blue-700 transition-colors">
                      <Link to={`/resources/${item.id}`}>{item.title}</Link>
                    </h3>

                    <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed flex-1">
                      {item.description || 'No additional description provided.'}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>{item.department}</span>
                      <Badge variant={item.category} />
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">
                      By {item.uploaderName}
                    </span>
                    <Link
                      to={`/resources/${item.id}`}
                      className="font-semibold text-blue-700 hover:text-blue-800"
                    >
                      View Details &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How Token-Verified Exchange Works */}
      <section className="py-14 bg-slate-50 border-b border-slate-200" aria-labelledby="workflow-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 id="workflow-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
              Accountable Physical Exchange Workflow
            </h2>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Unlike informal chat channels with zero accountability, PassItOn safely governs every step of physical borrowing through deterministic state verification.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 bg-white rounded-lg border border-slate-200 space-y-2">
              <div className="w-8 h-8 bg-blue-50 text-blue-700 rounded flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Search by Course</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Filter strictly by verified course code, department, or required lab equipment instead of scrolling lost chat threads.
              </p>
            </div>

            <div className="p-5 bg-white rounded-lg border border-slate-200 space-y-2">
              <div className="w-8 h-8 bg-blue-50 text-blue-700 rounded flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Request &amp; Trust Gate</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Submit a borrow duration or swap offer. High-value lab hardware requires a minimum Campus Trust Score threshold.
              </p>
            </div>

            <div className="p-5 bg-white rounded-lg border border-slate-200 space-y-2">
              <div className="w-8 h-8 bg-blue-50 text-blue-700 rounded flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h3 className="text-sm font-semibold text-slate-900">OTP Handover Verification</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Meet on campus. The lender verifies the borrower's 6-digit mutual OTP token before releasing physical equipment.
              </p>
            </div>

            <div className="p-5 bg-white rounded-lg border border-slate-200 space-y-2">
              <div className="w-8 h-8 bg-blue-50 text-blue-700 rounded flex items-center justify-center font-bold text-sm">
                4
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Condition Log &amp; Score</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lenders inspect condition and verify return OTP upon return. On-time returns boost your campus trust score.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Policy Commitment */}
      <section className="py-12 bg-white" aria-labelledby="commitment-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-6 md:p-8 bg-slate-900 text-white rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Academic Integrity &amp; Copyright Adherence</span>
              </div>
              <h3 id="commitment-heading" className="text-lg sm:text-xl font-bold">
                Built strictly for institutional academic collaboration
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                PassItOn does not host pirated commercial publications. All shared notes and study materials are reviewed under academic honor principles, with direct copyright takedown reporting available on every resource.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to="/terms-and-conditions">
                <Button variant="outline" size="sm" className="border-slate-700 text-slate-200 hover:bg-slate-800">
                  Read Honor Code
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm" className="bg-blue-600 hover:bg-blue-500">
                  Create Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
