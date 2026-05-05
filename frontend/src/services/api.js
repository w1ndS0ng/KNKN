import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 30000,
})

export const getArtifact = (tokenId) =>
  api.get(`/api/artifacts/${tokenId}`).then((r) => r.data)

export const getArtifacts = () => api.get('/api/artifacts').then((r) => r.data)

export const claimArtifact = (tokenId, payload) =>
  api.post(`/api/artifacts/${tokenId}/claim`, payload).then((r) => r.data)

export const uploadMemories = (tokenId, formData) =>
  api
    .post(`/api/memories/${tokenId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data)

export const getMemories = (tokenId) =>
  api.get(`/api/memories/${tokenId}`).then((r) => r.data)

export default api
