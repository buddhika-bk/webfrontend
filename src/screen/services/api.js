import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const SERVER_URL   = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (err) => Promise.reject(err));

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const isAuth = ['/login','/register','/forgot-password','/reset-password']
        .some(p => err.config.url?.includes(p));
      if (!isAuth) {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        if (!window.location.pathname.includes('/login')) window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const getServerUrl = () => SERVER_URL;

// Auth helpers
export const setUserAuth = (token, user) => {
  if (token) localStorage.setItem('token', token);
  if (user)  localStorage.setItem('currentUser', JSON.stringify(user));
};
export const clearUserAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('currentUser');
};
export const getUser = () => {
  try { const s = localStorage.getItem('currentUser'); return s ? JSON.parse(s) : null; } catch { return null; }
};
export const isUserAuthenticated = () => !!(localStorage.getItem('token') && getUser());
export const getUserType         = () => getUser()?.userType || null;
export const isAdmin             = () => getUserType() === 'admin';
export const getDashboardRoute   = () => {
  const t = getUserType();
  if (t === 'personal') return '/personal/dashboard';
  if (t === 'business') return '/business/dashboard';
  if (t === 'admin' || t === 'staff') return '/admin/dashboard';
  return '/login';
};

// Restaurant helpers
export const setRestaurantAuth = (token, restaurant) => {
  localStorage.setItem('authToken', token);
  if (restaurant) localStorage.setItem('currentRestaurant', JSON.stringify(restaurant));
};
export const clearRestaurantAuth = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentRestaurant');
};
export const getCurrentRestaurant = () => {
  try { const s = localStorage.getItem('currentRestaurant'); return s ? JSON.parse(s) : null; } catch { return null; }
};
export const getRestaurantId = () => {
  const r = getCurrentRestaurant();
  return r?.restaurantId || r?._id || r?.id || null;
};
export const isRestaurantAuthenticated = () => !!(localStorage.getItem('authToken') && getCurrentRestaurant());
export const clearAllAuth = () => { clearUserAuth(); clearRestaurantAuth(); };

