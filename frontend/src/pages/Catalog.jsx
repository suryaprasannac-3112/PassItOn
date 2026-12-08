import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import { Search, Filter, RotateCcw, Download, BookOpen, Layers, Shield, Star, Heart, Bookmark } from 'lucide-react';

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'TEXTBOOK', label: 'Textbooks' },
  { value: 'LECTURE_NOTES', label: 'Lecture Notes' },
  { value: 'LAB_HARDWARE', label: 'Lab Hardware & Kits' },
  { value: 'EXAM_PAPER', label: 'Exam Papers' },
  { value: 'STUDY_GUIDE', label: 'Study Guides' },
  { value: 'ONLINE_COURSE', label: 'Online Courses & Masterclasses' },
];

const listingTypes = [
  { value: '', label: 'All Operations' },
  { value: 'PAID_COURSE', label: 'Paid Courses' },
  { value: 'DIGITAL_DOWNLOAD', label: 'Digital Download' },
  { value: 'PHYSICAL_BORROW', label: 'Borrow (P2P)' },
  { value: 'PHYSICAL_EXCHANGE', label: 'Exchange Swap' },
  { value: 'PHYSICAL_BUY', label: 'Peer Sale' },
];

export default function Catalog() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'ROLE_ADMIN') {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const [searchParams, setSearchParams] = useSearchParams();

  const [resources, setResources] = useState([]);
  const [courseCodes, setCourseCodes] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [favoritedIds, setFavoritedIds] = useState(new Set());
  const [wishlistedIds, setWishlistedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const keyword = searchParams.get('keyword') || '';
  const courseCode = searchParams.get('courseCode') || '';
  const department = searchParams.get('department') || '';
  const category = searchParams.get('category') || '';
  const listingType = searchParams.get('listingType') || '';
  const facultyOnly = searchParams.get('facultyOnly') === 'true';

  useEffect(() => {
    async function loadMeta() {
      try {
        const [codes, depts] = await Promise.all([
          api.getCourseCodes(),
          api.getDepartments(),
        ]);
        setCourseCodes(codes || []);
        setDepartments(depts || []);
      } catch (err) {
        console.error('Failed to load filter metadata:', err);
      }
    }
    loadMeta();
  }, []);

  useEffect(() => {
    async function fetchCatalog() {
      setLoading(true);
      try {
        const data = await api.getResources({
          keyword,
          courseCode,
          department,
          category,
          listingType,
          facultyOnly: facultyOnly ? true : undefined,
        });
        setResources(Array.isArray(data) ? data : (data?.content || []));
      } catch (err) {
        console.error('Failed to fetch resources:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCatalog();
  }, [keyword, courseCode, department, category, listingType, facultyOnly]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) {
      next.set(key, val);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  useEffect(() => {
    if (!user) return;
    async function loadUserFavsAndWishlist() {
      try {
        const [favs, wish] = await Promise.all([
          api.getMyFavorites(),
          api.getMyWishlist(),
        ]);
        if (Array.isArray(favs)) {
          setFavoritedIds(new Set(favs.map((f) => f.resourceId || f.resource?.id).filter(Boolean)));
        }
        if (Array.isArray(wish)) {
          setWishlistedIds(new Set(wish.map((w) => w.resourceId || w.resource?.id).filter(Boolean)));
        }
      } catch (e) {
        console.error('Error fetching favorites/wishlist in catalog', e);
      }
    }
    loadUserFavsAndWishlist();
  }, [user]);

  const handleToggleFavorite = async (e, resourceId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please log in to add items to your Favourites.');
      return;
    }
    const isFav = favoritedIds.has(resourceId) || favoritedIds.has(Number(resourceId));
    try {
      if (isFav) {
        await api.removeFromFavorites(resourceId);
        setFavoritedIds((prev) => {
          const next = new Set(prev);
          next.delete(resourceId);
          next.delete(Number(resourceId));
          return next;
        });
      } else {
        await api.addToFavorites(resourceId);
        setFavoritedIds((prev) => new Set([...prev, resourceId, Number(resourceId)]));
      }
    } catch (err) {
      alert(err.message || 'Failed to update favourites');
    }
  };

  const handleToggleWishlist = async (e, resourceId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please log in to wishlist items.');
      return;
    }
    const isWish = wishlistedIds.has(resourceId) || wishlistedIds.has(Number(resourceId));
    try {
      if (isWish) {
        await api.removeFromWishlist(resourceId);
        setWishlistedIds((prev) => {
          const next = new Set(prev);
          next.delete(resourceId);
          next.delete(Number(resourceId));
          return next;
        });
      } else {
        await api.addToWishlist(resourceId);
        setWishlistedIds((prev) => new Set([...prev, resourceId, Number(resourceId)]));
      }
    } catch (err) {
      alert(err.message || 'Failed to update wishlist');
    }
  };

  const hasActiveFilters = !!(keyword || courseCode || department || category || listingType);

  return (
    <main id="main-content" className="flex-1 py-8 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Academic Material Catalog
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Search course notes, textbooks, and laboratory equipment shared by verified campus peers.
          </p>
        </div>

        {/* Filter Panel */}
        <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-sm mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Keyword Search */}
            <div className="lg:col-span-2">
              <label htmlFor="catalog-search" className="block text-xs font-semibold text-slate-700 mb-1">
                Search Title / Description
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="catalog-search"
                  type="search"
                  value={keyword}
                  onChange={(e) => updateParam('keyword', e.target.value)}
                  placeholder="e.g. Algorithms, breadboard, physics..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Course Code Filter */}
            <div>
              <label htmlFor="course-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Course Code
              </label>
              <select
                id="course-select"
                value={courseCode}
                onChange={(e) => updateParam('courseCode', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:border-blue-600"
              >
                <option value="">All Course Codes</option>
                {courseCodes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Department Filter */}
            <div>
              <label htmlFor="dept-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Department
              </label>
              <select
                id="dept-select"
                value={department}
                onChange={(e) => updateParam('department', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:border-blue-600"
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <label htmlFor="category-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="category-select"
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:border-blue-600"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500 font-medium">Operation:</span>
              {listingTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => updateParam('listingType', type.value)}
                  className={`px-2.5 py-1 rounded border text-xs font-medium transition-colors ${
                    listingType === type.value
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {type.label}
                </button>
              ))}

              {/* Faculty-exclusive vault filter button */}
              {user?.role === 'ROLE_FACULTY' && (
                <button
                  type="button"
                  onClick={() => updateParam('facultyOnly', facultyOnly ? '' : 'true')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold transition-colors border ${
                    facultyOnly
                      ? 'bg-purple-700 text-white border-purple-700 shadow-xs'
                      : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 text-purple-600" />
                  Faculty Vault
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-semibold text-slate-700">
            {loading ? 'Searching resources...' : `Showing ${resources.length} academic resource${resources.length === 1 ? '' : 's'}`}
            {facultyOnly && <span className="ml-2 text-purple-700 font-bold">(Restricted Faculty Vault)</span>}
          </p>
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-56 bg-white rounded-lg border border-slate-200"></div>
            ))}
          </div>
        ) : resources.length === 0 ? (
          <EmptyState
            title="No academic resources found"
            description="Try widening your search terms or clearing department/course code filters."
            action={
              hasActiveFilters ? (
                <Button variant="outline" size="sm" onClick={handleClearFilters}>
                  Clear All Filters
                </Button>
              ) : (
                <Link to="/upload">
                  <Button variant="primary" size="sm">
                    Upload Resource
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all flex flex-col overflow-hidden"
              >
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {item.courseCode}
                      </span>
                      {item.facultyOnly && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200">
                          <Shield className="w-3 h-3 text-purple-700" />
                          Faculty Only
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {item.price && (
                        <span className="font-bold text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono">
                          ₹{Number(item.price).toFixed(2)}
                        </span>
                      )}
                      <Badge variant={item.listingType} />
                      <button
                        type="button"
                        onClick={(e) => handleToggleFavorite(e, item.id)}
                        className={`p-1 rounded-md transition-colors ${
                          favoritedIds.has(item.id)
                            ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                            : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100'
                        }`}
                        title={favoritedIds.has(item.id) ? 'In Favourites' : 'Add to Favourites'}
                      >
                        <Star className={`w-3.5 h-3.5 ${favoritedIds.has(item.id) ? 'fill-amber-400' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleToggleWishlist(e, item.id)}
                        className={`p-1 rounded-md transition-colors ${
                          wishlistedIds.has(item.id) || wishlistedIds.has(Number(item.id))
                            ? 'text-rose-600 bg-rose-50 hover:bg-rose-100'
                            : 'text-slate-400 hover:text-rose-500 hover:bg-slate-100'
                        }`}
                        title={
                          wishlistedIds.has(item.id) || wishlistedIds.has(Number(item.id))
                            ? (item.listingType === 'PAID_COURSE' ? 'In Course Wishlist' : 'In Wishlist')
                            : (item.listingType === 'PAID_COURSE' ? 'Wishlist Course' : 'Add to Wishlist')
                        }
                      >
                        <Heart className={`w-3.5 h-3.5 ${wishlistedIds.has(item.id) || wishlistedIds.has(Number(item.id)) ? 'fill-rose-500' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <h2 className="text-sm font-semibold text-slate-900 line-clamp-2 hover:text-blue-700 transition-colors">
                    <Link to={`/resources/${item.id}`}>{item.title}</Link>
                  </h2>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed flex-1">
                    {item.description || 'No additional description provided.'}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{item.department}</span>
                    <Badge variant={item.conditionStatus} />
                  </div>
                </div>

                <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500">By </span>
                    <span className="font-medium text-slate-800">{item.uploaderName}</span>
                  </div>
                  <Link
                    to={`/resources/${item.id}`}
                    className="font-semibold text-blue-700 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600 rounded px-1"
                  >
                    View Details &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
