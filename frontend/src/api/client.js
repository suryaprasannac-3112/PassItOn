const API_BASE_URL = '/api';

// In-memory cache for static metadata to speed up page loads
const cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function getCached(key) {
  const item = cache.get(key);
  if (item && Date.now() - item.timestamp < CACHE_TTL_MS) {
    return item.data;
  }
  cache.delete(key);
  return null;
}

function setCached(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('passiton_token');
  const headers = {
    ...options.headers,
  };

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If body is not FormData, add application/json header
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // Add timeout controller (15 seconds default)
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout || 15000);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.status === 204) {
      return null;
    }

    const contentType = response.headers.get('content-type');
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else if (contentType && (contentType.includes('text/') || contentType.includes('octet-stream'))) {
      data = await response.blob();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      let errorMsg = 'An error occurred';
      if (data && typeof data === 'object') {
        if (data.fieldErrors) {
          const fields = Object.entries(data.fieldErrors)
            .map(([field, msg]) => `${field}: ${msg}`)
            .join(', ');
          errorMsg = `${data.message || 'Validation error'} (${fields})`;
        } else {
          errorMsg = data.message || data.error || errorMsg;
        }
      } else if (typeof data === 'string' && data.length > 0) {
        errorMsg = data;
      }
      const error = new Error(errorMsg);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      const timeoutError = new Error('Request timed out. Please check your network connection.');
      timeoutError.status = 408;
      throw timeoutError;
    }
    throw err;
  }
}


