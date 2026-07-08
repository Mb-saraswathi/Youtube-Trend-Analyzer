import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('trendiq_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('trendiq_token');
      localStorage.removeItem('trendiq_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  profile:  ()     => api.get('/auth/profile'),
  update:   (data) => api.put('/auth/profile', data),
  toggleSavedChannel: (data) => api.post('/auth/channels/toggle', data),
};

// ─── YouTube ──────────────────────────────────────────
export const youtubeAPI = {
  analyzeVideo: (url)       => api.post('/youtube/analyze', { url }),
  getTrending:  (params)    => api.get('/youtube/trending', { params }),
};

// ─── AI Agent & Assistant ─────────────────────────────────────────
export const agentAPI = {
  runTrendAgent: (data) => api.post('/agent/run', data),
};

export const assistantAPI = {
  chat: (message, history) => api.post('/assistant/chat', { message, history }),
};

// ─── Content ──────────────────────────────────────────
export const contentAPI = {
  generate: (niche) => api.post('/content/generate', { niche }),
  niches:   ()      => api.get('/content/niches'),
};

// ─── Analytics ────────────────────────────────────────
export const analyticsAPI = {
  getOverview: () => api.get('/analytics/overview'),
  getTrendingTopics: (category, sort, regionCode) => api.get('/analytics/trending-topics', { params: { category, sort, regionCode } }),
  getKeywords: (trend, regionCode) => api.get('/analytics/keywords', { params: { trend, regionCode } }),
  getTopCreators: (regionCode) => api.get('/analytics/top-creators', { params: { regionCode } }),
  getCategories: () => api.get('/analytics/categories'),
  getTrendingVideos: (categoryId, limit, regionCode) => api.get('/analytics/trending-videos', { params: { categoryId, limit, regionCode } }),
};

// ─── Reports ──────────────────────────────────────────
export const reportsAPI = {
  getHistory: () => api.get('/reports'),
  saveReport: (type, title, data) => api.post('/reports', { type, title, reportData: data }),
};

// ─── Admin ────────────────────────────────────────────
export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  users: () => api.get('/admin/users'),
};

export default api;