// ── USER API ──────────────────────────────────────────
export const userAPI = {
  register:       (data)        => api.post('/users/register', data),
  login:          (email, pass, portal) => api.post('/users/login', { email, password: pass, ...(portal ? { portal } : {}) }),
  forgotPassword: (email)       => api.post('/users/forgot-password', { email }),
  resetPassword:  (token, pw)   => api.put(`/users/reset-password/${token}`, { password: pw }),
  verifyEmail:    (token)       => api.get(`/users/verify-email/${token}`),
  getMe:          ()            => api.get('/users/me'),
  updateProfile:  (data)        => api.put('/users/profile', data),
  updatePassword: (cur, nw)     => api.put('/users/password', { currentPassword: cur, newPassword: nw }),
  getAllUsers:     (params)      => api.get('/users', { params }),
  createUser:     (data)        => api.post('/users', data),
  setPassword:    (id, password) => api.put(`/users/${id}/password`, { password }),
  uploadAvatar:   (fd)          => api.put('/users/me/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  removeAvatar:   ()            => api.delete('/users/me/avatar'),
  getUserById:    (id)          => api.get(`/users/${id}`),
  updateUser:     (id, data)    => api.put(`/users/${id}`, data),
  deleteUser:     (id)          => api.delete(`/users/${id}`),
  getUserStats:   ()            => api.get('/users/stats/dashboard'),
};

// ── CHAT API ──────────────────────────────────────────
// Text-only messages go as JSON; messages with files as multipart
const chatBody = (content, files) => {
  if (!files.length) return { content };
  const fd = new FormData();
  fd.append('content', content || '');
  files.forEach((f) => fd.append('files', f));
  return fd;
};
const chatCfg = (files) => (files.length ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined);

export const chatAPI = {
  getConversation:       ()              => api.get('/chat/conversation'),
  getMessages:           ()              => api.get('/chat/messages'),
  sendMessage:           (content, files = []) => api.post('/chat/messages', chatBody(content, files), chatCfg(files)),
  filePath:              (mid, fid)      => `/chat/files/${mid}/${fid}`,
  poll:                  (since)         => api.get('/chat/poll', { params: { since } }),
  adminGetConversations: ()              => api.get('/chat/admin/conversations'),
  adminGetMessages:      (userId)        => api.get(`/chat/admin/${userId}/messages`),
  adminSendMessage:      (userId, cont, files = []) => api.post(`/chat/admin/${userId}/send`, chatBody(cont, files), chatCfg(files)),
  adminFilePath:         (userId, mid, fid) => `/chat/admin/${userId}/files/${mid}/${fid}`,
  adminPoll:             (userId, since) => api.get(`/chat/admin/${userId}/poll`, { params: { since } }),
};

// ── PACKAGES API ──────────────────────────────────────
export const packagesAPI = {
  // User
  getMyPackages:   ()              => api.get('/packages/my'),
  getMyPackage:    (id)            => api.get(`/packages/my/${id}`),
  respondAgreement:(id, formData)  => api.post(`/packages/my/${id}/agree`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  submitPayRef:    (id, formData)  => api.post(`/packages/my/${id}/pay-ref`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  mySlipPath:      (id, inv)       => `/packages/my/${id}/invoices/${inv._id}/slip?v=${inv.submittedAt || ''}`,
  // Admin
  adminGetAll:          (params)   => api.get('/packages/admin', { params }),
  adminGetOne:          (id)       => api.get(`/packages/admin/${id}`),
  adminCreate:          (data)     => api.post('/packages/admin', data),
  adminUpdateProgress:  (id, data) => api.put(`/packages/admin/${id}/progress`, data),
  adminAddInvoice:      (id, data) => api.post(`/packages/admin/${id}/invoice`, data),
  adminConfirmPayment:  (id, data) => api.post(`/packages/admin/${id}/pay-confirm`, data),
  adminRejectPayment:   (id, data) => api.post(`/packages/admin/${id}/pay-reject`, data),
  adminSlipPath:        (id, inv)  => `/packages/admin/${id}/invoices/${inv._id}/slip?v=${inv.submittedAt || ''}`,
  adminAddAgreement:    (id, fd)   => api.post(`/packages/admin/${id}/agreement`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  adminUpdateHold:      (id, data) => api.put(`/packages/admin/${id}/hold`, data),
  adminDelete:          (id)       => api.delete(`/packages/admin/${id}`),
  adminAddMember:       (id, data) => api.post(`/packages/admin/${id}/members`, data),
  adminRemoveMember:    (id, userId) => api.delete(`/packages/admin/${id}/members/${userId}`),
  adminAudit:           (id)       => api.get(`/packages/admin/${id}/audit`),
  // Progress review: submit → supervisor verifies → PM approves → client sees it
  progressUpdates:      (id)       => api.get(`/packages/admin/${id}/progress-updates`),
  submitProgress:       (id, fd)   => api.post(`/packages/admin/${id}/progress-updates`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  reviewProgress:       (id, uid, data) => api.post(`/packages/admin/${id}/progress-updates/${uid}/review`, data),
  progressFilePath:     (id, uid, fid) => `/packages/admin/${id}/progress-updates/${uid}/files/${fid}`,
};

// ── STAFF & ROLES API (admin) ─────────────────────────
export const staffAPI = {
  me:          ()           => api.get('/staff/me'),
  directory:   ()           => api.get('/staff/directory'),
  audit:       ()           => api.get('/staff/audit'),
  permissions: ()           => api.get('/staff/permissions'),
  roles:       ()           => api.get('/staff/roles'),
  createRole:  (data)       => api.post('/staff/roles', data),
  updateRole:  (key, data)  => api.put(`/staff/roles/${key}`, data),
  deleteRole:  (key)        => api.delete(`/staff/roles/${key}`),
  list:        ()           => api.get('/staff'),
  create:      (data)       => api.post('/staff', data),
  update:      (id, data)   => api.put(`/staff/${id}`, data),
  remove:      (id)         => api.delete(`/staff/${id}`),
};

// ── ORDERS API (system orders + 14-day trials) ────────
export const serviceOrdersAPI = {
  create:      (data)     => api.post('/service-orders', data),
  my:          ()         => api.get('/service-orders/my'),
  one:         (id)       => api.get(`/service-orders/my/${id}`),
  adminList:   (params)   => api.get('/service-orders/admin', { params }),
  adminUpdate: (id, data) => api.patch(`/service-orders/admin/${id}`, data),
};

export const ordersAPI = {
  catalog:     ()         => api.get('/orders/catalog'),
  create:      (data)     => api.post('/orders', data),
  my:          ()         => api.get('/orders/my'),
  changePlan:  (id, data) => api.post(`/orders/${id}/change-plan`, data),
  adminList:   (params)   => api.get('/orders/admin', { params }),
  adminStats:  ()         => api.get('/orders/admin/stats'),
  adminUpdate: (id, data) => api.patch(`/orders/admin/${id}`, data),
};

// ── RESTAURANT API ────────────────────────────────────
export const restaurantAPI = {
  register: (data)     => api.post('/v1/restaurant', data),
  login:    (data)     => api.post('/v1/restaurant/login', data),
  getAll:   ()         => api.get('/v1/restaurant/get'),
  getById:  (id)       => api.get(`/v1/restaurant/${id}`),
  update:   (id, data) => api.put(`/v1/restaurant/${id}`, data),
  delete:   (id)       => api.delete(`/v1/restaurant/${id}`),
};

export const menuAPI = {
  add:             (data)    => api.post('/v1/menu', data),
  getAll:          ()        => api.get('/v1/menu/get'),
  getByRestaurant: (rId)     => api.get(`/v1/menu/restaurant/${rId}`),
  getById:         (id)      => api.get(`/v1/menu/${id}`),
  update:          (id, d)   => api.put(`/v1/menu/${id}`, d),
  delete:          (id)      => api.delete(`/v1/menu/${id}`),
};

export const reviewAPI = {
  add:             (data)  => api.post('/v1/reviews', data),
  getAll:          ()      => api.get('/v1/reviews/get'),
  getByRestaurant: (rId)   => api.get(`/v1/reviews/restaurant/${rId}`),
  getById:         (id)    => api.get(`/v1/reviews/${id}`),
  update:          (id, d) => api.put(`/v1/reviews/${id}`, d),
  delete:          (id)    => api.delete(`/v1/reviews/${id}`),
};

export const shopAPI = {
  getAll:  ()        => api.get('/v1/shop'),
  getById: (id)      => api.get(`/v1/shop/${id}`),
  create:  (data)    => api.post('/v1/shop', data),
  update:  (id, d)   => api.put(`/v1/shop/${id}`, d),
  delete:  (id)      => api.delete(`/v1/shop/${id}`),
};

// Absolute URL for files the API serves from /uploads
export const assetUrl = (p) => (!p ? '' : /^https?:|^blob:|^data:/.test(p) ? p : `${API_BASE_URL.replace(/\/api\/?$/, '')}${p}`);

// ── CLIENT NOTIFICATIONS ───────────────────────────────
export const notificationsAPI = {
  list:    () => api.get('/notifications'),
  readAll: () => api.post('/notifications/read-all'),
};

// ── TEAM CHAT (admins + staff only) ───────────────────
const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };
export const teamChatAPI = {
  people:        ()          => api.get('/team-chat/people'),
  unread:        ()          => api.get('/team-chat/unread'),
  conversations: ()          => api.get('/team-chat/conversations'),
  start:         (data)      => api.post('/team-chat/conversations', data),
  updateGroup:   (id, data)  => api.put(`/team-chat/conversations/${id}`, data),
  leave:         (id)        => api.post(`/team-chat/conversations/${id}/leave`),
  messages:      (id, params) => api.get(`/team-chat/conversations/${id}/messages`, { params }),
  send:          (id, fd)    => api.post(`/team-chat/conversations/${id}/messages`, fd, multipart),
  read:          (id)        => api.post(`/team-chat/conversations/${id}/read`),
  filePath:      (mid, fid)  => `/team-chat/files/${mid}/${fid}`,
};

// Daily work diary (admins and staff)
export const diaryAPI = {
  mine:     (params)   => api.get('/diary/me', { params }),
  save:     (fd)       => api.post('/diary', fd, multipart),
  remove:   (id)       => api.delete(`/diary/${id}`),
  team:     (params)   => api.get('/diary/team', { params }),
  filePath: (id, fid)  => `/diary/${id}/files/${fid}`,
};

export default api;