export const api = {
  // Authentication
  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (userData) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  getCurrentUser: () => request('/auth/me'),

  updateMarketingConsent: (consent) =>
    request('/auth/marketing-consent', {
      method: 'PATCH',
      body: JSON.stringify({ consent }),
    }),

  changePassword: (passwordData) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    }),

  // Resources
  getResources: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return request(`/resources${qs ? `?${qs}` : ''}`);
  },

  getRecentResources: () => request('/resources/recent'),

  getResourceById: (id) => request(`/resources/${id}`),

  getMyUploads: () => request('/resources/my-uploads'),

  getFacultyOnlyResources: () => request('/resources/faculty-only'),

  getCourseCodes: async () => {
    const cached = getCached('course_codes');
    if (cached) return cached;
    const data = await request('/resources/course-codes');
    setCached('course_codes', data);
    return data;
  },

  getDepartments: async () => {
    const cached = getCached('departments');
    if (cached) return cached;
    const data = await request('/resources/departments');
    setCached('departments', data);
    return data;
  },

  createResource: (formData) =>
    request('/resources', {
      method: 'POST',
      body: formData,
    }),

  deleteResource: (id) =>
    request(`/resources/${id}`, {
      method: 'DELETE',
    }),

  downloadResourceFileUrl: (id) => `${API_BASE_URL}/resources/${id}/download`,

  // Borrows & Handover State Machine
  requestBorrow: (borrowData) =>
    request('/borrows', {
      method: 'POST',
      body: JSON.stringify(borrowData),
    }),

  approveBorrow: (id) =>
    request(`/borrows/${id}/approve`, {
      method: 'PUT',
    }),

  verifyHandoverOtp: (id, otp) =>
    request(`/borrows/${id}/verify-handover`, {
      method: 'POST',
      body: JSON.stringify({ otp }),
    }),

  initiateReturn: (id) =>
    request(`/borrows/${id}/initiate-return`, {
      method: 'PUT',
    }),

  confirmReturnAndInspect: (id, payload) =>
    request(`/borrows/${id}/confirm-return`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  rejectBorrow: (id, reason) =>
    request(`/borrows/${id}/reject`, {
      method: 'PUT',
      body: JSON.stringify({ reason }),
    }),

  cancelBorrow: (id) =>
    request(`/borrows/${id}/cancel`, {
      method: 'PUT',
    }),

  getMyBorrowRequests: () => request('/borrows/my-requests'),

  getMyLendingRequests: () => request('/borrows/my-lendings'),

  getAuditLogs: (id) => request(`/borrows/${id}/audit-logs`),

  // Exchanges
  proposeExchange: (proposal) =>
    request('/exchanges', {
      method: 'POST',
      body: JSON.stringify(proposal),
    }),

  acceptExchange: (id, data = null) =>
    request(`/exchanges/${id}/accept`, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  verifyExchangeHandover: (id, payload) =>
    request(`/exchanges/${id}/verify-handover`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  declineExchange: (id, reason) =>
    request(`/exchanges/${id}/decline`, {
      method: 'PUT',
      body: JSON.stringify({ reason: reason || 'Declined by owner' }),
    }),

  cancelExchange: (id, reason) =>
    request(`/exchanges/${id}/cancel`, {
      method: 'PUT',
      body: JSON.stringify({ reason: reason || 'Cancelled by party' }),
    }),

  getMySentExchanges: () => request('/exchanges/my-sent'),

  getMyReceivedExchanges: () => request('/exchanges/my-received'),

  getExchangeAuditLogs: (id) => request(`/exchanges/${id}/audit-logs`),

  getExchangeById: (id) => request(`/exchanges/${id}`),

  // Reviews & Discussion
  getReviews: (resourceId) => request(`/reviews/resource/${resourceId}`),

  submitReview: (resourceId, reviewData) =>
    request(`/reviews/resource/${resourceId}`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),

  getComments: (resourceId) => request(`/comments/resource/${resourceId}`),

  postComment: (resourceId, commentData) =>
    request(`/comments/resource/${resourceId}`, {
      method: 'POST',
      body: JSON.stringify(commentData),
    }),

  // Copyright Reporting
  submitCopyrightReport: (reportData) =>
    request('/reports', {
      method: 'POST',
      body: JSON.stringify(reportData),
    }),

  // AI Study Assistant
  generateStudySet: (requestData) =>
    request('/ai/generate-study-set', {
      method: 'POST',
      body: JSON.stringify(requestData),
    }),

  // Faculty & Resource Verification
  getPendingVerification: (params = {}) => {
    const query = new URLSearchParams();
    if (params.department) query.append('department', params.department);
    const qs = query.toString();
    return request(`/resources/pending-verification${qs ? `?${qs}` : ''}`);
  },

  verifyResource: (id, payload) =>
    request(`/resources/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Admin Platform Governance
  getAdminUsers: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.role) query.append('role', params.role);
    if (params.campusVerified !== undefined && params.campusVerified !== '') {
      query.append('campusVerified', params.campusVerified);
    }
    if (params.department) query.append('department', params.department);
    const qs = query.toString();
    return request(`/admin/users${qs ? `?${qs}` : ''}`);
  },

  getAdminUserById: (id) => request(`/admin/users/${id}`),

  updateAdminUserVerification: (id, campusVerified) =>
    request(`/admin/users/${id}/verification`, {
      method: 'PATCH',
      body: JSON.stringify({ campusVerified }),
    }),

  updateAdminUserRole: (id, role) =>
    request(`/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),

  deleteAdminUser: (id) =>
    request(`/admin/users/${id}`, {
      method: 'DELETE',
    }),

  getAdminAnalytics: () => request('/admin/analytics'),

  getAdminUploads: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.department) query.append('department', params.department);
    if (params.search) query.append('search', params.search);
    const qs = query.toString();
    return request(`/admin/uploads${qs ? `?${qs}` : ''}`);
  },

  getAdminSuspiciousActivities: () => request('/admin/suspicious-activity'),

  resolveSuspiciousActivity: (payload) =>
    request('/admin/suspicious-activity/resolve', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Account Security & Credential Hardening
  changePassword: (payload) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSecuritySettings: () => request('/auth/security-settings'),

  updateSecuritySettings: (payload) =>
    request('/auth/security-settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  enrollCourse: (resourceId, paymentDetails) =>
    request(`/resources/${resourceId}/enroll`, {
      method: 'POST',
      body: JSON.stringify(paymentDetails),
    }),

  getMyEnrolledCourses: () => request('/resources/my-enrolled-courses'),

  // Account Deletion Requests
  requestAccountDeletion: (reason) =>
    request('/users/deletion-request', {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  cancelAccountDeletionRequest: () =>
    request('/users/deletion-request', {
      method: 'DELETE',
    }),

  getAccountDeletionStatus: () => request('/users/deletion-request'),

  // Admin Account Deletion Management
  getAdminDeletionRequests: (status) =>
    request(`/admin/deletion-requests${status ? `?status=${encodeURIComponent(status)}` : ''}`),

  approveAdminDeletionRequest: (id, adminNotes) =>
    request(`/admin/deletion-requests/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ adminNotes }),
    }),

  rejectAdminDeletionRequest: (id, adminNotes) =>
    request(`/admin/deletion-requests/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ adminNotes }),
    }),

  // Wishlist & Paid Courses Wishlist
  addToWishlist: (resourceId) =>
    request(`/wishlist/${resourceId}`, {
      method: 'POST',
    }),

  removeFromWishlist: (resourceId) =>
    request(`/wishlist/${resourceId}`, {
      method: 'DELETE',
    }),

  getMyWishlist: () => request('/wishlist'),

  getMyCourseWishlist: () => request('/wishlist/courses'),

  checkIsWishlisted: (resourceId) => request(`/wishlist/check/${resourceId}`),

  // Student Favorites
  addToFavorites: (resourceId) =>
    request(`/favorites/${resourceId}`, {
      method: 'POST',
    }),

  removeFromFavorites: (resourceId) =>
    request(`/favorites/${resourceId}`, {
      method: 'DELETE',
    }),

  getMyFavorites: () => request('/favorites'),

  checkIsFavorite: (resourceId) => request(`/favorites/check/${resourceId}`),

  // Available Quiz Topics & Faculty Question Authoring
  getAvailableQuizTopics: (params = {}) => {
    const q = new URLSearchParams();
    if (params.department) q.set('department', params.department);
    if (params.search) q.set('search', params.search);
    const qs = q.toString();
    return request(`/quiz-topics${qs ? `?${qs}` : ''}`);
  },

  getQuizTopicDetail: (id) => request(`/quiz-topics/${id}`),

  getQuizTopicByKey: (key) => request(`/quiz-topics/key/${encodeURIComponent(key)}`),

  requestQuizTopic: (payload) =>
    request('/quiz-topics/request', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getFacultyQuizRequests: (status = 'PENDING') =>
    request(`/quiz-topics/requests?status=${encodeURIComponent(status)}`),

  fulfillQuizTopicRequest: (requestId, payload) =>
    request(`/quiz-topics/requests/${requestId}/fulfill`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createCustomQuizTopic: (payload) =>
    request('/quiz-topics/custom', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Campus Notifications
  getNotifications: (params = {}) => {
    const q = new URLSearchParams();
    if (params.page !== undefined) q.set('page', params.page);
    if (params.size !== undefined) q.set('size', params.size);
    const qs = q.toString();
    return request(`/notifications${qs ? `?${qs}` : ''}`);
  },

  getUnreadNotificationsCount: () => request('/notifications/unread-count'),

  markNotificationAsRead: (id) =>
    request(`/notifications/${id}/read`, {
      method: 'PATCH',
    }),

  markAllNotificationsAsRead: () =>
    request('/notifications/read-all', {
      method: 'PATCH',
    }),
};

