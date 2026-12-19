const DEFAULT_PROD_API_URL = 'https://book-my-dj.onrender.com';
const stripTrailingSlash = (url: string) => url.replace(/\/+$/, '');

const isServer = typeof window === 'undefined';
const publicApiUrl = process.env.NEXT_PUBLIC_API_URL
  ? stripTrailingSlash(process.env.NEXT_PUBLIC_API_URL)
  : '';
const isLocalPublicUrl =
  publicApiUrl.includes('localhost') || publicApiUrl.includes('127.0.0.1');

export const API_BASE = isServer
  ? stripTrailingSlash(
      process.env.INTERNAL_API_URL ||
        publicApiUrl ||
        (process.env.NODE_ENV === 'production'
          ? DEFAULT_PROD_API_URL
          : 'http://127.0.0.1:8000')
    )
  : publicApiUrl && !isLocalPublicUrl
    ? publicApiUrl
    : process.env.NODE_ENV === 'production'
      ? DEFAULT_PROD_API_URL
      : '';

export const getWsBaseUrl = () => {
  if (API_BASE) {
    return API_BASE.replace(/^http/, 'ws');
  }
  if (typeof window !== 'undefined') {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${wsProtocol}//${window.location.hostname}:8000`;
  }
  return DEFAULT_PROD_API_URL.replace(/^http/, 'ws');
};

const getHeaders = (token?: string, isFormData = false) => {
  const h: Record<string, string> = {};
  if (!isFormData) {
    h['Content-Type'] = 'application/json';
  }
  if (token) {
    h['Authorization'] = `Bearer ${token}`;
  }
  return h;
};

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  let res: Response;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const url = `${API_BASE}${endpoint}`;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        ...getHeaders(token, isFormData),
        ...((options.headers as Record<string, string>) || {}),
      },
    });
  } catch (netErr: any) {
    // If relative request failed in browser, attempt direct call to backend port 8000
    if (typeof window !== 'undefined' && !API_BASE) {
      try {
        const directUrl = `${window.location.protocol}//${window.location.hostname}:8000${endpoint}`;
        res = await fetch(directUrl, {
          ...options,
          headers: {
            ...getHeaders(token, isFormData),
            ...((options.headers as Record<string, string>) || {}),
          },
        });
      } catch (fallbackErr: any) {
        console.error(`[API Network Error] ${options.method || 'GET'} ${url} and fallback:`, fallbackErr);
        throw new Error('Unable to connect to the server. Please check that the backend is online and try again.');
      }
    } else {
      console.error(`[API Network Error] ${options.method || 'GET'} ${url}:`, netErr);
      throw new Error('Unable to connect to the server. Please check that the backend is online and try again.');
    }
  }

  if (!res.ok) {
    let errorMessage = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (typeof err.detail === 'string') {
        errorMessage = err.detail;
      } else if (Array.isArray(err.detail)) {
        errorMessage = err.detail.map((d: any) => d.msg || JSON.stringify(d)).join('; ');
      } else if (err.message) {
        errorMessage = err.message;
      }
    } catch {
      if (res.status === 401) {
        errorMessage = 'Invalid phone number or password.';
      } else if (res.status === 403) {
        errorMessage = 'Your account has been suspended or access is denied. Contact support.';
      } else if (res.status === 404) {
        errorMessage = 'The requested resource could not be found.';
      } else if (res.status >= 500) {
        errorMessage = 'Something went wrong on the server. Please try again later.';
      }
    }
    throw new Error(errorMessage);
  }

  return res.json();
}

// Auth APIs
export const authApi = {
  sendRegisterOtp: (email: string, phone?: string) =>
    request('/api/auth/register/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email, ...(phone ? { phone } : {}) }),
    }),
  register: (data: object) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: object) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  verifyMfaTotp: (tempToken: string, code: string) =>
    request('/api/auth/mfa/verify-totp', { method: 'POST', body: JSON.stringify({ temp_token: tempToken, code }) }),
  sendLoginOtp: (phone: string) =>
    request('/api/auth/login-otp/send', { method: 'POST', body: JSON.stringify({ phone }) }),
  verifyLoginOtp: (phone: string, otp: string) =>
    request('/api/auth/login-otp/verify', { method: 'POST', body: JSON.stringify({ phone, otp }) }),
  sendEmailOtp: (email: string, purpose: 'login' | 'verify' = 'login') =>
    request('/api/auth/email-otp/send', { method: 'POST', body: JSON.stringify({ email, purpose }) }),
  verifyEmailOtp: (email: string, otp: string) =>
    request('/api/auth/email-otp/verify', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  sendOtp: (phone: string) =>
    request('/api/auth/send-otp', { method: 'POST', body: JSON.stringify({ phone }) }),
  verifyOtp: (phone: string, otp: string) =>
    request('/api/auth/verify-otp', { method: 'POST', body: JSON.stringify({ phone, otp }) }),
  me: (token: string) => request('/api/auth/me', {}, token),
  refresh: (refreshToken: string) =>
    request('/api/auth/refresh', { method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }) }),
};

