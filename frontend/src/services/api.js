import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || ''
const FILE_UPLOAD_TIMEOUT_SECONDS = 120

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
})

const TOKEN_KEY = 'knkn_auth_token'

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY)
export const setStoredToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearStoredToken = () => localStorage.removeItem(TOKEN_KEY)

api.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const getArtifact = (tokenId) =>
  api.get(`/api/artifacts/${tokenId}`).then((r) => r.data)

export const getArtifacts = () => api.get('/api/artifacts').then((r) => r.data)

export const claimArtifact = (tokenId, payload) =>
  api.post(`/api/artifacts/${tokenId}/claim`, payload).then((r) => r.data)

export const uploadMemories = (tokenId, formData) =>
  api
    .post(`/api/memories/${tokenId}/upload`, formData, {
      timeout: FILE_UPLOAD_TIMEOUT_SECONDS * 1000,
    })
    .then((r) => r.data)

export const getMemories = (tokenId) =>
  api.get(`/api/memories/${tokenId}`).then((r) => r.data)

export const getSharedMemories = (tokenId) =>
  api.get(`/api/memories/${tokenId}/shared`).then((r) => r.data)

export const updateMemory = (memoryId, formData) =>
  api
    .put(`/api/memories/${memoryId}`, formData, {
      timeout: FILE_UPLOAD_TIMEOUT_SECONDS * 1000,
    })
    .then((r) => r.data)

export const deleteMemory = (memoryId) =>
  api.delete(`/api/memories/${memoryId}`).then((r) => r.data)

export const login = (payload) =>
  api.post('/api/auth/login', payload).then((r) => r.data)

export const getMe = () =>
  api.get('/api/auth/me').then((r) => r.data)

export const getMyOwnerships = () =>
  api.get('/api/ownerships/me').then((r) => r.data)

export const updateOwnershipStory = (ownershipId, story) =>
  api.patch(`/api/ownerships/${ownershipId}/story`, { story }).then((r) => r.data)

export const getForumPosts = (tokenId) =>
  api.get(`/api/forum/${tokenId}`).then((r) => r.data)

export const createForumPost = (tokenId, payload) =>
  api.post(`/api/forum/${tokenId}`, payload).then((r) => r.data)

export function resolveMediaUrl(fileUrl) {
  if (!fileUrl) return ''
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl
  if (fileUrl.startsWith('/')) {
    const base = API_URL || window.location.origin
    return `${base}${fileUrl}`
  }
  return fileUrl
}

export default api
