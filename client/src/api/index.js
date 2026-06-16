import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || '请求失败'
    console.error('API Error:', message)
    return Promise.reject(error)
  }
)

export const eventApi = {
  list: (params) => api.get('/events', { params }),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  updateStatus: (id, status) => api.patch(`/events/${id}/status`, { status }),
}

export const progressApi = {
  list: (eventId) => api.get(`/events/${eventId}/progresses`),
  create: (eventId, data) => api.post(`/events/${eventId}/progresses`, data),
}

export default api