// DJs APIs
export const djApi = {
  list: (params: Record<string, string | number | boolean | undefined>) => {
    const qs = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => [k, String(v)])
      )
    ).toString();
    return request(`/api/djs${qs ? '?' + qs : ''}`);
  },
  nearby: (lat: number, lon: number, radius = 30) =>
    request(`/api/djs/nearby?lat=${lat}&lon=${lon}&radius_km=${radius}`),
  search: (q: string) => request(`/api/djs/search?q=${encodeURIComponent(q)}`),
  profile: (slug: string) => request(`/api/djs/${slug}`),
  availability: (vendorId: string, year: number, month: number) =>
    request(`/api/djs/${vendorId}/availability?year=${year}&month=${month}`),
  featured: () => request('/api/djs/featured'),
};

// Bookings APIs
export const bookingApi = {
  checkAvailability: (data: object, token: string) =>
    request('/api/bookings/check-availability', { method: 'POST', body: JSON.stringify(data) }, token),
  create: (data: object, token: string) =>
    request('/api/bookings', { method: 'POST', body: JSON.stringify(data) }, token),
  get: (id: string, token: string) => request(`/api/bookings/${id}`, {}, token),
  myBookings: (token: string, status?: string) =>
    request(`/api/customer/bookings${status ? '?status_filter=' + status : ''}`, {}, token),
  vendorBookings: (token: string, status?: string, page = 1) => {
    const qs = new URLSearchParams();
    if (status && status !== 'all') qs.set('status_filter', status);
    if (page) qs.set('page', String(page));
    return request(`/api/vendor/bookings${qs.toString() ? '?' + qs.toString() : ''}`, {}, token);
  },
  vendorBookingDetail: (id: string, token: string) =>
    request(`/api/vendor/bookings/${id}`, {}, token),
  acceptVendorBooking: (id: string, token: string) =>
    request(`/api/vendor/bookings/${id}/accept`, { method: 'POST' }, token),
  rejectVendorBooking: (id: string, reason: string, token: string) =>
    request(`/api/vendor/bookings/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }, token),
  cancel: (id: string, reason: string, token: string) =>
    request(`/api/bookings/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }, token),
};

// Payments APIs
export const paymentApi = {
  createOrder: (data: object, token: string) =>
    request('/api/payments/create-order', { method: 'POST', body: JSON.stringify(data) }, token),
  verify: (data: object, token: string) =>
    request('/api/payments/verify', { method: 'POST', body: JSON.stringify(data) }, token),
  history: (token: string) => request('/api/payments/history', {}, token),
};

