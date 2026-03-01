import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error.response?.data || error)
  }
)

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  uploadAvatar: (file) => {
    const formData = new FormData()
    formData.append('avatar', file)
    return api.put('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}

// User API
export const userAPI = {
  getProgress: (level) => api.get('/users/progress', { params: level ? { level } : undefined }),
  getTestStats: (level) => api.get('/users/test-stats', { params: level ? { level } : undefined }),
  getAllUsers: (params) => api.get('/users/all', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  resetData: () => api.post('/users/reset')
}

// Character API
export const characterAPI = {
  getRandom: (params) => api.get('/characters/random', { params }),
  getById: (id) => api.get(`/characters/${id}`),
  getByLevel: (level, params) => api.get(`/characters/level/${level}`, { params }),
  getBySequence: (level, params) => api.get(`/characters/sequence/${level}`, { params }),
  search: (q) => api.get('/characters/search', { params: { q } }),
  getAll: (params) => api.get('/characters/admin/all', { params }),
  create: (data) => api.post('/characters', data),
  batchCreate: (data) => api.post('/characters/batch', data),
  update: (id, data) => api.put(`/characters/${id}`, data),
  delete: (id) => api.delete(`/characters/${id}`),
  getTotalCount: () => api.get('/characters/total-count'),
  getTotalCharactersCount: () => api.get('/characters/total-count'),
  generateImage: (id) => api.post(`/characters/${id}/generate-image`)
}

// Learning API
export const learningAPI = {
  record: (data) => api.post('/learning/record', data),
  recordResult: (data) => api.post('/learning/record', data),
  markLearned: (charId) => api.post(`/learning/learn/${charId}`),
  markProgress: (charId, data) => api.post(`/learning/mark-progress/${charId}`, data),
  continueLearning: (level) => api.get(`/learning/continue/${level || ''}`),
  recordLearningTime: (duration, level) => api.post('/learning/record-time', { duration, level }),
  unlockLevel: () => api.post('/learning/unlock-level'),
  unlockLevelOnly: (level) => api.post('/learning/unlock-level-only', { level }),
  checkLevelStatus: (level) => api.get(`/learning/level-status/${level || ''}`),
  checkTestEligible: (level) => api.get(`/learning/test-eligible/${level || ''}`),
  generateTestQuestions: (level) => api.get(`/learning/test-questions/${level || ''}`),
  submitTest: (data) => api.post('/learning/submit-test', data),
  getLearned: (params) => api.get('/learning/learned', { params }),
  getHistory: (params) => api.get('/learning/history', { params }),
  getUnknownChars: (level) => api.get(`/learning/unknown-chars/${level || ''}`),
  reviewUnknownChars: (charIds) => api.post('/learning/review-unknown', { charIds }),
  resetUnknownChars: (level) => api.delete(`/learning/reset-unknown/${level || ''}`)
}

// TTS API
export const ttsAPI = {
  speak: (text) => api.post('/tts/speak', { text }),
  getConfig: () => api.get('/tts/config'),
  updateConfig: (data) => api.post('/tts/config', data),
  testConnection: () => api.post('/tts/test')
}

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  importCharacters: (formData) => api.post('/admin/characters/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  exportCharacters: (params) => api.get('/admin/characters/export', {
    params,
    responseType: 'blob'
  })
}

export default api
