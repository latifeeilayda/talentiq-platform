import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const session = localStorage.getItem('talentiq_session')
  if (session) {
    const { token } = JSON.parse(session)
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/')) {
      localStorage.removeItem('talentiq_session')
      window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)

export function apiError(error, fallback = 'Something went wrong.') {
  return error.response?.data?.message || error.message || fallback
}

export default api