// Vendor APIs
export const vendorApi = {
  setup: (data: object, token: string) =>
    request('/api/vendor/setup', { method: 'POST', body: JSON.stringify(data) }, token),
  getProfile: (token: string) => request('/api/vendor/profile', {}, token),
  updateProfile: (data: object, token: string) =>
    request('/api/vendor/profile', { method: 'PUT', body: JSON.stringify(data) }, token),
  getEquipment: (token: string) => request('/api/vendor/equipment', {}, token),
  addEquipment: (data: object, token: string) =>
    request('/api/vendor/equipment', { method: 'POST', body: JSON.stringify(data) }, token),
  updateEquipment: (id: string, data: object, token: string) =>
    request(`/api/vendor/equipment/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  deleteEquipment: (id: string, token: string) =>
    request(`/api/vendor/equipment/${id}`, { method: 'DELETE' }, token),
  getPackages: (token: string) => request('/api/vendor/packages', {}, token),
  addPackage: (data: object, token: string) =>
    request('/api/vendor/packages', { method: 'POST', body: JSON.stringify(data) }, token),
  deletePackage: (id: string, token: string) =>
    request(`/api/vendor/packages/${id}`, { method: 'DELETE' }, token),
  addPortfolio: (data: object, token: string) =>
    request('/api/vendor/portfolio', { method: 'POST', body: JSON.stringify(data) }, token),
  deletePortfolio: (id: string, token: string) =>
    request(`/api/vendor/portfolio/${id}`, { method: 'DELETE' }, token),
  setAvailability: (data: object, token: string) =>
    request('/api/vendor/availability', { method: 'PUT', body: JSON.stringify(data) }, token),
  earnings: (token: string) => request('/api/vendor/earnings', {}, token),
  addServiceArea: (data: object, token: string) =>
    request('/api/vendor/service-areas', { method: 'POST', body: JSON.stringify(data) }, token),
  deleteServiceArea: (id: string, token: string) =>
    request(`/api/vendor/service-areas/${id}`, { method: 'DELETE' }, token),
  bookings: (token: string, status?: string, page = 1, limit = 10) =>
    bookingApi.vendorBookings(token, status, page),
};

// Admin APIs
export const adminApi = {
  dashboard: (token: string) => request('/api/admin/dashboard', {}, token),
  vendors: (token: string, status?: string) =>
    request(`/api/admin/vendors${status ? '?status_filter=' + status : ''}`, {}, token),
  approveVendor: (id: string, token: string) =>
    request(`/api/admin/vendors/${id}/approve`, { method: 'POST' }, token),
  rejectVendor: (id: string, reason: string, token: string) =>
    request(`/api/admin/vendors/${id}/reject?reason=${encodeURIComponent(reason)}`, { method: 'POST' }, token),
  suspendVendor: (id: string, token: string) =>
    request(`/api/admin/vendors/${id}/suspend`, { method: 'POST' }, token),
  customers: (token: string) => request('/api/admin/customers', {}, token),
  suspendCustomer: (id: string, token: string) =>
    request(`/api/admin/customers/${id}/suspend`, { method: 'POST' }, token),
  bookings: (token: string, status?: string, city?: string) => {
    const qs = new URLSearchParams();
    if (status) qs.set('status_filter', status);
    if (city) qs.set('city', city);
    return request(`/api/admin/bookings${qs.toString() ? '?' + qs.toString() : ''}`, {}, token);
  },
  bookingDetail: (id: string, token: string) => request(`/api/admin/bookings/${id}`, {}, token),
  commissions: (token: string) => request('/api/admin/commissions', {}, token),
  settings: (token: string) => request('/api/admin/settings', {}, token),
  updateSetting: (key: string, value: string, token: string) =>
    request(`/api/admin/settings/${key}`, { method: 'PUT', body: JSON.stringify({ value }) }, token),
};

// Super Admin APIs (Exclusively Platform Owner)
export const superAdminApi = {
  stats: (token: string) => request('/api/super-admin/stats', {}, token),
  djOwners: (params: Record<string, string | number | boolean | undefined> = {}, token: string) => {
    const qs = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => [k, String(v)])
      )
    ).toString();
    return request(`/api/super-admin/dj-owners${qs ? '?' + qs : ''}`, {}, token);
  },
  djOwnerDetail: (id: string, token: string) =>
    request(`/api/super-admin/dj-owners/${id}`, {}, token),
  updateDjOwnerStatus: (id: string, action: string, reason: string | undefined, token: string) =>
    request(`/api/super-admin/dj-owners/${id}/status`, { method: 'POST', body: JSON.stringify({ action, reason }) }, token),
  customers: (params: Record<string, string | number | boolean | undefined> = {}, token: string) => {
    const qs = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => [k, String(v)])
      )
    ).toString();
    return request(`/api/super-admin/customers${qs ? '?' + qs : ''}`, {}, token);
  },
  customerDetail: (id: string, token: string) =>
    request(`/api/super-admin/customers/${id}`, {}, token),
  updateCustomerStatus: (id: string, action: string, reason: string | undefined, token: string) =>
    request(`/api/super-admin/customers/${id}/status`, { method: 'POST', body: JSON.stringify({ action, reason }) }, token),
  admins: (token: string) => request('/api/super-admin/admins', {}, token),
  adminDetail: (id: string, token: string) =>
    request(`/api/super-admin/admins/${id}`, {}, token),
  searchUsers: (q: string, token: string) =>
    request(`/api/super-admin/users/search?q=${encodeURIComponent(q)}`, {}, token),
  promoteAdmin: (userId: string, token: string, initialPermissions?: Record<string, boolean>) =>
    request('/api/super-admin/admins/promote', { method: 'POST', body: JSON.stringify({ user_id: userId, permissions: initialPermissions }) }, token),
  inviteAdmin: (data: object, token: string) =>
    request('/api/super-admin/admins/invite', { method: 'POST', body: JSON.stringify(data) }, token),
  updateAdminPermissions: (adminId: string, permissions: Record<string, boolean>, token: string) =>
    request(`/api/super-admin/admins/${adminId}/permissions`, { method: 'PUT', body: JSON.stringify({ permissions }) }, token),
  updateAdminStatus: (adminId: string, action: string, reason: string | undefined, token: string) =>
    request(`/api/super-admin/admins/${adminId}/status`, { method: 'POST', body: JSON.stringify({ action, reason }) }, token),
  demoteAdmin: (userId: string, reason: string, token: string) =>
    request(`/api/super-admin/admins/${userId}/status`, { method: 'POST', body: JSON.stringify({ action: 'revoke', reason }) }, token),
  suspendAdmin: (userId: string, reason: string, token: string) =>
    request(`/api/super-admin/admins/${userId}/status`, { method: 'POST', body: JSON.stringify({ action: 'suspend', reason }) }, token),
  reactivateAdmin: (userId: string, token: string) =>
    request(`/api/super-admin/admins/${userId}/status`, { method: 'POST', body: JSON.stringify({ action: 'active' }) }, token),
  auditLogs: (page = 1, limit = 25, token: string) =>
    request(`/api/super-admin/audit-logs?page=${page}&limit=${limit}`, {}, token),
};

// Chat APIs
export const chatApi = {
  list: (token: string) => request('/api/conversations', {}, token),
  create: (vendorId: string, token: string, bookingId?: string) =>
    request(
      `/api/conversations?vendor_id=${vendorId}${bookingId ? '&booking_id=' + bookingId : ''}`,
      { method: 'POST' },
      token
    ),
  messages: (convId: string, token: string) =>
    request(`/api/conversations/${convId}/messages`, {}, token),
};

// Reviews APIs
export const reviewApi = {
  getVendorReviews: (vendorId: string) => request(`/api/reviews/vendor/${vendorId}`),
  submit: (bookingId: string, rating: number, comment: string, token: string) =>
    request(
      `/api/reviews?booking_id=${bookingId}&rating=${rating}&comment=${encodeURIComponent(comment)}`,
      { method: 'POST' },
      token
    ),
  reply: (reviewId: string, reply: string, token: string) =>
    request(`/api/reviews/${reviewId}/reply`, { method: 'PUT', body: JSON.stringify({ reply }) }, token),
};

// Favorites APIs
export const favApi = {
  get: (token: string) => request('/api/customer/favorites', {}, token),
  add: (vendorId: string, token: string) =>
    request(`/api/customer/favorites/${vendorId}`, { method: 'POST' }, token),
  remove: (vendorId: string, token: string) =>
    request(`/api/customer/favorites/${vendorId}`, { method: 'DELETE' }, token),
};

// Media & Studio APIs
export const mediaApi = {
  uploadProfilePhoto: (file: File, token: string) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ url: string; message: string }>('/api/vendor/media/profile-photo', { method: 'POST', body: fd }, token);
  },
  deleteProfilePhoto: (token: string) =>
    request<{ message: string }>('/api/vendor/media/profile-photo', { method: 'DELETE' }, token),
  uploadCoverPhoto: (file: File, token: string) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ url: string; message: string }>('/api/vendor/media/cover-photo', { method: 'POST', body: fd }, token);
  },
  deleteCoverPhoto: (token: string) =>
    request<{ message: string }>('/api/vendor/media/cover-photo', { method: 'DELETE' }, token),
  uploadLogo: (file: File, token: string) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ url: string; message: string }>('/api/vendor/media/logo', { method: 'POST', body: fd }, token);
  },
  getGallery: (token: string) =>
    request<{ items: any[] }>('/api/vendor/media/gallery', {}, token),
  uploadGalleryItem: (
    data: { file: File; title?: string; description?: string; event_type?: string; event_date?: string },
    token: string
  ) => {
    const fd = new FormData();
    fd.append('file', data.file);
    if (data.title) fd.append('title', data.title);
    if (data.description) fd.append('description', data.description);
    if (data.event_type) fd.append('event_type', data.event_type);
    if (data.event_date) fd.append('event_date', data.event_date);
    return request<{ id: string; url: string; media_type: string; message: string }>(
      '/api/vendor/media/gallery',
      { method: 'POST', body: fd },
      token
    );
  },
  deleteGalleryItem: (itemId: string, token: string) =>
    request<{ message: string }>(`/api/vendor/media/gallery/${itemId}`, { method: 'DELETE' }, token),
  updateGalleryItem: (
    itemId: string,
    data: { title?: string; description?: string; event_type?: string; sort_order?: number },
    token: string
  ) => {
    const fd = new FormData();
    if (data.title !== undefined) fd.append('title', data.title);
    if (data.description !== undefined) fd.append('description', data.description);
    if (data.event_type !== undefined) fd.append('event_type', data.event_type);
    if (data.sort_order !== undefined) fd.append('sort_order', String(data.sort_order));
    return request<{ message: string }>(`/api/vendor/media/gallery/${itemId}`, { method: 'PUT', body: fd }, token);
  },
};


